# Gudu (ಗೂಡು) — Final Acceptance Checklist

> Design & developed by **mydesignnexus** — https://www.mydesignnexus.in/  
> WhatsApp Contact: **+91 8861 241984**

- [x] **Managed Database Only:** All 39 Drizzle MySQL tables provisioned on Manus Managed MySQL (`pnpm db:push` clean); zero Supabase/Firebase/external DBs.
- [x] **Zero-Content Fleet Console:** `/api/v1/*` has zero endpoints reading box documents/chats; `POST /api/v1/heartbeats` rejects any non-allowlisted field with HTTP 400.
- [x] **Pre-Retrieval Permission Filtering:** Proven in live Vitest test (`clerk@hdccb.demo` vs `admin@hdccb.demo` on `Board Minutes (Restricted)`).
- [x] **Tamper-Evident Audit Chain:** SHA-256 hash chain verified via `/audit/verify` with zero broken links.
- [x] **Ed25519 Signed Releases & Offline Licences:** Keypair generation, canonical signing, tampered manifest refusal, and no-lock-out licence expiry behaviour implemented and tested.
- [x] **Woven Nest Design System:** Light/dark CSS variables, 100% self-hosted Noto Latin/Kannada/Devanagari/Mono fonts, GSAP motion, R3F hero, living style guide at `/console/design-system`, `pnpm run lint:design` passes.
- [x] **mydesignnexus Credits & Contact:** `shared/credits.ts`, code headers, Vite/esbuild bundle banners, `NOTICE`, `/humans.txt`, `X-Built-By: mydesignnexus`, WhatsApp contact on public pages & film, zero external WhatsApp links in box UI; `pnpm run check:credits` passes.
- [x] **Narrated Product Film (Section 13):** 1920×1080 30fps & 1280×720 MP4 + WebM + WebP poster + captions + chapters + 7 `/guides` clips, voiced by Manus Indian-English TTS (`en-in-advisor-8`) over soft ambient music bed, persistent `mydesignnexus` badge on every frame, embedded at `/#film` and stored in Manus storage + `videos` table.
- [x] **Physical Box Bundle & Fake Model Server:** `bundle/` (Docker Compose, Ubuntu offline installer, default-deny UFW firewall) + `docs/BOX_INSTALL.md` + `examples/fake-model/server.mjs`.
- [x] **Build & Tests Green:** `pnpm check`, `pnpm test` (20/20), `pnpm run check:credits`, `pnpm run lint:design`, and `pnpm build` all pass cleanly.
