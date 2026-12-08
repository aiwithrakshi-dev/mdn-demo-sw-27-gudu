/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { ContactUsSection, PublicFooter, WhatsAppButton } from "@/components/gudu/Credit";
import {
  CitationChip,
  ModeChip,
  StatusPill,
} from "@/components/gudu/GuduPrimitives";
import { NestLogo, WeaveDivider } from "@/components/gudu/NestLogo";
import { PublicNav } from "@/components/gudu/PublicNav";
import { apiFetch } from "@/lib/api";
import { useGSAP } from "@gsap/react";
import { MOTION } from "@shared/motion/tokens";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import Lenis from "lenis";
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  HardDrive,
  KeyRound,
  Languages,
  Lock,
  Play,
  Send,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Streamdown } from "streamdown";

const WalledCourtyard3D = lazy(() =>
  import("@/components/gudu/WalledCourtyard3D").then(m => ({ default: m.WalledCourtyard3D }))
);

interface FilmRecord {
  slug: string;
  title: string;
  durationSec: number;
  mp4Url: string;
  mp4720Url?: string | null;
  webmUrl?: string | null;
  posterUrl?: string | null;
  captionsVtt?: string | null;
  chaptersJson?: Array<{ num: string; title: string; startSec: number; endSec: number }> | null;
  transcriptMd?: string | null;
}

const DEFAULT_CHAPTERS = [
  { num: "01", title: "Introduction", startSec: 0, endSec: 12 },
  { num: "02", title: "Stays inside", startSec: 12, endSec: 25 },
  { num: "03", title: "Scanned Kannada OCR", startSec: 25, endSec: 39 },
  { num: "04", title: "Hybrid search", startSec: 39, endSec: 53 },
  { num: "05", title: "Cited answers", startSec: 53, endSec: 67 },
  { num: "06", title: "Access & audit chain", startSec: 67, endSec: 81 },
  { num: "07", title: "Zero-content fleet console", startSec: 81, endSec: 95 },
  { num: "08", title: "Signed USB updates", startSec: 95, endSec: 112 },
];

const DEMO_QUESTIONS = [
  "What is the current LTV limit and dual appraisal rule for gold loans?",
  "ಕೃಷಿ ಚಿನ್ನದ ಸಾಲದ ಬಡ್ಡಿದರ ಮತ್ತು ಗರಿಷ್ಠ ಮಿತಿ ಎಷ್ಟು?",
  "How often must periodic Re-KYC be completed for high-risk accounts?",
  "What did the Board decide about NPA provisioning? (Restricted test)",
];

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playBtnRef = useRef<HTMLButtonElement>(null);

  const [showTranscript, setShowTranscript] = useState(false);
  const [activeChapter, setActiveChapter] = useState("01");
  const [question, setQuestion] = useState(DEMO_QUESTIONS[0]);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoAnswer, setDemoAnswer] = useState<{
    answerText: string;
    citations: Array<{
      index: number;
      documentTitle: string;
      version: number;
      pageFrom: number;
      headingPath: string;
      snippet: string;
    }>;
    answerMode: "local" | "standin" | "extractive";
    notFound: boolean;
    latencyMs: number;
  } | null>(null);
  const [selectedCite, setSelectedCite] = useState<number | null>(null);

  const { data: videoData } = useQuery({
    queryKey: ["public-videos"],
    queryFn: () => apiFetch<{ videos: FilmRecord[] }>("/api/v1/public/videos"),
  });

  const mainFilm = videoData?.videos?.find(v => v.slug === "gudu-product-film") ?? null;
  const chapters = mainFilm?.chaptersJson?.length ? mainFilm.chaptersJson : DEFAULT_CHAPTERS;

  // Lenis smooth scroll on landing page only (respects reduced motion)
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.0, smoothWheel: true });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-reveal", {
          y: MOTION.offset.md,
          opacity: 0,
          duration: MOTION.duration.lg,
          stagger: 0.08,
          ease: MOTION.ease.enter,
          clearProps: "transform,opacity",
        });
      });
    },
    { scope: containerRef }
  );

  async function handleDemoAsk(qOverride?: string) {
    const q = (qOverride ?? question).trim();
    if (!q) return;
    setQuestion(q);
    setDemoLoading(true);
    setSelectedCite(null);
    try {
      const res = await apiFetch<typeof demoAnswer>("/box/hdccb-hq/api/v1/demo-ask", {
        method: "POST",
        body: JSON.stringify({ question: q }),
      });
      setDemoAnswer(res);
    } catch {
      setDemoAnswer({
        answerText: "Unable to reach the demo box right now. Try again in a moment.",
        citations: [],
        answerMode: "extractive",
        notFound: true,
        latencyMs: 0,
      });
    } finally {
      setDemoLoading(false);
    }
  }

  function scrollToFilm() {
    const el = document.getElementById("film");
    el?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => playBtnRef.current?.focus(), 450);
  }

  function seekToChapter(ch: { num: string; startSec: number }) {
    setActiveChapter(ch.num);
    if (videoRef.current) {
      videoRef.current.currentTime = ch.startSec;
      videoRef.current.play().catch(() => {});
    }
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <PublicNav />

      {/* 1. INTRODUCTION (HERO) */}
      <section className="mx-auto max-w-[1280px] px-4 pb-12 pt-10 sm:px-6 lg:pb-16 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <div className="hero-reveal inline-flex items-center gap-2 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] px-3 py-1 type-label text-[var(--cite)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Private on-premises AI box · English, Kannada &amp; Hindi
            </div>
            <h1 className="hero-reveal type-display text-[var(--ink)]">
              AI that never leaves your building.
            </h1>
            <p className="hero-reveal type-body max-w-xl text-[var(--ink-2)]">
              Gudu (ಗೂಡು) is a private AI server placed inside your co-operative bank, hospital, law chamber, or manufacturing plant. Staff ask questions over internal documents and receive page-cited answers—while your IT team and our fleet console manage licences and signed updates without ever seeing a single file or question.
            </p>
            <div className="hero-reveal flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/box/hdccb-hq/login"
                className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-[var(--primary)] px-6 text-[15px] font-semibold text-[var(--on-primary)] shadow-nest-1 hover:opacity-92"
              >
                Try the demo box
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={scrollToFilm}
                className="inline-flex h-12 items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-5 text-[15px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-2)]"
              >
                <Play className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                Watch the product film
              </button>
            </div>
            <div className="hero-reveal flex flex-wrap gap-2 pt-2">
              <StatusPill kind="ok" label="Zero outbound data by default" />
              <StatusPill kind="info" label="Ed25519 signed USB updates" />
              <StatusPill kind="offline" label="Air-gapped ready" />
            </div>
          </div>

          <div className="hero-reveal lg:col-span-6">
            <Suspense
              fallback={
                <div className="h-[360px] w-full animate-pulse rounded-[16px] border border-[var(--line)] bg-[var(--surface-2)]" />
              }
            >
              <WalledCourtyard3D className="h-[360px] w-full lg:h-[400px]" />
            </Suspense>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT FILM — IMMEDIATELY AFTER INTRODUCTION (Section 12.1 & 13.8) */}
      <section
        id="film"
        aria-labelledby="film-heading"
        className="border-y border-[var(--line)] bg-[var(--surface)] py-14"
      >
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="type-label text-[var(--cite)]">Narrated product walkthrough</span>
              <h2 id="film-heading" className="type-h1 mt-1 text-[var(--ink)]">
                See Gudu in {mainFilm ? `${Math.round(mainFilm.durationSec / 60)} minutes` : "2 minutes"}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="type-body-sm text-[var(--ink-2)]">Voiceover generated with AI</span>
              <WhatsAppButton label="Questions? Chat on WhatsApp" />
            </div>
          </div>

          {/* Reserved 16:9 frame to prevent CLS */}
          <div className="relative aspect-video w-full overflow-hidden rounded-[16px] border border-[var(--line)] bg-[#111317] shadow-nest-2">
            {mainFilm?.mp4Url ? (
              <video
                ref={videoRef}
                controls
                playsInline
                preload="none"
                poster={mainFilm.posterUrl || undefined}
                className="h-full w-full object-cover"
              >
                {mainFilm.webmUrl && <source src={mainFilm.webmUrl} type="video/webm" />}
                <source src={mainFilm.mp4Url} type="video/mp4" />
                {mainFilm.captionsVtt && (
                  <track
                    kind="captions"
                    srcLang="en"
                    label="English"
                    default
                    src={`data:text/vtt;charset=utf-8,${encodeURIComponent(mainFilm.captionsVtt)}`}
                  />
                )}
              </video>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#F7F5F0] p-8 text-center">
                <NestLogo size={56} showKannada />
                <p className="type-h2 mt-4 text-[#1A1C22]">
                  Gudu Product Film (1080p · 8 Chapters)
                </p>
                <p className="type-body-sm mt-2 max-w-lg text-[#5F626A]">
                  Walkthrough covering private on-premises inference, scanned Kannada OCR, hybrid search, page-cited answers, hash-chained audit logs, zero-content fleet management, and Ed25519 USB updates.
                </p>
                <button
                  ref={playBtnRef}
                  type="button"
                  onClick={() => setShowTranscript(true)}
                  className="mt-5 inline-flex h-12 items-center gap-2 rounded-[10px] bg-[#2B4C9B] px-6 text-[15px] font-semibold text-white"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  View chapters &amp; transcript
                </button>
              </div>
            )}
          </div>

          {/* Chapter seek chips */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {chapters.map(ch => (
              <button
                key={ch.num}
                type="button"
                onClick={() => seekToChapter(ch)}
                className={`rounded-[6px] border px-3 py-1.5 type-label transition-colors ${
                  activeChapter === ch.num
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)]"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:text-[var(--ink)]"
                }`}
              >
                {ch.num} · {ch.title}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
            <button
              type="button"
              onClick={() => setShowTranscript(v => !v)}
              className="type-body-sm font-semibold text-[var(--primary)] hover:underline"
            >
              {showTranscript ? "Hide transcript" : "Read the transcript"}
            </button>
            <Link to="/guides" className="type-body-sm font-semibold text-[var(--primary)] hover:underline">
              Watch individual feature clips on /guides →
            </Link>
          </div>

          {showTranscript && (
            <div className="mt-4 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] p-5 type-body-sm text-[var(--ink)]">
              <Streamdown>
                {mainFilm?.transcriptMd ||
                  "**01 · Introduction:** Welcome to Gudu: private AI for your documents, running on a server inside your own building.\n\n**02 · Stays inside:** Your circulars, loan policies, and SOPs remain inside your LAN with zero outbound cloud calls.\n\n**03 · Your documents:** Ingest PDFs, Word, Excel, emails, and scanned Kannada circulars with local 300 DPI OCR.\n\n**04 · Search:** Combine keyword precision and semantic similarity with side-by-side page preview.\n\n**05 · Answers with sources:** Ask in Kannada, Hindi, or English. Every factual claim cites its exact document version and page.\n\n**06 · Access & audit:** Permissions filter passages before retrieval, and every action is chained with SHA-256.\n\n**07 · Fleet console:** Monitor health, versions, and licences across sites with allowlisted numbers only.\n\n**08 · Signed updates:** Verify Ed25519 release bundles online or over USB for air-gapped vaults. Designed and developed by MyDesignNexus."}
              </Streamdown>
            </div>
          )}
        </div>
      </section>

      {/* 3. THE PROBLEM IN THREE SHORT STATEMENTS */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <span className="type-label text-[var(--cite)]">Why regulated teams cannot use public chatbots</span>
          <h2 className="type-h1 mt-1 text-[var(--ink)]">
            Three blockers every IT head and compliance officer faces.
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Confidential circulars cannot leave the branch",
              body: "Loan policies, board minutes, hospital SOPs, and defence drawings cannot be pasted into cloud AI APIs or external vector databases.",
            },
            {
              title: "Unverified answers fail regulatory inspections",
              body: "A loans officer needs the active version of a circular—not a superseded 2024 draft—with exact page citations and a verifiable audit log.",
            },
            {
              title: "Air-gapped servers still need safe updates",
              body: "Managing multiple branch boxes or disconnected vaults requires cryptographic update verification, rollback safety, and zero-content health reporting.",
            },
          ].map(item => (
            <div key={item.title} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
              <h3 className="type-h3 text-[var(--ink)]">{item.title}</h3>
              <p className="type-body-sm mt-2 text-[var(--ink-2)]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <WeaveDivider />

      {/* 4. THE SIX-STEP OPERATIONAL STORY */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <span className="type-label text-[var(--cite)]">How Gudu works end to end</span>
          <h2 className="type-h1 mt-1 text-[var(--ink)]">
            From scanned Kannada circular to verifiable fleet update.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: FileSearch, title: "Documents go in locally", desc: "PDFs, Word, Excel, emails, and scanned Kannada circulars are parsed, OCR'd, chunked, and embedded on your own server." },
            { icon: Languages, title: "Staff ask in Kannada, Hindi, or English", desc: "Branch clerks ask natural questions and get memo-style replies in the same language, scoped strictly to their collections." },
            { icon: CheckCircle2, title: "Every answer cites its page", desc: "Numbered jute citation chips open the exact document version and highlighted passage; unanswerable queries refuse cleanly." },
            { icon: Lock, title: "Every action is hash-chained", desc: "Sign-ins, searches, uploads, permission grants, and answers append to a SHA-256 tamper-evident audit chain." },
            { icon: KeyRound, title: "Updates arrive Ed25519 signed", desc: "Customer IT admins approve maintenance windows; boxes verify signatures against pinned keys and auto-rollback on health failure." },
            { icon: HardDrive, title: "Fleet console sees numbers only", desc: "Allowlisted CPU, disk, version, and count metrics—never document names, passages, questions, or answers." },
          ].map(step => (
            <div key={step.title} className="flex flex-col gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
              <step.icon className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
              <h3 className="type-h3 text-[var(--ink)]">{step.title}</h3>
              <p className="type-body-sm text-[var(--ink-2)]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. LIVE "ASK THE DEMO BANK" PANEL */}
      <section className="border-y border-[var(--line)] bg-[var(--surface)] py-14">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="type-label text-[var(--cite)]">Live virtual demo box · /box/hdccb-hq</span>
              <h2 className="type-h1 mt-1 text-[var(--ink)]">
                Ask Hassan District Co-operative Bank (demo)
              </h2>
            </div>
            <ModeChip mode="standin" />
          </div>

          <div className="rounded-[16px] border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap gap-2">
              {DEMO_QUESTIONS.map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleDemoAsk(q)}
                  className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-left type-body-sm text-[var(--ink)] hover:border-[var(--primary)]"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                handleDemoAsk();
              }}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <input
                type="text"
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="Ask about gold loan LTV, Kannada circulars, or Re-KYC timelines..."
                className="h-12 flex-1 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-4 type-body text-[var(--ink)]"
              />
              <button
                type="submit"
                disabled={demoLoading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-6 text-[15px] font-semibold text-[var(--on-primary)] disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {demoLoading ? "Checking sources…" : "Ask demo box"}
              </button>
            </form>

            {demoAnswer && (
              <div className="mt-6 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
                  <ModeChip mode={demoAnswer.answerMode} />
                  <span className="type-mono text-[12px] text-[var(--ink-2)]">
                    {demoAnswer.latencyMs} ms · Restricted Board Minutes excluded
                  </span>
                </div>
                <div className="type-answer text-[var(--ink)]">
                  <Streamdown>{demoAnswer.answerText}</Streamdown>
                </div>
                {demoAnswer.citations.length > 0 && (
                  <div className="mt-4 space-y-3 border-t border-[var(--line)] pt-4">
                    <p className="type-label text-[var(--ink-2)]">Cited passages (click to inspect):</p>
                    <div className="flex flex-wrap gap-2">
                      {demoAnswer.citations.map(c => (
                        <CitationChip
                          key={c.index}
                          index={c.index}
                          title={c.documentTitle}
                          version={c.version}
                          page={c.pageFrom}
                          active={selectedCite === c.index}
                          onClick={() => setSelectedCite(selectedCite === c.index ? null : c.index)}
                        />
                      ))}
                    </div>
                    {selectedCite !== null && (
                      <div className="passage-highlight mt-2 type-body-sm text-[var(--ink)]">
                        {(() => {
                          const c = demoAnswer.citations.find(x => x.index === selectedCite);
                          if (!c) return null;
                          return (
                            <>
                              <p className="font-semibold text-[var(--cite)]">
                                {c.documentTitle} v{c.version} · p. {c.pageFrom} — {c.headingPath}
                              </p>
                              <p className="mt-1">{c.snippet}</p>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6, 7, 8. REGULATED TEAMS, MODELS & WHAT WE SEE */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
            <WifiOff className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
            <h3 className="type-h2 mt-3 text-[var(--ink)]">Built for regulated teams</h3>
            <p className="type-body-sm mt-2 text-[var(--ink-2)]">
              Pre-retrieval permission filtering, SHA-256 audit chains, air-gapped USB updates, and offline Ed25519 licences that never lock staff out of their documents upon expiry.
            </p>
            <Link to="/security" className="mt-4 inline-flex items-center gap-1 type-body-sm font-semibold text-[var(--primary)] hover:underline">
              Read security architecture →
            </Link>
          </div>
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
            <Languages className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
            <h3 className="type-h2 mt-3 text-[var(--ink)]">Open-weight models</h3>
            <p className="type-body-sm mt-2 text-[var(--ink-2)]">
              Run Sarvam-30B, Sarvam-105B, gpt-oss-20b, Qwen3.6-35B-A3B, Gemma 4, or Llama 4 Scout locally over Ollama or vLLM—with explicit licence acceptance per model.
            </p>
            <Link to="/models" className="mt-4 inline-flex items-center gap-1 type-body-sm font-semibold text-[var(--primary)] hover:underline">
              Inspect model catalogue →
            </Link>
          </div>
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-6">
            <ShieldCheck className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
            <h3 className="type-h2 mt-3 text-[var(--ink)]">What we can see (and can&apos;t)</h3>
            <p className="type-body-sm mt-2 text-[var(--ink-2)]">
              Inspect the exact 16-field allowlisted telemetry JSON schema. Our console API has zero endpoints capable of reading box documents, chats, or user names.
            </p>
            <Link to="/what-we-see" className="mt-4 inline-flex items-center gap-1 type-body-sm font-semibold text-[var(--primary)] hover:underline">
              Verify telemetry schema →
            </Link>
          </div>
        </div>
      </section>

      {/* 9. FAQ & FINAL CTA */}
      <section className="mx-auto max-w-[1280px] px-4 pb-14 sm:px-6">
        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
          <h2 className="type-h1 text-[var(--ink)]">Frequently asked questions</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {[
              {
                q: "Does a Gudu box require internet access to answer questions?",
                a: "No. On a physical box, parsing, OCR, embeddings, search, and the local open-weight model run inside your building with outbound traffic blocked by default.",
              },
              {
                q: "What happens if our offline licence expires?",
                a: "Thirty days before expiry, the box shows a clear renewal banner. After expiry, staff keep read-only search and chat access to every document—Gudu never deletes or locks away your data.",
              },
              {
                q: "Can a clerk discover restricted board minutes through search or AI chat?",
                a: "No. Collection permissions are enforced before keyword and vector retrieval, so restricted passages are never retrieved, cited, counted, or hinted at.",
              },
              {
                q: "How do air-gapped boxes receive software updates?",
                a: "Your IT admin downloads an Ed25519-signed .gudu bundle and one-time install code from the console, carries it via USB, and imports it on the box. Tampered bundles are refused immediately.",
              },
            ].map(item => (
              <div key={item.q} className="space-y-1.5">
                <h3 className="type-h3 text-[var(--ink)]">{item.q}</h3>
                <p className="type-body-sm text-[var(--ink-2)]">{item.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-6">
            <Link
              to="/box/hdccb-hq/login"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[var(--primary)] px-5 text-[14px] font-semibold text-[var(--on-primary)]"
            >
              Explore Hassan Bank demo box
            </Link>
            <Link
              to="/box/mysuru-care/login"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] px-5 text-[14px] font-semibold text-[var(--ink)]"
            >
              Explore Mysuru Care Hospital demo box
            </Link>
            <Link
              to="/login"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] px-5 text-[14px] font-semibold text-[var(--ink)]"
            >
              Open Fleet Console
            </Link>
          </div>
        </div>
      </section>

      {/* 10. CONTACT US (WhatsApp +91 8861 241984) */}
      <ContactUsSection />

      {/* 11. FOOTER */}
      <PublicFooter />
      <WhatsAppButton floating />
    </div>
  );
}
