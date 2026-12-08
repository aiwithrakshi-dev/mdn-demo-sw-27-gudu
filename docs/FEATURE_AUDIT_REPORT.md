# Gudu (ಗೂಡು) — Feature Audit Report

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/

Every row in `docs/FEATURE_MATRIX.md` was audited end-to-end across schema, backend API, frontend UI, and automated integration tests.

| Area | Audited Behaviour | Result |
| :--- | :--- | :--- |
| **Public Site & Live Demo** | Landing hero, embedded Product Film (`#film`), interactive live demo ask, `/what-we-see` telemetry inspector, `/models` catalogue, `/security` public keys, `/guides` chapter clips, Contact Us WhatsApp section. | **PASS** |
| **Fleet Console Auth & RBAC** | Email/password bcrypt login (`gd_console` `HttpOnly` cookie, `SameSite=None; Secure` on HTTPS Preview), lockout protection, demo chips (`Demo@12345`), separation between Gudu Admin (`ops@gudu.demo`) and Customer IT Admin (`it@hdccb.demo`). | **PASS** |
| **Fleet Operations** | 5 seeded organisations, 6 devices (connected + air-gapped), 90-day health metrics, Ed25519 release creation & signing, canary/prod rollout rings, offline licence issuance, alerts, tickets, signing key rotation. | **PASS** |
| **Box Workspace & Search** | 2 seeded virtual boxes (`hdccb-hq`, `mysuru-care`), hybrid keyword + vector retrieval (RRF), Kannada + English search, cited streaming Q&A, honest "not found" fallback, Extractive fallback, document upload & versioning. | **PASS** |
| **Pre-Retrieval Permissions** | Verified via live integration test: Clerk (`clerk@hdccb.demo`) receives **0** results from `Board Minutes (Restricted)`; Admin (`admin@hdccb.demo`) retrieves it at rank #1. | **PASS** |
| **Hash-Chained Audit Log** | Verified via `POST /box/hdccb-hq/api/v1/audit/verify`: `verified: true`, `firstBrokenId: null`, CSV/JSON export available to Admin & Auditor. | **PASS** |
| **Physical Box Bundle** | `bundle/docker-compose.yml`, `bundle/install.sh`, `bundle/firewall.sh`, `bundle/Caddyfile`, `bundle/CREDITS.txt`, `docs/BOX_INSTALL.md`, and `examples/fake-model/server.mjs` ready for air-gapped Ubuntu 24.04 LTS deployment. | **PASS** |
