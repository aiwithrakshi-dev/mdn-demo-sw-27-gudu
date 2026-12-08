# Gudu (ಗೂಡು) — Automated Test & Verification Report

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/

## Summary

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| TypeScript Strict Check | `pnpm check` | **PASS** | 0 errors across `client/`, `server/`, `shared/` |
| Credit & Attribution Enforcement | `pnpm run check:credits` | **PASS** | Verified `shared/credits.ts`, `NOTICE`, `/humans.txt`, `package.json`, `vite.config.ts`, `X-Built-By`, `bundle/CREDITS.txt`, and zero external WhatsApp links in `BoxApp.tsx` |
| Woven Nest Design Linter | `pnpm run lint:design` | **PASS** | 0 external font CDNs, 0 banned AI clichés (`Sparkles`, purple gradients), all self-hosted `@fontsource` Noto fonts verified |
| Vitest Unit & Live Integration Suite | `pnpm test` | **PASS (20/20)** | `server/gudu.test.ts` (12), `server/platform.test.ts` (7), `server/auth.logout.test.ts` (1) |

## Key Security Invariants Verified

1. **Ed25519 Signing & Tamper Refusal:** Verified keypair generation, canonical JSON signing, signature validation, and rejection when a single field (`version`) is modified.
2. **AES-256-GCM Key Encryption:** Verified private signing keys are encrypted at rest and round-trip cleanly.
3. **Strict Telemetry Allowlist:** Verified valid numeric/version heartbeats pass `TelemetryPayloadSchema`, while heartbeats containing `prompt`, `document`, `filename`, `user_email`, or `answer` are rejected both at schema level and live HTTP `POST /api/v1/heartbeats` with HTTP `400`.
4. **Pre-Retrieval Collection Permission Filtering:** Authenticated live against `hdccb-hq` as `clerk@hdccb.demo` and `admin@hdccb.demo`. Searching `"treasury quorum board minutes"` returned **0** results from `Board Minutes (Restricted)` for the Clerk and ranked `Board Minutes (Restricted)` **#1** for the Admin.
5. **Multilingual Kannada Retrieval:** Authenticated as Clerk and queried `"ಬೆಳೆ ಸಾಲ ಬಡ್ಡಿ ದರ"`, confirming grounded Kannada/English circular retrieval.
6. **SHA-256 Audit Chain Verification:** Executed `POST /box/hdccb-hq/api/v1/audit/verify` as Admin; confirmed `verified: true`, `firstBrokenId: null`, and intact chain across all seeded and live-generated audit entries.
