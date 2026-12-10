# Orphans service agent — isolated Next.js application

The production Zekr site is a Vite/Base44 SPA, not Next.js. This independent app is staged under `apps/orphans-agent`, with Next basePath `/orphansservice`. It does not change the current production route, Base44 users, or other ZOOKA databases. No live migration or deployment is implied.

## Deployment gates
- Approve a dedicated Supabase project or explicitly isolated non-production schema and identity plan (Base44 identities are NOT automatically Supabase identities). Apply db/schema.sql through reviewed migration tooling; first snapshot and run real two-account RLS tests. Existing minors/guardian/payment records must never be migrated or exported without a reviewed privacy and lawful-processing plan.
- Set server-only credentials via Vercel secrets; use a restricted service role only for server-confirmed writes/rate ledger. Publishable key only in browser. Populate approved service/slot catalog. Set ORPHANS_AGENT_ENABLED=true only after testing. No signup or donation/payment tool.
- n8n: provision exact HTTPS webhook and allowed hostname, authentication, idempotency key deduplication; test using synthetic IDs. No arbitrary payload, no child data. A successful HTTP receipt is not proof of delivery.
- Test Gemini provider with a dedicated approved key and budget; AI SDK 6 uses inputSchema and stopWhen: stepCountIs(5). Additional limit of 5 tool executions. Public partner content goes directly to a source card, never in tool output to the model or conversation summaries. Model text is administrative, not a religious source. No arbitrary MCP connections or writes; adapter requires approved server + input/output schemas, and is not enabled by default.
- Deploy the standalone Next app in an approved preview. Only after authenticated E2E and preservation of the existing service's functional/data requirements, configure the existing domain's exact /orphansservice and /orphansservice/:path* routing to this app, before SPA catch-all. Do not point at an unverified deployment. Existing site remains unchanged meanwhile.
- In UAE, confirm applicable charitable collection authorization and privacy requirements before any real donation or child intake. No payment or beneficiary disbursement in this agent.

## Add a tool
Define a strict Zod schema in lib/contracts.ts, add a tool with inputSchema and wrap(label, handler) in lib/ai/tools/index.ts. Use the server-derived context and a fixed table/column allowlist, emit only a sanitized card. For any write/external call, add a server-validated action variant and immutable pending proposal, claim in confirmation endpoint; never allow a model-provided confirmation boolean. Add negative tests and preview acceptance.

## Tests
npm install (generate and retain a reviewed lockfile before deployment); npm test; npm run typecheck; npm run build. CI also runs db/ci-test.sql on disposable PostgreSQL. Live Supabase Auth, actual Gemini, n8n and browser confirmation still require configured preview; local RLS emulation is not a claim of live isolation.
