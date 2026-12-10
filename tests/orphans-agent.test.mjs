import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { Writable } from "node:stream";
import { afterEach, beforeEach, test } from "node:test";
import bridge from "../api/orphans-agent.mjs";
const oldFetch = globalThis.fetch;
const originalEnv = process.env.VERCEL_ENV;
beforeEach(() => {
  process.env.VERCEL_ENV = "production";
});
afterEach(() => {
  if (originalEnv === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = originalEnv;
});
const originalSecret = process.env.ORPHANS_AGENT_BRIDGE_SECRET;
afterEach(() => {
  globalThis.fetch = oldFetch;
  if (originalSecret === undefined)
    delete process.env.ORPHANS_AGENT_BRIDGE_SECRET;
  else process.env.ORPHANS_AGENT_BRIDGE_SECRET = originalSecret;
});
function request(overrides = {}) {
  return {
    method: "POST",
    headers: {
      origin: "https://quran.zekr.by.zooka-ai.com",
      host: "quran.zekr.by.zooka-ai.com",
      "content-type": "application/json",
      authorization: "Bearer isolated-fixture",
      "sec-fetch-site": "same-origin",
    },
    body: {
      action: "history",
      sessionId: "4740e55c-ab4e-49b2-a54a-e56d036ac84a",
    },
    ...overrides,
  };
}
function response() {
  const chunks = [];
  const headers = new Map();
  const res = new Writable({
    write(chunk, encoding, done) {
      chunks.push(chunk);
      done();
    },
  });
  Object.assign(res, {
    setHeader: (key, value) => headers.set(key, value),
    flushHeaders: () => {
      res.headersSent = true;
    },
    statusCode: 200,
    headersSent: false,
    chunks,
  });
  return res;
}
test("validates the Base44 token only on its official app, then signs exact request bytes and streams records", async () => {
  const secret = "fixture-only-0123456789abcdef0123456789";
  process.env.ORPHANS_AGENT_BRIDGE_SECRET = secret;
  const req = request(),
    res = response();
  let calls = 0;
  globalThis.fetch = async (url, opts) => {
    calls++;
    if (calls === 1) {
      assert.equal(
        url,
        "https://base44.app/api/apps/692235dc089d5988e8a95db7/entities/User/me"
      );
      assert.equal(opts.redirect, "error");
      assert.equal(opts.headers.Authorization, req.headers.authorization);
      return Response.json({
        id: "account_fixture",
        email: "excluded@example.invalid",
      });
    }
    assert.equal(url, "https://zooka-ai.com/api/orphans-agent");
    assert.notEqual(opts.headers.Authorization, req.headers.authorization);
    const [header, payload, mac] =
      opts.headers.Authorization.slice(7).split(".");
    const claims = JSON.parse(Buffer.from(payload, "base64url"));
    assert.equal(
      createHmac("sha256", secret)
        .update(header + "." + payload)
        .digest("base64url"),
      mac
    );
    assert.equal(claims.sub, "account_fixture");
    assert.equal(claims.scope, "/orphansservice");
    assert.equal(claims.exp - claims.iat, 45);
    assert.equal(
      claims.body_sha256,
      createHash("sha256").update(opts.body).digest("hex")
    );
    assert.deepEqual(JSON.parse(opts.body), req.body);
    return new Response('{"type":"history","events":[]}\n{"type":"done"}\n', {
      headers: { "content-type": "application/x-ndjson" },
    });
  };
  await bridge(req, res);
  assert.equal(calls, 2);
  assert.equal(res.statusCode, 200);
  assert.equal(
    Buffer.concat(res.chunks).toString(),
    '{"type":"history","events":[]}\n{"type":"done"}\n'
  );
});
test("missing deployment secret and untrusted origins fail without a provider request", async () => {
  let reads = 0;
  globalThis.fetch = async () => {
    reads++;
    throw new Error("unexpected request");
  };
  delete process.env.ORPHANS_AGENT_BRIDGE_SECRET;
  const out = response();
  await bridge(request(), out);
  assert.equal(out.statusCode, 503);
  const req = request();
  req.headers.origin = "https://unrelated.example";
  const other = response();
  await bridge(req, other);
  assert.equal(other.statusCode, 403);
  assert.equal(reads, 0);
});
test("refuses an unverified Base44 session without touching the core", async () => {
  process.env.ORPHANS_AGENT_BRIDGE_SECRET =
    "fixture-only-0123456789abcdef0123456789";
  let reads = 0;
  globalThis.fetch = async () => {
    reads++;
    return new Response(null, { status: 401 });
  };
  const out = response();
  await bridge(request(), out);
  assert.equal(out.statusCode, 401);
  assert.equal(reads, 1);
});

test("a Preview deployment requires the paired portal and core alias, its own host and a distinct configured secret", async () => {
  const { getZekrOrphansBinding } = await import(
    "../config/orphans-binding.mjs"
  );
  const portalOrigin = "https://zekr-ai-git-feat-orphans-example.vercel.app",
    platformOrigin = "https://chatbot-git-feat-workspace-example.vercel.app";
  const env = {
    VERCEL_ENV: "preview",
    ORPHANS_AGENT_PREVIEW_ZEKR_ORIGIN: portalOrigin,
    ORPHANS_AGENT_PREVIEW_PLATFORM_ORIGIN: platformOrigin,
    VERCEL_BRANCH_URL: new URL(portalOrigin).host,
  };
  assert.deepEqual(getZekrOrphansBinding(env), {
    portalOrigin,
    platformOrigin,
  });
  assert.equal(
    getZekrOrphansBinding({ ...env, VERCEL_BRANCH_URL: "other.vercel.app" }),
    null
  );
  assert.equal(
    getZekrOrphansBinding({
      ...env,
      ORPHANS_AGENT_PREVIEW_PLATFORM_ORIGIN: "https://zooka-ai.com",
    }),
    null
  );
  const old = Object.fromEntries(
    Object.keys(env).map((k) => [k, process.env[k]])
  );
  const previousPreviewSecret = process.env.ORPHANS_AGENT_PREVIEW_BRIDGE_SECRET;
  try {
    Object.assign(process.env, env);
    delete process.env.ORPHANS_AGENT_PREVIEW_BRIDGE_SECRET;
    process.env.ORPHANS_AGENT_BRIDGE_SECRET =
      "fixture-production-key-must-never-be-used";
    const req = request();
    req.headers.origin = portalOrigin;
    req.headers.host = new URL(portalOrigin).host;
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      throw new Error("unexpected");
    };
    const blocked = response();
    await bridge(req, blocked);
    assert.equal(blocked.statusCode, 503);
    assert.equal(calls, 0);
    process.env.ORPHANS_AGENT_PREVIEW_BRIDGE_SECRET =
      "fixture-preview-key-for-bridge-transport";
    globalThis.fetch = async (url, options) => {
      if (url.startsWith("https://base44.app/"))
        return Response.json({ id: "qa_fixture" });
      assert.equal(url, platformOrigin + "/api/orphans-agent");
      const [h, c, s] = options.headers.Authorization.slice(7).split(".");
      assert.equal(
        createHmac("sha256", process.env.ORPHANS_AGENT_PREVIEW_BRIDGE_SECRET)
          .update(h + "." + c)
          .digest("base64url"),
        s
      );
      return new Response('{"type":"done"}\n', {
        headers: { "content-type": "application/x-ndjson" },
      });
    };
    const pass = response();
    await bridge(req, pass);
    assert.equal(pass.statusCode, 200);
  } finally {
    for (const [key, value] of Object.entries(old)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    if (previousPreviewSecret === undefined)
      delete process.env.ORPHANS_AGENT_PREVIEW_BRIDGE_SECRET;
    else
      process.env.ORPHANS_AGENT_PREVIEW_BRIDGE_SECRET = previousPreviewSecret;
  }
});
