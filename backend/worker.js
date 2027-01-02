const ALLOWED_SERVICES = new Set(["appointment","accommodation","transport","translation","admin_followup"]);
const LANGS = new Set(["ar","fr","en"]);
const ENQUIRY_STATUSES = new Set(["NEW","CLARIFY","CONSENT","PROVIDER","LOGISTICS","CONFIRMED","CLOSED","HOLD"]);
const TASK_STATUSES = new Set(["OPEN","IN_PROGRESS","BLOCKED","DONE","CANCELLED"]);
let jwksCache = { expires: 0, keys: [] };

function response(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type":"application/json; charset=utf-8", "cache-control":"no-store",
    "access-control-allow-origin":origin, "access-control-allow-methods":"GET, POST, PATCH, OPTIONS",
    "access-control-allow-headers":"content-type, Cf-Access-Jwt-Assertion", "access-control-allow-credentials":"true", "vary":"Origin"
  }});
}
function clean(v,max){return typeof v==="string"?v.trim().slice(0,max):"";}
async function readLimited(request,maxBytes){
  const reader=request.body?.getReader();
  if(!reader)return "";
  const chunks=[];let total=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      total+=value.byteLength;
      if(total>maxBytes){await reader.cancel();throw new Error("payload_too_large");}
      chunks.push(value);
    }
  }finally{reader.releaseLock();}
  const bytes=new Uint8Array(total);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  return new TextDecoder("utf-8",{fatal:true}).decode(bytes);
}
function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}
function b64url(s){return s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4);}
function decodePart(s){return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64url(s)),c=>c.charCodeAt(0))));}
async function getKeys(domain){
  if(jwksCache.expires>Date.now()&&jwksCache.keys.length)return jwksCache.keys;
  const r=await fetch("https://"+domain+"/cdn-cgi/access/certs",{cf:{cacheTtl:300}});
  if(!r.ok)throw new Error("jwks_unavailable");
  const data=await r.json(); jwksCache={keys:data.keys||[],expires:Date.now()+300000}; return jwksCache.keys;
}
async function verifyAccess(request,env){
  const token=request.headers.get("Cf-Access-Jwt-Assertion");
  if(!token||!env.CF_ACCESS_TEAM_DOMAIN||!env.CF_ACCESS_AUD)throw new Error("unauthorized");
  const parts=token.split("."); if(parts.length!==3)throw new Error("unauthorized");
  const header=decodePart(parts[0]), claims=decodePart(parts[1]);
  if(header.alg!=="RS256"||typeof header.kid!=="string")throw new Error("unauthorized");
  const issuer="https://"+env.CF_ACCESS_TEAM_DOMAIN;
  if(claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(env.CF_ACCESS_AUD)||
     !Number.isFinite(claims.exp)||claims.exp<Date.now()/1000||(claims.nbf&&(!Number.isFinite(claims.nbf)||claims.nbf>Date.now()/1000)))throw new Error("unauthorized");
  const jwk=(await getKeys(env.CF_ACCESS_TEAM_DOMAIN)).find(k=>k.kid===header.kid);
  if(!jwk)throw new Error("unauthorized");
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  const signature=Uint8Array.from(atob(b64url(parts[2])),c=>c.charCodeAt(0));
  const ok=await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,signature,new TextEncoder().encode(parts[0]+"."+parts[1]));
  if(!ok)throw new Error("unauthorized");
  const email=clean(claims.email,160).toLowerCase(); if(!validEmail(email))throw new Error("unauthorized");
  const staff=await env.DB.prepare("SELECT email,display_name,role FROM staff_users WHERE email=? AND active=1").bind(email).first();
  if(!staff)throw new Error("forbidden");
  return staff;
}
function can(role,allowed){return allowed.includes(role);}
async function audit(env,actor,action,type,id,metadata={}){
  await env.DB.prepare("INSERT INTO audit_events(id,occurred_at,actor,action,resource_type,resource_id,metadata_json) VALUES(?,?,?,?,?,?,?)")
    .bind(crypto.randomUUID(),new Date().toISOString(),actor,action,type,id||null,JSON.stringify(metadata)).run();
}
async function rateAllowed(request,env){
  const ip=request.headers.get("CF-Connecting-IP")||"unknown";
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip+":"+env.RATE_LIMIT_SALT));
  const key=[...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const window=new Date().toISOString().slice(0,13);
  await env.DB.prepare("INSERT INTO request_limits(ip_hash,window_start,request_count) VALUES(?,?,1) ON CONFLICT(ip_hash,window_start) DO UPDATE SET request_count=request_count+1").bind(key,window).run();
  const row=await env.DB.prepare("SELECT request_count FROM request_limits WHERE ip_hash=? AND window_start=?").bind(key,window).first();
  return (row?.request_count||0)<=5;
}
export default {
 async fetch(request,env){
  const origin=request.headers.get("Origin")||"";
  const allowedOrigin=env.ALLOWED_ORIGIN||"";
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":origin===allowedOrigin?origin:allowedOrigin,"access-control-allow-methods":"GET, POST, PATCH, OPTIONS","access-control-allow-headers":"content-type, Cf-Access-Jwt-Assertion","access-control-allow-credentials":"true","access-control-max-age":"86400"}});
  const cors=origin===allowedOrigin?origin:allowedOrigin;
  const url=new URL(request.url),path=url.pathname;
  try{
   if(path==="/api/health"&&request.method==="GET")return response({ok:true,service:"adl-operations-api"},200,cors);
   if(path==="/api/enquiries"&&request.method==="POST"){
    if(origin!==allowedOrigin)return response({error:"origin_not_allowed"},403,cors);
    if(!request.headers.get("content-type")?.toLowerCase().includes("application/json"))return response({error:"json_required"},415,cors);
    if(!env.RATE_LIMIT_SALT)return response({error:"service_not_configured"},503,cors);
    let raw;try{raw=await readLimited(request,8192);}catch(e){return response({error:e.message==="payload_too_large"?"payload_too_large":"invalid_json"},e.message==="payload_too_large"?413:400,cors);}
    let body;try{body=JSON.parse(raw);}catch{return response({error:"invalid_json"},400,cors);}
    if(!await rateAllowed(request,env))return response({error:"rate_limited"},429,cors);
    if(!body||typeof body!=="object"||Array.isArray(body))return response({error:"invalid_json"},400,cors);
    if(clean(body.website,120))return response({ok:true},202,cors);
    const fullName=clean(body.fullName,100),email=clean(body.email,160).toLowerCase(),phone=clean(body.phone,32);
    const country=clean(body.country,80),language=clean(body.language,2),message=clean(body.message,500);
    const services=Array.isArray(body.services)?[...new Set(body.services.filter(x=>ALLOWED_SERVICES.has(x)))].slice(0,5):[];
    if(!fullName||!validEmail(email)||!country||!LANGS.has(language)||!services.length||body.consent!==true)return response({error:"validation_failed"},400,cors);
    const now=new Date(),id="ADL-"+now.getTime().toString(36).toUpperCase()+"-"+crypto.randomUUID().slice(0,8).toUpperCase();
    const expires=new Date(now.getTime()+30*86400000).toISOString();
    await env.DB.prepare("INSERT INTO enquiries_v2(id,created_at,updated_at,full_name,email,phone,country,preferred_language,services_json,message,consent_version,status,expires_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(id,now.toISOString(),now.toISOString(),fullName,email,phone,country,language,JSON.stringify(services),message,"2027-01","NEW",expires).run();
    return response({ok:true,reference:id},201,cors);
   }
   if(path.startsWith("/api/admin/")){
    if(origin!==allowedOrigin)return response({error:"origin_not_allowed"},403,cors);
    let staff;try{staff=await verifyAccess(request,env);}catch(e){return response({error:e.message==="forbidden"?"forbidden":"unauthorized"},e.message==="forbidden"?403:401,cors);}
    if(path==="/api/admin/me"&&request.method==="GET")return response({email:staff.email,name:staff.display_name,role:staff.role},200,cors);
    if(path==="/api/admin/enquiries"&&request.method==="GET"){
      if(!can(staff.role,["OWNER","OPERATIONS","QUALITY"]))return response({error:"forbidden"},403,cors);
      const rows=await env.DB.prepare("SELECT id,created_at,updated_at,full_name,email,phone,country,preferred_language,services_json,message,status,assigned_to FROM enquiries_v2 ORDER BY created_at DESC LIMIT 200").all();
      await audit(env,staff.email,"LIST","ENQUIRIES",null,{count:rows.results.length});
      return response({items:rows.results},200,cors);
    }
    const em=path.match(/^\/api\/admin\/enquiries\/([A-Za-z0-9-]+)$/);
    if(em&&request.method==="PATCH"){
      if(!can(staff.role,["OWNER","OPERATIONS"]))return response({error:"forbidden"},403,cors);
      let body;try{body=await request.json();}catch{return response({error:"invalid_json"},400,cors);}
      if(!body||typeof body!=="object"||Array.isArray(body))return response({error:"invalid_json"},400,cors);
      const status=clean(body.status,20),assigned=body.assignedTo===null?null:clean(body.assignedTo,160).toLowerCase();
      if(!ENQUIRY_STATUSES.has(status))return response({error:"invalid_status"},400,cors);
      if(assigned){const u=await env.DB.prepare("SELECT email FROM staff_users WHERE email=? AND active=1").bind(assigned).first();if(!u)return response({error:"invalid_assignee"},400,cors);}
      const result=await env.DB.prepare("UPDATE enquiries_v2 SET status=?,assigned_to=?,updated_at=? WHERE id=?").bind(status,assigned,new Date().toISOString(),em[1]).run();
      if(!result.meta.changes)return response({error:"not_found"},404,cors);
      await audit(env,staff.email,"UPDATE","ENQUIRY",em[1],{status,assignedTo:assigned});
      return response({ok:true},200,cors);
    }
    if(path==="/api/admin/tasks"&&request.method==="GET"){
      if(!can(staff.role,["OWNER","OPERATIONS","FINANCE","PARTNERS","QUALITY","TECH"]))return response({error:"forbidden"},403,cors);
      const rows=await env.DB.prepare("SELECT id,title,description,owner_email,due_at,status,created_by,created_at,updated_at FROM operational_tasks ORDER BY due_at IS NULL,due_at LIMIT 300").all();
      await audit(env,staff.email,"LIST","TASKS",null,{count:rows.results.length});
      return response({items:rows.results},200,cors);
    }
    if(path==="/api/admin/tasks"&&request.method==="POST"){
      if(!can(staff.role,["OWNER","OPERATIONS"]))return response({error:"forbidden"},403,cors);
      let body;try{body=await request.json();}catch{return response({error:"invalid_json"},400,cors);}
      if(!body||typeof body!=="object"||Array.isArray(body))return response({error:"invalid_json"},400,cors);
      const title=clean(body.title,140),description=clean(body.description,1000),owner=clean(body.ownerEmail,160).toLowerCase(),due=clean(body.dueAt,40);
      if(!title)return response({error:"title_required"},400,cors);
      if(due&&!Number.isFinite(Date.parse(due)))return response({error:"invalid_due_date"},400,cors);
      if(owner&&!await env.DB.prepare("SELECT email FROM staff_users WHERE email=? AND active=1").bind(owner).first())return response({error:"invalid_assignee"},400,cors);
      const id="TASK-"+crypto.randomUUID().slice(0,12).toUpperCase(),now=new Date().toISOString();
      await env.DB.prepare("INSERT INTO operational_tasks(id,title,description,owner_email,due_at,status,created_by,created_at,updated_at) VALUES(?,?,?,?,?,'OPEN',?,?,?)").bind(id,title,description,owner||null,due||null,staff.email,now,now).run();
      await audit(env,staff.email,"CREATE","TASK",id,{owner});
      return response({ok:true,id},201,cors);
    }
    const tm=path.match(/^\/api\/admin\/tasks\/([A-Za-z0-9-]+)$/);
    if(tm&&request.method==="PATCH"){
      let body;try{body=await request.json();}catch{return response({error:"invalid_json"},400,cors);}
      if(!body||typeof body!=="object"||Array.isArray(body))return response({error:"invalid_json"},400,cors);
      const status=clean(body.status,20);
      if(!TASK_STATUSES.has(status))return response({error:"invalid_status"},400,cors);
      const task=await env.DB.prepare("SELECT owner_email FROM operational_tasks WHERE id=?").bind(tm[1]).first();
      if(!task)return response({error:"not_found"},404,cors);
      if(!can(staff.role,["OWNER","OPERATIONS"])&&task.owner_email!==staff.email)return response({error:"forbidden"},403,cors);
      const result=await env.DB.prepare("UPDATE operational_tasks SET status=?,updated_at=? WHERE id=?").bind(status,new Date().toISOString(),tm[1]).run();
      if(!result.meta.changes)return response({error:"not_found"},404,cors);
      await audit(env,staff.email,"UPDATE","TASK",tm[1],{status});
      return response({ok:true},200,cors);
    }
   }
   return response({error:"not_found"},404,cors);
  }catch(e){return response({error:"internal_error"},500,cors);}
 },
 async scheduled(event,env,ctx){
  ctx.waitUntil(Promise.all([
   env.DB.prepare("DELETE FROM enquiries_v2 WHERE expires_at < ?").bind(new Date().toISOString()).run(),
   env.DB.prepare("DELETE FROM request_limits WHERE window_start < ?").bind(new Date(Date.now()-48*3600000).toISOString().slice(0,13)).run()
  ]));
 }
};
