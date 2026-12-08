/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { ContactUsSection, PublicFooter, WhatsAppButton } from "@/components/gudu/Credit";
import { PageHeader, StatusPill } from "@/components/gudu/GuduPrimitives";
import { PublicNav } from "@/components/gudu/PublicNav";
import { apiFetch } from "@/lib/api";
import { TELEMETRY_FIELD_DESCRIPTIONS } from "@shared/telemetry";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, KeyRound, Lock, ShieldCheck, XCircle } from "lucide-react";
import type { ReactNode } from "react";

function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <PublicNav />
      <main className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">{children}</main>
      <ContactUsSection />
      <PublicFooter />
      <WhatsAppButton floating />
    </div>
  );
}

export function WhatWeSeePage() {
  const sampleJson = {
    schema_version: 1,
    box_serial: "GUDU-HDCCB-01",
    software_version: "1.6.2",
    recorded_at: "2026-12-04T08:00:00.000Z",
    uptime_seconds: 1296000,
    cpu_pct: 24.5,
    memory_pct: 61.2,
    disk_pct: 38.4,
    gpu_pct: 42.0,
    ingest_queue_depth: 0,
    documents_count: 120,
    users_count: 28,
    questions_today: 84,
    error_counts: { OCR_TIMEOUT: 0 },
    last_backup_at: "2026-12-03T20:30:00.000Z",
    licence_id: "LIC-HDCCB-01-2026",
  };

  return (
    <PublicShell>
      <PageHeader
        title="What the Fleet Console can and cannot see"
        subtitle="Strict allowlist schema enforced by Zod .strict() on both the box and the console."
      />

      <div className="mb-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-2 text-[var(--ok)]">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="type-h2 text-[var(--ink)]">Allowlisted numbers &amp; versions</h2>
          </div>
          <p className="type-body-sm mt-2 text-[var(--ink-2)]">
            Connected boxes send an hourly Ed25519-signed JSON heartbeat containing only the 16 numeric and version fields listed below. Air-gapped boxes export this identical JSON as a status file. Any payload containing an extra field is rejected with HTTP 400.
          </p>
        </div>

        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-2 text-[var(--danger)]">
            <XCircle className="h-5 w-5" />
            <h2 className="type-h2 text-[var(--ink)]">Never collected or accessible</h2>
          </div>
          <p className="type-body-sm mt-2 text-[var(--ink-2)]">
            Document filenames, titles, passages, vectors, OCR text, staff questions, generated answers, citations, collection names, local user names, and audit log details never leave the box. The console has zero endpoints that read box content.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--surface)]">
        <table className="w-full text-left type-body-sm">
          <thead className="border-b border-[var(--line)] bg-[var(--surface-2)]">
            <tr>
              <th className="px-4 py-3 font-semibold">Field</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Purpose</th>
              <th className="px-4 py-3 font-semibold">Example</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {TELEMETRY_FIELD_DESCRIPTIONS.map(row => (
              <tr key={row.field}>
                <td className="px-4 py-2.5 type-mono text-[var(--primary)]">{row.field}</td>
                <td className="px-4 py-2.5 type-mono text-[var(--ink-2)]">{row.type}</td>
                <td className="px-4 py-2.5">{row.description}</td>
                <td className="px-4 py-2.5 type-mono text-[var(--ink-2)]">{row.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h3 className="type-h3 text-[var(--ink)]">Exact sample heartbeat JSON</h3>
        <pre className="mt-3 overflow-x-auto rounded-[10px] bg-[var(--bg)] p-4 type-mono text-[13px] text-[var(--ink)]">
          {JSON.stringify(sampleJson, null, 2)}
        </pre>
      </div>
    </PublicShell>
  );
}

export function ModelsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["public-catalog"],
    queryFn: () =>
      apiFetch<{
        models: Array<{
          id: number;
          name: string;
          maker: string;
          role: string;
          paramsLabel: string;
          licenceName: string;
          licenceUrl: string;
          languages: string[];
          contextLength: number;
          minVramGb: number;
          servingNotes: string;
        }>;
        hardwareSizes: Array<{
          id: number;
          code: string;
          name: string;
          cpuSpec: string;
          ramGb: number;
          gpuSpec: string;
          vramGb: number;
          storageSpec: string;
          recommendedSeats: string;
          notes: string;
        }>;
      }>("/api/v1/public/catalog"),
  });

  return (
    <PublicShell>
      <PageHeader
        title="Open-weight model catalogue & reference hardware"
        subtitle="Every model runs locally on your box through Ollama or vLLM. Box admins explicitly accept each model's licence before enabling it."
      />

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-[10px] bg-[var(--surface-2)]" />
      ) : (
        <div className="space-y-10">
          <div className="overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--surface)]">
            <table className="w-full text-left type-body-sm">
              <thead className="border-b border-[var(--line)] bg-[var(--surface-2)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Model</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Licence</th>
                  <th className="px-4 py-3 font-semibold">Languages</th>
                  <th className="px-4 py-3 text-right font-semibold">Min VRAM</th>
                  <th className="px-4 py-3 font-semibold">Serving notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {(data?.models || []).map(m => (
                  <tr key={m.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--ink)]">{m.name}</div>
                      <div className="text-[12px] text-[var(--ink-2)]">
                        {m.maker} · {m.paramsLabel}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill kind={m.role === "chat" ? "info" : "ok"} label={m.role} />
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={m.licenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--primary)] underline underline-offset-2"
                      >
                        {m.licenceName}
                      </a>
                    </td>
                    <td className="px-4 py-3">{m.languages.join(", ")}</td>
                    <td className="px-4 py-3 text-right type-mono">{m.minVramGb} GB</td>
                    <td className="px-4 py-3 text-[var(--ink-2)]">{m.servingNotes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="type-h2 mb-4 text-[var(--ink)]">Example hardware sizes</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {(data?.hardwareSizes || []).map(h => (
                <div key={h.id} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
                  <span className="type-mono text-[12px] text-[var(--cite)]">{h.code}</span>
                  <h3 className="type-h3 mt-1 text-[var(--ink)]">{h.name}</h3>
                  <dl className="mt-3 space-y-1.5 type-body-sm">
                    <div className="flex justify-between"><dt className="text-[var(--ink-2)]">CPU</dt><dd>{h.cpuSpec}</dd></div>
                    <div className="flex justify-between"><dt className="text-[var(--ink-2)]">RAM</dt><dd className="type-mono">{h.ramGb} GB</dd></div>
                    <div className="flex justify-between"><dt className="text-[var(--ink-2)]">GPU</dt><dd>{h.gpuSpec}</dd></div>
                    <div className="flex justify-between"><dt className="text-[var(--ink-2)]">Storage</dt><dd>{h.storageSpec}</dd></div>
                    <div className="flex justify-between"><dt className="text-[var(--ink-2)]">Capacity</dt><dd className="font-semibold">{h.recommendedSeats}</dd></div>
                  </dl>
                  <p className="mt-3 border-t border-[var(--line)] pt-3 type-body-sm text-[var(--ink-2)]">{h.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PublicShell>
  );
}

export function SecurityPage() {
  const { data } = useQuery({
    queryKey: ["public-signing-keys"],
    queryFn: () =>
      apiFetch<{ keys: Array<{ keyId: string; purpose: string; publicKeyPem: string; status: string }> }>(
        "/api/v1/public/signing-keys"
      ),
  });

  return (
    <PublicShell>
      <PageHeader
        title="Security architecture & cryptographic trust chain"
        subtitle="Designed for co-operative banks, hospitals, law chambers, and defence manufacturers under India's DPDP principles."
      />

      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Lock,
            title: "Pre-retrieval permission enforcement",
            body: "Readable collection IDs are resolved in the repository layer before keyword or vector ranking executes. Restricted passages are never retrieved, cited, or counted.",
          },
          {
            icon: KeyRound,
            title: "Ed25519 signed updates & licences",
            body: "Every release manifest and offline licence file is signed with Ed25519. Boxes verify signatures against pinned public keys and take an AES-256-GCM backup before applying.",
          },
          {
            icon: ShieldCheck,
            title: "Hash-chained audit ledger",
            body: "Every sign-in, search, question, upload, permission change, and backup appends to a SHA-256 hash chain verifiable by internal auditors with one click.",
          },
        ].map(c => (
          <div key={c.title} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
            <c.icon className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="type-h3 mt-3 text-[var(--ink)]">{c.title}</h2>
            <p className="type-body-sm mt-2 text-[var(--ink-2)]">{c.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="type-h2 text-[var(--ink)]">Active pinned public keys (Ed25519)</h2>
        <p className="type-body-sm mt-1 text-[var(--ink-2)]">
          Physical boxes pin these public keys to verify offline licences and `.gudu` release bundles without contacting the internet.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(data?.keys || []).map(k => (
            <div key={k.keyId} className="rounded-[10px] border border-[var(--line)] bg-[var(--bg)] p-4">
              <div className="flex items-center justify-between">
                <span className="type-mono font-semibold text-[var(--primary)]">{k.keyId}</span>
                <StatusPill kind={k.status === "active" ? "ok" : "offline"} label={`${k.purpose} · ${k.status}`} />
              </div>
              <pre className="mt-2 overflow-x-auto type-mono text-[11px] text-[var(--ink-2)]">{k.publicKeyPem}</pre>
            </div>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}

export function GuidesPage() {
  const { data } = useQuery({
    queryKey: ["public-videos"],
    queryFn: () =>
      apiFetch<{
        videos: Array<{
          slug: string;
          kind: string;
          chapterNumber: number | null;
          title: string;
          durationSec: number;
          mp4Url: string;
          posterUrl?: string | null;
        }>;
      }>("/api/v1/public/videos"),
  });

  const clips = (data?.videos || []).filter(v => v.kind === "chapter_clip");
  const fallbackClips = [
    { num: "02", title: "Stays inside: Private AI on your own server", desc: "Box home, answer-mode status chip, and local health telemetry." },
    { num: "03", title: "Your documents: Ingest & scanned Kannada OCR", desc: "Upload PDFs, Word, Excel, and scanned circulars with version superseding." },
    { num: "04", title: "Search: Find the right page in seconds", desc: "Hybrid BM25 + dense vector search with filters and side-by-side preview." },
    { num: "05", title: "Answers with sources: Kannada & English citations", desc: "Streaming answers with numbered citation chips and clean not-found refusal." },
    { num: "06", title: "Access & audit: Permission matrix & SHA-256 chain", desc: "Block restricted board minutes from clerks and verify the hash-chained audit trail." },
    { num: "07", title: "Fleet console: Zero-content monitoring", desc: "90-day health bars, allowlisted telemetry numbers, and expiring licence alerts." },
    { num: "08", title: "Signed updates: Online rings & air-gapped USB bundles", desc: "Ed25519 manifest signing, maintenance approvals, BundleVerify, and rollback." },
  ];

  return (
    <PublicShell>
      <PageHeader
        title="Feature guides & product film chapters"
        subtitle="Short, focused walkthrough clips of every Gudu capability."
      />
      {clips.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {clips.map(clip => (
            <div key={clip.slug} className="overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--surface)]">
              <video controls playsInline preload="none" poster={clip.posterUrl || undefined} className="aspect-video w-full bg-[#111317]">
                <source src={clip.mp4Url} type="video/mp4" />
              </video>
              <div className="p-4">
                <span className="type-label text-[var(--cite)]">Chapter 0{clip.chapterNumber}</span>
                <h3 className="type-h3 mt-1 text-[var(--ink)]">{clip.title}</h3>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {fallbackClips.map(c => (
            <div key={c.num} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
              <span className="type-label text-[var(--cite)]">Chapter {c.num} / 08</span>
              <h3 className="type-h3 mt-1 text-[var(--ink)]">{c.title}</h3>
              <p className="type-body-sm mt-1.5 text-[var(--ink-2)]">{c.desc}</p>
            </div>
          ))}
        </div>
      )}
    </PublicShell>
  );
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  return (
    <PublicShell>
      <PageHeader
        title={kind === "privacy" ? "Privacy Policy" : "Terms of Use"}
        subtitle="Aligned with India's Digital Personal Data Protection Act (DPDP) principles."
      />
      <div className="space-y-4 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6 type-body text-[var(--ink)]">
        {kind === "privacy" ? (
          <>
            <p>
              <strong>Data stays inside your building:</strong> On a physical Gudu box, all uploaded documents, OCR outputs, embeddings, user accounts, questions, answers, and audit records reside solely on your organisation&apos;s hardware.
            </p>
            <p>
              <strong>Allowlisted telemetry only:</strong> Optional fleet heartbeats transmit only the 16 numeric and version fields documented on <code>/what-we-see</code>. Customers can inspect every payload before and after sending, or turn telemetry off completely.
            </p>
            <p>
              <strong>Hosted demo notice:</strong> The virtual demo boxes at <code>/box/hdccb-hq</code> and <code>/box/mysuru-care</code> contain exclusively fictional organisations, people, and sample policies. Do not upload real customer or patient data into the public demo.
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>Demo licences, no billing:</strong> Licences in this hosted environment are demonstration licences issued by the Gudu team with zero payment processing or automated billing.
            </p>
            <p>
              <strong>No data lockout:</strong> When a Gudu offline licence expires, staff retain read-only search and chat access to their documents indefinitely. Updates require a valid licence.
            </p>
            <p>
              <strong>Open-weight models:</strong> Third-party open-weight models listed in <code>/models</code> remain governed by their respective upstream licences (such as Apache 2.0, MIT, Gemma Terms, or Llama 4 Community License).
            </p>
          </>
        )}
      </div>
    </PublicShell>
  );
}
