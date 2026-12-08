/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Credit, WhatsAppButton } from "@/components/gudu/Credit";
import {
  BrowserFrame,
  CitationChip,
  HealthBar,
  ModeChip,
  PageHeader,
  StatusPill,
  ThemeToggle,
} from "@/components/gudu/GuduPrimitives";
import { NestLogo, WeaveDivider } from "@/components/gudu/NestLogo";

const SWATCHES = [
  { token: "--bg", light: "#F7F5F0", dark: "#111317", role: "App background" },
  { token: "--surface", light: "#FFFFFF", dark: "#191C21", role: "Cards & document preview" },
  { token: "--surface-2", light: "#EFECE5", dark: "#21252B", role: "Hover & subtle stripes" },
  { token: "--ink", light: "#1A1C22", dark: "#ECEAE4", role: "Primary text (WCAG AAA)" },
  { token: "--ink-2", light: "#5F626A", dark: "#A6A7A3", role: "Secondary text (≥ 4.5:1)" },
  { token: "--primary", light: "#2B4C9B", dark: "#8EB0F2", role: "Primary action & focus ring" },
  { token: "--cite", light: "#8A5A1F", dark: "#D9A866", role: "Jute citation chips & highlights" },
  { token: "--ok", light: "#1E7A4C", dark: "#4FD18F", role: "Healthy, verified, applied" },
  { token: "--warn", light: "#A16207", dark: "#FACC15", role: "Expiring, pending approval" },
  { token: "--danger", light: "#B42318", dark: "#F47067", role: "Failed, refused, destructive" },
];

export default function DesignSystemPage({ embedded = false }: { embedded?: boolean }) {
  return (
    <div className={embedded ? "space-y-8" : "mx-auto max-w-[1200px] p-6 space-y-8"}>
      <PageHeader
        title="Woven Nest — Living Style Guide"
        subtitle="Single source of truth for Gudu colour tokens, self-hosted Noto typography, components, and mydesignnexus credits."
        action={<ThemeToggle />}
      />

      {/* Colours */}
      <section className="space-y-3">
        <h2 className="type-h2">Colour tokens</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SWATCHES.map(s => (
            <div key={s.token} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-3">
              <div className="h-12 w-full rounded-[6px] border border-[var(--line)]" style={{ backgroundColor: `var(${s.token})` }} />
              <div className="mt-2 type-mono text-[12px] font-semibold">{s.token}</div>
              <div className="type-body-sm text-[var(--ink-2)]">{s.role}</div>
              <div className="type-mono text-[11px] text-[var(--ink-2)]">{s.light} / {s.dark}</div>
            </div>
          ))}
        </div>
      </section>

      <WeaveDivider />

      {/* Typography */}
      <section className="space-y-3 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="type-h2">Self-hosted Noto Typography (English · ಕನ್ನಡ · हिन्दी)</h2>
        <p className="type-display">AI that never leaves your building.</p>
        <p className="type-h1">H1 · Hassan District Co-operative Bank (demo)</p>
        <p className="type-answer">
          Answer Serif · Under Gold Loan Policy v3, branches may sanction up to 75% LTV on hallmarked 22-carat gold ornaments.
        </p>
        <p className="type-answer" lang="kn">
          ಕನ್ನಡ ಉತ್ತರ · ಕೃಷಿ ಚಿನ್ನದ ಸಾಲಕ್ಕೆ ವಾರ್ಷಿಕ 9.25% ಬಡ್ಡಿದರ ಮತ್ತು ಗರಿಷ್ಠ ರೂ. 20,00,000 ಮಿತಿ ಅನ್ವಯಿಸುತ್ತದೆ.
        </p>
        <p className="type-mono">Mono · GUDU-HDCCB-01 · version 1.6.2 · SHA-256: 9f84b2c1</p>
      </section>

      {/* Components */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6 space-y-4">
          <h2 className="type-h3">Status pills &amp; answer modes</h2>
          <div className="flex flex-wrap gap-2">
            <StatusPill kind="ok" label="Healthy" />
            <StatusPill kind="warn" label="Expiring in 12d" />
            <StatusPill kind="danger" label="Bundle refused" />
            <StatusPill kind="offline" label="Air-gapped" />
            <StatusPill kind="info" label="Pending approval" />
          </div>
          <div className="flex flex-col items-start gap-2">
            <ModeChip mode="local" />
            <ModeChip mode="standin" />
            <ModeChip mode="extractive" />
          </div>
          <HealthBar days={24} degradedIndices={[12, 13]} />
        </div>

        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6 space-y-4">
          <h2 className="type-h3">Citations, passage highlight &amp; credits</h2>
          <div className="flex flex-wrap gap-2">
            <CitationChip index={1} title="Gold Loan Policy (Demo)" version={3} page={12} active />
            <CitationChip index={2} title="Kannada Circular 2026/14" version={1} page={1} />
          </div>
          <div className="passage-highlight type-body-sm">
            Dual appraisal by an empanelled gold appraiser and the branch manager is mandatory above Rs. 5,00,000.
          </div>
          <div className="space-y-3 border-t border-[var(--line)] pt-4">
            <NestLogo size={32} showKannada />
            <Credit />
            <WhatsAppButton label="WhatsApp +91 8861 241984" />
          </div>
        </div>
      </section>

      <BrowserFrame url="gudu.local/box/hdccb-hq">
        <div className="p-6 type-body-sm text-[var(--ink-2)]">
          BrowserFrame preview shell used across marketing and the 1920×1080 product film.
        </div>
      </BrowserFrame>
    </div>
  );
}
