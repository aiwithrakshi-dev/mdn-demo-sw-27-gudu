<!-- Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Gudu Design System — "Woven Nest"

## 1. Aesthetic Philosophy
Quiet, warm, and institutional, like a well-kept records room at a co-operative bank or legal registry. Paper surfaces (`#F7F5F0`), deep archival ink (`#1A1C22`), a single trustworthy indigo-blue (`#2B4C9B`) for primary actions, and warm jute (`#8A5A1F`) marking every citation and highlighted passage. Answers read like a well-prepared office memo with sources in the margin.

- **Default theme:** Light, with a complete Dark theme (`#111317` background, `#191C21` surface).
- **Strictly excluded:** Surface gradients, glassmorphism, neon glow, purple accents, "AI sparkles", robot imagery, emoji icons, and stock photography.

## 2. Color Tokens (`shared/styles/tokens.css`)
| Token | Light | Dark | Usage |
|---|---|---|---|
| `--bg` | `#F7F5F0` | `#111317` | App background |
| `--surface` | `#FFFFFF` | `#191C21` | Cards, answers, document preview |
| `--surface-2` | `#EFECE5` | `#21252B` | Hover, inputs at rest, table stripes |
| `--line` | `#DDD8CE` | `#2E333A` | Hairlines and borders |
| `--ink` | `#1A1C22` | `#ECEAE4` | Primary text |
| `--ink-2` | `#5F626A` | `#A6A7A3` | Secondary text |
| `--primary` | `#2B4C9B` | `#8EB0F2` | Primary buttons, links, focus ring |
| `--on-primary` | `#FFFFFF` | `#0B1A3A` | Text on primary |
| `--cite` | `#8A5A1F` | `#D9A866` | Citation chips, highlighted passages (20% tint + 2px left rule) |
| `--ok` | `#1E7A4C` | `#4FD18F` | Healthy, verified, applied |
| `--warn` | `#A16207` | `#FACC15` | Expiring, degraded, pending approval |
| `--danger` | `#B42318` | `#F47067` | Failed, refused, destructive actions |
| `--offline` | `#5F626A` | `#A6A7A3` | Air-gapped, silent, not applicable |

## 3. Typography (100% Self-Hosted via `@fontsource`)
- **UI Sans:** Noto Sans (400–700) + Noto Sans Kannada + Noto Sans Devanagari
- **Answers & Editorial Serif:** Noto Serif (400, 600, 700) + Noto Serif Kannada + Noto Serif Devanagari
- **Monospace:** Noto Sans Mono (400) for serials, 8-char hashes, versions, and JSON telemetry
- **Scale:**
  - `display`: `clamp(40px, 5vw, 60px)` / 64px, 700 serif (landing hero only)
  - `h1`: 26 / 32px, 700
  - `h2`: 20 / 28px, 600
  - `h3`: 16 / 24px, 600
  - `body`: 15 / 24px, 400
  - `answer`: 17 / 28px, 400 serif (Kannada 18 / 30px)
  - `body-sm`: 13 / 20px, 400
  - `label`: 12 / 16px, 600 (sentence case)
  - `figure-xl`: 36 / 40px, 700 tabular-nums

## 4. Layout, Spacing, Shape & Motif
- **Spacing tokens:** 4, 8, 12, 16, 20, 24, 32, 40, 56, 80 px.
- **Radius:** 6px (inputs, pills), 10px (buttons, cards), 16px (dialogs, browser frames).
- **Shadows:** `shadow-1` (popovers), `shadow-2` (dialogs, browser frames).
- **Weave motif:** Round woven nest logo holding one small square (your data). Fine three-strand weave line for landing section dividers and empty states.

## 5. Motion (GSAP 3) & 3D (React Three Fiber)
- Motion tokens (`shared/motion/tokens.ts`): `xs` 0.1s, `sm` 0.18s, `md` 0.3s, `lg` 0.5s, `hero` 0.9s. Eases: `power3.out` (enter), `power2.in` (exit).
- Reduced motion respected via `gsap.matchMedia()`.
- 3D scene ("The walled courtyard"): rendered exclusively on the landing hero and console sign-in side panel with WebGL/reduced-motion static fallback.
