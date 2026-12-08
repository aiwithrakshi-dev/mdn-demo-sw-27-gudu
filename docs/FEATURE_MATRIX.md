# Gudu (ಗೂಡು) — Feature Matrix

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/

| # | Feature Area | Requirement | Implementation | Verified By | Film Chapter |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **On-Premises Isolation** | Runs locally on customer hardware via `MODEL_BASE_URL` (Ollama/vLLM) with Extractive fallback | `server/routes/boxApi.ts`, `bundle/`, `examples/fake-model/` | `server/gudu.test.ts`, `bundle/install.sh` | Ch. 02 (Stays Inside) |
| 2 | **Document Ingestion & OCR** | PDF, DOCX, XLSX, TXT + Kannada/Hindi/English OCR + version archiving | `server/lib/ingest.ts`, `boxApi.ts` `/documents` | `server/gudu.test.ts` | Ch. 03 (Your Documents) |
| 3 | **Hybrid Search** | Keyword + multilingual local embeddings fused via Reciprocal Rank Fusion + side-by-side preview | `server/lib/embeddings.ts`, `boxApi.ts` `/search`, `BoxApp.tsx` | `server/gudu.test.ts` | Ch. 04 (Search) |
| 4 | **Cited Multilingual Q&A** | Kannada & English Q&A with clickable page citations and honest "not found" refusal | `boxApi.ts` `/ask`, `BoxApp.tsx` | `server/gudu.test.ts` | Ch. 05 (Answers with Sources) |
| 5 | **Pre-Retrieval Permissions** | Collection grants filtered before retrieval (Clerk never sees Board Minutes; Admin does) | `boxApi.ts` `getReadableCollectionIds` | `server/gudu.test.ts` (live test) | Ch. 06 (Access & Audit) |
| 6 | **Hash-Chained Audit Log** | Append-only SHA-256 `prevHash -> hash` chain, tamper detection, CSV/JSON export | `server/lib/audit.ts`, `boxApi.ts` `/audit/verify` | `server/gudu.test.ts` (live test) | Ch. 06 (Access & Audit) |
| 7 | **Zero-Content Fleet Console** | Fleet overview, orgs, devices, 90-day health charts, alerts, tickets without box content | `server/routes/consoleApi.ts`, `ConsoleApp.tsx` | `server/gudu.test.ts` | Ch. 07 (Fleet Console) |
| 8 | **Strict Telemetry Allowlist** | Rejects any heartbeat with prompts, docs, filenames, or emails (HTTP 400) | `shared/telemetry.ts`, `consoleApi.ts` `/heartbeats` | `server/gudu.test.ts` | Ch. 07 (Fleet Console) |
| 9 | **Ed25519 Signed Releases & Rollouts** | Cryptographically signed release manifests, canary/prod rings, customer approval, USB verification | `server/lib/crypto.ts`, `consoleApi.ts`, `boxApi.ts` `/updates/verify` | `server/gudu.test.ts` | Ch. 08 (Signed Updates) |
| 10 | **Offline Licences (No Lock-Out)** | Ed25519 signed offline licences; expired licence never locks out documents | `shared/telemetry.ts`, `consoleApi.ts` `/licences`, `boxApi.ts` `/licence/import` | `server/gudu.test.ts` | Ch. 08 (Signed Updates) |
| 11 | **Woven Nest Design System** | Exact light/dark tokens, self-hosted Noto fonts, GSAP motion, R3F hero, `/console/design-system` | `shared/styles/tokens.css`, `DesignSystemPage.tsx` | `scripts/lint-design.ts` | Ch. 01–09 |
| 12 | **mydesignnexus Credits & Contact** | Code headers, bundle banners, `NOTICE`, `/humans.txt`, `X-Built-By`, WhatsApp on public site & film, zero external links inside box | `shared/credits.ts`, `Credit.tsx`, `vite.config.ts` | `scripts/check-credits.ts` | Ch. 01–09 + Badge |
