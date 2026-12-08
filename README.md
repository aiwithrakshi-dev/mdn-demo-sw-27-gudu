# Gudu

**MDN-DEMO-SW-27** · demo project by [MyDesignNexus](https://github.com/aiwithrakshi-dev)

| | |
|---|---|
| Demo number | MDN-DEMO-SW-27 |
| Live demo | https://gudu-slf39ayx.manus.space/ |
| Prompt | https://drive.google.com/file/d/1ucc6C7bzEA4yHxDrHmIrEjbOug98_oim/view?usp=sharing |
| Source archive | https://drive.google.com/file/d/1vL01QXlabLO6DqoVzEsopqU1YJo6rOjt/view?usp=sharing |
| Platform | manus.im |
| Developer | Rakshith |
| Licence | [MIT](LICENSE) |

---

# Gudu (ಗೂಡು) — Private On-Premises AI Box & Cloud Fleet Console

> **Design & developed by mydesignnexus** — https://www.mydesignnexus.in/  
> **WhatsApp Contact:** +91 8861 241984

**Gudu (ಗೂಡು — Kannada for *nest*)** is a production-ready private on-premises AI appliance and separate zero-content cloud Fleet Console designed for regulated institutions—co-operative banks, hospitals, law firms, and defence suppliers.

---

## Core Architectural Guarantee

1. **Private On-Premises Box (`/box/:slug`):** Stores all documents, embeddings, OCR text, chats, collection permissions, and SHA-256 hash-chained audit logs strictly inside the customer's building. Talks only to local open-weight models (`MODEL_BASE_URL`, e.g., Ollama, vLLM, or `examples/fake-model`), with automatic **Extractive Fallback** when no model server is attached.
2. **Zero-Content Cloud Fleet Console (`/console`):** Manages organisations, device inventory, Ed25519 signed software releases, staged rollout rings, offline licences, alerts, and support tickets. Enforces a **strict Zod telemetry allowlist** (`shared/telemetry.ts`) that rejects any heartbeat containing document names, prompts, answers, or user emails with HTTP 400.
3. **Pre-Retrieval Permission Filtering:** Collection grants are evaluated in SQL *before* hybrid keyword + vector retrieval runs. A branch clerk never sees passages or citations from restricted collections like *Board Minutes*.
4. **Tamper-Evident Audit Chain:** Every box event (`search.query`, `chat.ask`, `doc.upload`, `perm.change`, `update.applied`, `auth.login`) is linked via SHA-256 `prevHash -> hash` chaining with one-click verification and CSV/JSON export.
5. **No Lock-Out Offline Licences:** Licences are Ed25519-signed JSON files importable via USB. An expired licence displays a calm renewal banner and **never** locks staff out of reading or exporting their documents.

---

## Demo Accounts (Password: `Demo@12345`)

| Surface | Role | Email | Route |
| :--- | :--- | :--- | :--- |
| **Fleet Console** | Gudu Admin | `ops@gudu.demo` | `/console/login` |
| **Fleet Console** | Customer IT Admin | `it@hdccb.demo` | `/console/login` |
| **Bank Box (`hdccb-hq`)** | Box Admin | `admin@hdccb.demo` | `/box/hdccb-hq/login` |
| **Bank Box (`hdccb-hq`)** | Branch Clerk (Restricted) | `clerk@hdccb.demo` | `/box/hdccb-hq/login` |
| **Bank Box (`hdccb-hq`)** | Auditor (Read-only Audit) | `audit@hdccb.demo` | `/box/hdccb-hq/login` |
| **Hospital Box (`mysuru-care`)** | Box Admin | `admin@mysurucare.demo` | `/box/mysuru-care/login` |

---

## Repository Structure

- `client/` — React 19 + TypeScript + Tailwind v4 frontend ("Woven Nest" design system, self-hosted Noto Latin/Kannada/Devanagari/Mono fonts, GSAP motion, R3F "Walled Courtyard" 3D hero).
- `server/` — Express + Drizzle ORM (Manus Managed MySQL) backend split cleanly into `consoleApi.ts` (`/api/v1/*`) and `boxApi.ts` (`/box/:slug/api/v1/*`).
- `shared/` — Single source of truth for credits (`credits.ts`), Woven Nest CSS tokens (`styles/tokens.css`), GSAP motion tokens (`motion/tokens.ts`), and strict telemetry/licence/release Zod schemas (`telemetry.ts`).
- `bundle/` — Physical on-premises Ubuntu 24.04 LTS Docker Compose stack, offline installer (`install.sh`), and default-deny UFW egress firewall (`firewall.sh`).
- `examples/fake-model/` — Zero-dependency deterministic OpenAI-compatible local model server for testing `MODEL_BASE_URL` without a GPU.
- `film/` — Narrated 1920×1080 30fps product film pipeline, script, timeline, captions, chapters, and QA reports.
- `docs/` — Architecture plan (`PLAN.md`), ADRs (`DECISIONS.md`), physical install guide (`BOX_INSTALL.md`), test & audit reports (`TEST_REPORT.md`, `FEATURE_MATRIX.md`, `UI_AUDIT_REPORT.md`, `FEATURE_AUDIT_REPORT.md`, `ACCEPTANCE.md`).

---

## Scripts

```bash
pnpm dev              # Start development server on port 3000
pnpm build            # Build client (Vite) and server (esbuild) with mydesignnexus banners
pnpm check            # TypeScript strict typecheck
pnpm test             # Run Vitest unit + live API security integration tests
pnpm run check:credits # Verify mydesignnexus attribution, headers, NOTICE, and box isolation
pnpm run lint:design   # Verify Woven Nest tokens, self-hosted fonts, and zero banned clichés
```
