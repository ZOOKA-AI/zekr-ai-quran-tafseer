import { getVercelOidcTokenSync } from "@vercel/oidc";
import { getZekrOrphansBinding } from "../config/orphans-binding.mjs";
import { createHash, createHmac } from "node:crypto";
import { once } from "node:events";

const app = "692235dc089d5988e8a95db7";

const currentUserUrl = `https://base44.app/api/apps/${app}/entities/User/me`;

const commands = new Set(["source", "message", "tool", "decision", "history"]);
const uuid =
  /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const limit = 16384;

function issueAssertion(secret, subject, body) {
  const encode = (value) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const iat = Math.floor(Date.now() / 1000);
  const claims = {
    iss: "zekr-base44",
    app,
    aud: "zooka-orphans-agent",
    scope: "/orphansservice",
    sub: subject,
    iat,
    exp: iat + 45,
    body_sha256: createHash("sha256").update(body).digest("hex"),
  };
  const payload = encode({ alg: "HS256", typ: "JWT" }) + "." + encode(claims);
  return (
    payload +
    "." +
    createHmac("sha256", secret).update(payload).digest("base64url")
  );
}

async function readCommand(req) {
  if (
    !/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || "") ||
    Number(req.headers["content-length"]) > limit
  )
    throw new Error("invalid_body");
  let raw = req.body;
  if (raw === undefined) {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      const buffer = Buffer.from(chunk);
      bytes += buffer.length;
      if (bytes > limit) throw new Error("invalid_body");
      chunks.push(buffer);
    }
    raw = Buffer.concat(chunks);
  }
  if (Buffer.isBuffer(raw)) raw = raw.toString("utf8");
  const body = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!body || !uuid.test(body.sessionId) || !commands.has(body.action))
    throw new Error("invalid_body");
  const json = JSON.stringify(body);
  if (Buffer.byteLength(json) > limit) throw new Error("invalid_body");
  return json;
}

function previewWorkloadHeaders() {
  if (process.env.VERCEL_ENV !== "preview") return {};
  try {
    // Use only a currently issued workload token; never trigger local CLI
    // refresh, reuse a browser-supplied header or send a production token.
    const token = getVercelOidcTokenSync();
    const parts = token.split(".");
    if (parts.length !== 3 || token.length > 16_384) return {};
    const claims = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8")
    );
    if (
      claims.environment !== "preview" ||
      claims.project !== "zekr-ai" ||
      claims.owner !== "zooka-ai1" ||
      ![
        "https://oidc.vercel.com",
        "https://oidc.vercel.com/zooka-ai1",
      ].includes(claims.iss) ||
      !Number.isSafeInteger(claims.exp) ||
      claims.exp <= Date.now() / 1000 ||
      (process.env.VERCEL_PROJECT_ID &&
        claims.project_id !== process.env.VERCEL_PROJECT_ID)
    )
      return {};
    // The target project's Vercel edge verifies signature, trust and environment.
    return { "x-vercel-trusted-oidc-idp-token": token };
  } catch {
    return {};
  }
}

export default async function orphansAgent(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const fail = (code) => {
    if (!res.headersSent) res.statusCode = code;
    res.end();
  };
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return fail(405);
  }
  const binding = getZekrOrphansBinding();
  if (!binding) return fail(503);
  if (
    req.headers.origin !== binding.portalOrigin ||
    req.headers.host !== new URL(binding.portalOrigin).host ||
    (req.headers["sec-fetch-site"] &&
      req.headers["sec-fetch-site"] !== "same-origin")
  )
    return fail(403);
  const authorization = req.headers.authorization;
  if (
    typeof authorization !== "string" ||
    authorization.length > 8192 ||
    !/^Bearer [^\s,]+$/.test(authorization)
  )
    return fail(401);
  const secret =
    process.env.VERCEL_ENV === "preview"
      ? process.env.ORPHANS_AGENT_PREVIEW_BRIDGE_SECRET
      : process.env.ORPHANS_AGENT_BRIDGE_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) return fail(503);
  let body;
  try {
    body = await readCommand(req);
  } catch {
    return fail(400);
  }
  const disconnect = new AbortController();
  res.on("close", () => disconnect.abort());
  const signal = AbortSignal.any([
    disconnect.signal,
    AbortSignal.timeout(55_000),
  ]);
  try {
    // The Base44 SDK's auth.me() endpoint, pinned to the actual Zekr app.
    const identity = await fetch(currentUserUrl, {
      headers: { Authorization: authorization, "X-App-Id": app },
      redirect: "error",
      cache: "no-store",
      signal,
    });
    if (!identity.ok) {
      await identity.body?.cancel();
      return fail([401, 403].includes(identity.status) ? 401 : 503);
    }
    const user = await identity.json();
    if (typeof user?.id !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(user.id))
      return fail(401);
    const signed = issueAssertion(secret, user.id, body);
    const upstream = await fetch(
      binding.platformOrigin + "/api/orphans-agent",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + signed,
          ...previewWorkloadHeaders(),
          "Content-Type": "application/json",
          Accept: "application/x-ndjson",
        },
        body,
        signal,
        cache: "no-store",
        redirect: "error",
      }
    );
    if (
      !upstream.ok ||
      !upstream.body ||
      !/^application\/x-ndjson(?:;|$)/i.test(
        upstream.headers.get("content-type") || ""
      )
    ) {
      await upstream.body?.cancel();
      return fail(502);
    }
    res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    res.statusCode = 200;
    res.flushHeaders?.();
    let received = 0;
    for await (const chunk of upstream.body) {
      received += chunk.byteLength;
      if (received > 2 * 1024 * 1024) throw new Error("response_too_large");
      if (!res.write(Buffer.from(chunk))) await once(res, "drain", { signal });
    }
    res.end();
  } catch {
    fail(502);
  }
}
