const ALLOWED_SERVICES = new Set(["appointment","accommodation","transport","translation","admin_followup"]);
const LANGS = new Set(["ar","fr","en"]);
const STATUSES = new Set(["NEW","REVIEW","CONTACTED","CLOSED"]);

function json(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS, GET",
      "access-control-allow-headers": "content-type"
    }
  });
}
function clean(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
async function digest(value) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map(x => x.toString(16).padStart(2,"0")).join("");
}
function corsOrigin(request, env) {
  const origin = request.headers.get("Origin") || "";
  return origin === env.ALLOWED_ORIGIN ? origin : env.ALLOWED_ORIGIN;
}
async function rateAllowed(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const key = await digest(ip + ":" + env.RATE_LIMIT_SALT);
  const window = new Date().toISOString().slice(0,13);
  await env.DB.prepare("INSERT INTO request_limits(ip_hash,window_start,request_count) VALUES(?,?,1) ON CONFLICT(ip_hash,window_start) DO UPDATE SET request_count=request_count+1")
    .bind(key, window).run();
  const row = await env.DB.prepare("SELECT request_count FROM request_limits WHERE ip_hash=? AND window_start=?").bind(key,window).first();
  return (row?.request_count || 0) <= 5;
}
export default {
  async fetch(request, env) {
    const origin = corsOrigin(request, env);
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null,{status:204,headers:{
      "access-control-allow-origin":origin,"access-control-allow-methods":"POST, OPTIONS, GET",
      "access-control-allow-headers":"content-type","access-control-max-age":"86400"
    }});
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ok:true,service:"adl-enquiry-api",mode:"minimal-enquiries"},200,origin);
    }
    if (url.pathname !== "/api/enquiries" || request.method !== "POST") {
      return json({error:"not_found"},404,origin);
    }
    if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) return json({error:"origin_not_allowed"},403,origin);
    if (!await rateAllowed(request,env)) return json({error:"rate_limited"},429,origin);
    let body;
    try { body = await request.json(); } catch { return json({error:"invalid_json"},400,origin); }
    // Honeypot: bots fill this hidden field. Silently accept without storing.
    if (clean(body.website,120)) return json({ok:true},202,origin);
    const fullName=clean(body.fullName,100);
    const email=clean(body.email,160).toLowerCase();
    const phone=clean(body.phone,32);
    const country=clean(body.country,80);
    const language=clean(body.language,2);
    const message=clean(body.message,500);
    const services=Array.isArray(body.services) ? [...new Set(body.services.filter(x=>ALLOWED_SERVICES.has(x)))].slice(0,5) : [];
    if (!fullName || !validEmail(email) || !country || !LANGS.has(language) || services.length===0 || body.consent!==true) {
      return json({error:"validation_failed"},400,origin);
    }
    const now=new Date();
    const id="ADL-"+now.getTime().toString(36).toUpperCase()+"-"+crypto.randomUUID().slice(0,8).toUpperCase();
    const expires=new Date(now.getTime()+30*24*60*60*1000).toISOString();
    await env.DB.prepare("INSERT INTO enquiries(id,created_at,updated_at,full_name,email,phone,country,preferred_language,services_json,message,consent_version,status,expires_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(id,now.toISOString(),now.toISOString(),fullName,email,phone,country,language,JSON.stringify(services),message,"2027-01", "NEW",expires).run();
    return json({ok:true,reference:id},201,origin);
  },
  async scheduled(event,env,ctx) {
    // Remove expired minimal enquiries and old rate-limit buckets.
    ctx.waitUntil(Promise.all([
      env.DB.prepare("DELETE FROM enquiries WHERE expires_at < ?").bind(new Date().toISOString()).run(),
      env.DB.prepare("DELETE FROM request_limits WHERE window_start < ?").bind(new Date(Date.now()-48*3600000).toISOString().slice(0,13)).run()
    ]));
  }
};