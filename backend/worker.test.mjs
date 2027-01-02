import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.js";

const ORIGIN = "https://cvalkair2020-dotcom.github.io";
const baseEnv = { ALLOWED_ORIGIN: ORIGIN };

test("health endpoint responds without exposing configuration", async () => {
  const res = await worker.fetch(new Request("https://api.example.workers.dev/api/health"), baseEnv);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, service: "adl-operations-api" });
});

test("admin endpoints reject requests without an Access JWT", async () => {
  const res = await worker.fetch(new Request("https://api.example.workers.dev/api/admin/me", { headers: { Origin: ORIGIN } }), baseEnv);
  assert.equal(res.status, 401);
  assert.deepEqual(await res.json(), { error: "unauthorized" });
});

test("public intake rejects an unapproved origin", async () => {
  const res = await worker.fetch(new Request("https://api.example.workers.dev/api/enquiries", {
    method: "POST", headers: { Origin: "https://attacker.example", "Content-Type": "application/json" },
    body: JSON.stringify({})
  }), { ...baseEnv, RATE_LIMIT_SALT: "test-only" });
  assert.equal(res.status, 403);
});

test("public intake fails closed when rate-limit secret is absent", async () => {
  const res = await worker.fetch(new Request("https://api.example.workers.dev/api/enquiries", {
    method: "POST", headers: { Origin: ORIGIN, "Content-Type": "application/json" }, body: "{}"
  }), baseEnv);
  assert.equal(res.status, 503);
});

test("public intake requires JSON", async () => {
  const res = await worker.fetch(new Request("https://api.example.workers.dev/api/enquiries", {
    method: "POST", headers: { Origin: ORIGIN, "Content-Type": "text/plain" }, body: "hello"
  }), { ...baseEnv, RATE_LIMIT_SALT: "test-only", DB: { prepare() { throw new Error("DB should not be reached"); } } });
  assert.equal(res.status, 415);
});

test("public intake rejects oversized bodies while streaming", async () => {
  const res = await worker.fetch(new Request("https://api.example.workers.dev/api/enquiries", {
    method: "POST", headers: { Origin: ORIGIN, "Content-Type": "application/json" },
    body: JSON.stringify({ message: "x".repeat(9000) })
  }), { ...baseEnv, RATE_LIMIT_SALT: "test-only", DB: { prepare() { throw new Error("DB should not be reached"); } } });
  assert.equal(res.status, 413);
  assert.deepEqual(await res.json(), { error: "payload_too_large" });
});

test("unknown routes return 404", async () => {
  const res = await worker.fetch(new Request("https://api.example.workers.dev/not-found"), baseEnv);
  assert.equal(res.status, 404);
});
