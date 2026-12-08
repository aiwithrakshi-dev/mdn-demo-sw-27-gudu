/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Credit } from "@/components/gudu/Credit";
import {
  CitationChip,
  EmptyState,
  ModeChip,
  PageHeader,
  StatusPill,
  ThemeToggle,
} from "@/components/gudu/GuduPrimitives";
import { NestLogo } from "@/components/gudu/NestLogo";
import { apiFetch, ApiError, formatIndianDate } from "@/lib/api";
import { CREDIT } from "@shared/credits";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  FolderLock,
  Lock,
  LogOut,
  MessageSquare,
  Printer,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

interface BoxInfo {
  id: number;
  slug: string;
  serial: string;
  orgName: string;
  siteName: string;
  mode: "connected" | "air_gapped";
  version: string;
  answerMode: "local" | "standin" | "extractive";
  standingNotice: string | null;
  licence: {
    licenceId: string;
    tier: string;
    seats: number;
    validUntil: string;
    daysLeft: number;
    expiringSoon: boolean;
    expired: boolean;
  } | null;
}

interface BoxUser {
  id: number;
  email: string;
  name: string;
  role: "box_admin" | "collection_manager" | "member" | "auditor";
  department: string;
}

const BOX_DEMO_CHIPS: Record<string, Array<{ email: string; label: string }>> = {
  "hdccb-hq": [
    { email: "admin@hdccb.demo", label: "Box Admin" },
    { email: "loans.manager@hdccb.demo", label: "Loans Manager" },
    { email: "clerk@hdccb.demo", label: "Branch Clerk (No Board Minutes)" },
    { email: "auditor@hdccb.demo", label: "Internal Auditor" },
  ],
  "mysuru-care": [
    { email: "admin@mysurucare.demo", label: "Hospital Box Admin" },
  ],
};

export function BoxLoginPage() {
  const { slug = "hdccb-hq" } = useParams();
  const navigate = useNavigate();
  const chips = BOX_DEMO_CHIPS[slug] || BOX_DEMO_CHIPS["hdccb-hq"];
  const [email, setEmail] = useState(chips[0].email);
  const [password, setPassword] = useState("Demo@12345");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { data: infoData } = useQuery({
    queryKey: ["box-info", slug],
    queryFn: () => apiFetch<{ box: BoxInfo }>(`/box/${slug}/api/v1/info`),
  });

  async function submit(e: React.FormEvent, overrideEmail?: string) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch(`/box/${slug}/api/v1/auth/login`, {
        method: "POST",
        body: JSON.stringify({ email: overrideEmail ?? email, password }),
      });
      navigate(`/box/${slug}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-6 py-4">
        <Link to="/">
          <NestLogo size={28} showKannada />
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to={slug === "hdccb-hq" ? "/box/mysuru-care/login" : "/box/hdccb-hq/login"}
            className="type-body-sm text-[var(--primary)] hover:underline"
          >
            Switch to {slug === "hdccb-hq" ? "Mysuru Care Hospital" : "Hassan Bank"} box
          </Link>
          <ThemeToggle />
        </div>
      </div>

      <div className="mx-auto flex flex-1 w-full max-w-lg items-center px-4 py-10">
        <div className="w-full rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-nest-1">
          <div className="mb-5 space-y-1">
            <span className="type-mono text-[12px] text-[var(--cite)]">
              {infoData?.box.serial ?? slug} · version {infoData?.box.version ?? "1.6.2"}
            </span>
            <h1 className="type-h1 text-[var(--ink)]">
              {infoData?.box.orgName ?? "Gudu Private AI Box"}
            </h1>
            <p className="type-body-sm text-[var(--ink-2)]">
              Sign in with your local box account. All documents and audit logs remain inside this box.
            </p>
          </div>

          <div className="mb-5 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] p-3.5">
            <p className="type-label mb-2 text-[var(--ink-2)]">Try a demo account (password: Demo@12345)</p>
            <div className="flex flex-wrap gap-2">
              {chips.map(c => (
                <button
                  key={c.email}
                  type="button"
                  onClick={e => {
                    setEmail(c.email);
                    setPassword("Demo@12345");
                    submit(e, c.email);
                  }}
                  className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 type-label text-[var(--primary)] hover:border-[var(--primary)]"
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="box-email" className="type-label block mb-1.5">Email</label>
              <input id="box-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3" />
            </div>
            <div>
              <label htmlFor="box-password" className="type-label block mb-1.5">Password</label>
              <input id="box-password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3" />
            </div>
            {error && (
              <div role="alert" className="rounded-[6px] border border-[var(--danger)] bg-[var(--danger-tint)] px-3 py-2 type-body-sm text-[var(--danger)]">
                {error}
              </div>
            )}
            <button type="submit" disabled={loading} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] font-semibold text-[var(--on-primary)]">
              <Lock className="h-4 w-4" />
              {loading ? "Signing in…" : "Sign in to box"}
            </button>
          </form>

          <div className="mt-6 border-t border-[var(--line)] pt-4">
            <Credit offlineBox />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BoxApp() {
  const { slug = "hdccb-hq" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: infoData } = useQuery({
    queryKey: ["box-info", slug],
    queryFn: () => apiFetch<{ box: BoxInfo }>(`/box/${slug}/api/v1/info`),
  });

  const { data: meData, isLoading } = useQuery({
    queryKey: ["box-me", slug],
    queryFn: () => apiFetch<{ user: BoxUser | null }>(`/box/${slug}/api/v1/auth/me`),
  });

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] type-body-sm text-[var(--ink-2)]">Loading box…</div>;
  }

  const user = meData?.user;
  if (!user) {
    return <Navigate to={`/box/${slug}/login`} replace />;
  }

  const box = infoData?.box;

  async function logout() {
    await apiFetch(`/box/${slug}/api/v1/auth/logout`, { method: "POST" });
    qc.clear();
    navigate(`/box/${slug}/login`);
  }

  const navItems = [
    ...(user.role !== "auditor"
      ? [
          { to: `/box/${slug}`, label: "Ask", icon: MessageSquare, exact: true },
          { to: `/box/${slug}/search`, label: "Search", icon: Search },
          { to: `/box/${slug}/collections`, label: "Collections", icon: FolderLock },
        ]
      : []),
    ...(user.role === "box_admin" || user.role === "auditor" || user.role === "collection_manager"
      ? [{ to: `/box/${slug}/audit`, label: "Audit", icon: ShieldCheck }]
      : []),
    ...(user.role === "box_admin"
      ? [{ to: `/box/${slug}/admin`, label: "Admin", icon: Settings }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      {/* Standing clinical/safety notice if present (e.g. Mysuru Care Hospital) */}
      {box?.standingNotice && (
        <div className="border-b border-[var(--warn)] bg-[var(--warn-tint)] px-4 py-2 text-center type-body-sm font-medium text-[var(--warn)]">
          <AlertTriangle className="mr-1.5 inline h-4 w-4" />
          {box.standingNotice}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link to={`/box/${slug}`} className="shrink-0">
              <NestLogo size={28} />
            </Link>
            <div className="hidden md:block truncate">
              <div className="type-body-sm font-semibold truncate">{box?.orgName}</div>
              <div className="type-mono text-[11px] text-[var(--ink-2)]">{box?.serial} · v{box?.version}</div>
            </div>
            <nav aria-label="Box navigation" className="flex items-center gap-1 ml-2">
              {navItems.map(item => {
                const active = item.exact
                  ? location.pathname === item.to
                  : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 type-body-sm font-medium transition-colors ${
                      active
                        ? "bg-[var(--primary)] text-[var(--on-primary)]"
                        : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden xl:block">
              <ModeChip mode={box?.answerMode ?? "standin"} airGapped={box?.mode === "air_gapped"} />
            </div>
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5">
              <div className="text-right">
                <div className="type-label text-[var(--ink)]">{user.name}</div>
                <div className="text-[11px] text-[var(--ink-2)]">{user.role.replace("_", " ")}</div>
              </div>
              <button type="button" onClick={logout} title="Sign out" className="text-[var(--ink-2)] hover:text-[var(--danger)]">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
        <Routes>
          <Route
            index
            element={
              user.role === "auditor" ? (
                <Navigate to={`/box/${slug}/audit`} replace />
              ) : (
                <BoxAskView slug={slug} box={box} />
              )
            }
          />
          <Route path="search" element={<BoxSearchView slug={slug} />} />
          <Route path="collections" element={<BoxCollectionsView slug={slug} user={user} />} />
          <Route path="collections/:id" element={<BoxCollectionDetailView slug={slug} user={user} />} />
          <Route path="documents/:id" element={<BoxDocumentPreviewView slug={slug} />} />
          <Route path="audit" element={<BoxAuditView slug={slug} />} />
          <Route path="admin" element={<BoxAdminView slug={slug} user={user} />} />
        </Routes>
      </main>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)] px-6 py-3">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <Credit offlineBox />
          <div className="flex items-center gap-4 type-body-sm">
            <Link to="/console" className="text-[var(--primary)] hover:underline">Fleet Console</Link>
            <Link to="/" className="text-[var(--ink-2)] hover:text-[var(--ink)]">Landing page</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ==================== BOX ASK & CITED ANSWERS ==================== */

function BoxAskView({ slug, box }: { slug: string; box?: BoxInfo }) {
  const [question, setQuestion] = useState("");
  const [collectionId, setCollectionId] = useState<string>("all");
  const [includeOld, setIncludeOld] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<{
    messageId: number;
    text: string;
    citations: Array<{
      index: number;
      documentId: number;
      documentTitle: string;
      version: number;
      pageFrom: number;
      headingPath: string;
      snippet: string;
      collectionName: string;
    }>;
    answerMode: "local" | "standin" | "extractive";
    notFound: boolean;
    latencyMs: number;
  } | null>(null);
  const [activeCite, setActiveCite] = useState<number | null>(null);

  const { data: homeData } = useQuery({
    queryKey: ["box-home", slug],
    queryFn: () =>
      apiFetch<{
        collections: Array<{ id: number; name: string; documentCount: number; restricted: boolean }>;
        promptTemplates: Array<{ id: number; name: string; promptText: string; language: string }>;
        recentChats: Array<{ id: number; title: string; updatedAt: string }>;
      }>(`/box/${slug}/api/v1/home`),
  });

  async function askQuestion(qOverride?: string) {
    const q = (qOverride ?? question).trim();
    if (!q) return;
    setQuestion(q);
    setLoading(true);
    setStreamingText("");
    setAnswer(null);
    setActiveCite(null);

    try {
      const resp = await fetch(`/box/${slug}/api/v1/ask`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify({
          question: q,
          collectionId: collectionId === "all" ? undefined : Number(collectionId),
          includeOldVersions: includeOld,
        }),
      });

      if (!resp.ok || !resp.body) {
        throw new Error("Request failed");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value, { stream: true }).split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const evt = JSON.parse(line.slice(6));
          if (evt.type === "delta") {
            fullText += evt.text;
            setStreamingText(fullText);
          } else if (evt.type === "done") {
            setAnswer({
              messageId: evt.messageId,
              text: fullText,
              citations: evt.citations || [],
              answerMode: evt.answerMode,
              notFound: evt.notFound,
              latencyMs: evt.latencyMs,
            });
            if (evt.citations?.length > 0) setActiveCite(evt.citations[0].index);
          }
        }
      }
    } catch {
      toast.error("Failed to generate cited answer.");
    } finally {
      setLoading(false);
    }
  }

  async function sendFeedback(fb: "up" | "down") {
    if (!answer) return;
    await apiFetch(`/box/${slug}/api/v1/messages/${answer.messageId}/feedback`, {
      method: "POST",
      body: JSON.stringify({ feedback: fb }),
    });
    toast.success("Feedback recorded locally.");
  }

  const selectedCitation = answer?.citations.find(c => c.index === activeCite) ?? null;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 shadow-nest-1">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h1 className="type-h1 text-[var(--ink)]">Ask your documents</h1>
            <ModeChip mode={box?.answerMode ?? "standin"} airGapped={box?.mode === "air_gapped"} />
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              askQuestion();
            }}
            className="space-y-3"
          >
            <textarea
              rows={3}
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Ask in English, Kannada (ಕನ್ನಡ), or Hindi (हिन्दी)..."
              className="w-full rounded-[10px] border border-[var(--line)] bg-[var(--bg)] p-3.5 type-body text-[var(--ink)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Scope collection"
                  value={collectionId}
                  onChange={e => setCollectionId(e.target.value)}
                  className="h-9 rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-2.5 type-body-sm"
                >
                  <option value="all">All readable collections ({homeData?.collections.length ?? 0})</option>
                  {(homeData?.collections || []).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1.5 type-body-sm text-[var(--ink-2)]">
                  <input type="checkbox" checked={includeOld} onChange={e => setIncludeOld(e.target.checked)} />
                  Include superseded versions
                </label>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[var(--primary)] px-5 text-[14px] font-semibold text-[var(--on-primary)] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {loading ? "Searching & citing…" : "Ask Gudu"}
              </button>
            </div>
          </form>

          {/* Suggested prompts */}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
            {(homeData?.promptTemplates || []).map(pt => (
              <button
                key={pt.id}
                type="button"
                onClick={() => askQuestion(pt.promptText)}
                className="rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 type-body-sm text-[var(--ink)] hover:border-[var(--primary)]"
              >
                {pt.name}
              </button>
            ))}
          </div>
        </div>

        {/* Answer Panel */}
        {(streamingText || answer) && (
          <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-nest-1">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
              <ModeChip mode={answer?.answerMode ?? box?.answerMode ?? "standin"} />
              <div className="flex items-center gap-2">
                {answer && (
                  <>
                    <button type="button" onClick={() => sendFeedback("up")} aria-label="Helpful" className="rounded p-1.5 text-[var(--ink-2)] hover:bg-[var(--surface-2)]"><ThumbsUp className="h-4 w-4" /></button>
                    <button type="button" onClick={() => sendFeedback("down")} aria-label="Not helpful" className="rounded p-1.5 text-[var(--ink-2)] hover:bg-[var(--surface-2)]"><ThumbsDown className="h-4 w-4" /></button>
                    <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--line)] px-2.5 py-1 type-label text-[var(--ink-2)] hover:text-[var(--ink)]">
                      <Printer className="h-3.5 w-3.5" />
                      Export PDF
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="type-answer text-[var(--ink)]" aria-live="polite">
              <Streamdown>{answer?.text || streamingText}</Streamdown>
            </div>

            {answer && answer.citations.length > 0 && (
              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <p className="type-label mb-2 text-[var(--ink-2)]">Sources cited in this answer:</p>
                <div className="flex flex-wrap gap-2">
                  {answer.citations.map(c => (
                    <CitationChip
                      key={c.index}
                      index={c.index}
                      title={c.documentTitle}
                      version={c.version}
                      page={c.pageFrom}
                      active={activeCite === c.index}
                      onClick={() => setActiveCite(c.index)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Rail: Highlighted Source Preview + Readable Collections */}
      <aside className="space-y-6 lg:col-span-4">
        {selectedCitation ? (
          <div className="rounded-[16px] border border-[var(--cite)] bg-[var(--surface)] p-5 shadow-nest-1">
            <div className="flex items-center justify-between">
              <span className="type-label text-[var(--cite)]">Source [{selectedCitation.index}]</span>
              <Link
                to={`/box/${slug}/documents/${selectedCitation.documentId}`}
                className="type-label text-[var(--primary)] hover:underline"
              >
                Open full document →
              </Link>
            </div>
            <h3 className="type-h3 mt-2 text-[var(--ink)]">
              {selectedCitation.documentTitle} v{selectedCitation.version} · p. {selectedCitation.pageFrom}
            </h3>
            <p className="type-body-sm text-[var(--ink-2)]">{selectedCitation.headingPath}</p>
            <div className="passage-highlight mt-3 type-body-sm text-[var(--ink)]">
              {selectedCitation.snippet}
            </div>
          </div>
        ) : (
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="type-h3 text-[var(--ink)]">Readable collections</h2>
            <p className="type-body-sm mt-1 text-[var(--ink-2)]">
              Permissions are enforced before retrieval. Only documents in these collections can be searched or cited.
            </p>
            <div className="mt-3 space-y-2">
              {(homeData?.collections || []).map(c => (
                <Link
                  key={c.id}
                  to={`/box/${slug}/collections/${c.id}`}
                  className="flex items-center justify-between rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2 type-body-sm hover:border-[var(--primary)]"
                >
                  <span className="font-medium">{c.name}</span>
                  <span className="type-mono text-[12px] text-[var(--ink-2)]">{c.documentCount} docs</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ==================== HYBRID SEARCH ==================== */

function BoxSearchView({ slug }: { slug: string }) {
  const [q, setQ] = useState("gold loan LTV");
  const [includeOld, setIncludeOld] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const { data, isFetching, refetch } = useQuery({
    queryKey: ["box-search", slug, q, includeOld],
    queryFn: () =>
      apiFetch<{
        results: Array<{
          chunkId: number;
          documentId: number;
          documentTitle: string;
          version: number;
          isLatest: boolean;
          ocrApplied: boolean;
          pageFrom: number;
          headingPath: string;
          text: string;
          collectionName: string;
          score: number;
        }>;
      }>(`/box/${slug}/api/v1/search?q=${encodeURIComponent(q)}&includeOldVersions=${includeOld}`),
  });

  const results = data?.results || [];
  const selected = results[selectedIdx] ?? results[0] ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hybrid Search"
        subtitle="Keyword + multilingual vector similarity merged with Reciprocal Rank Fusion, filtered by your permissions first."
      />

      <form
        onSubmit={e => {
          e.preventDefault();
          refetch();
        }}
        className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-4"
      >
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search circulars, policies, or Kannada terms..."
          className="h-10 flex-1 min-w-[220px] rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3"
        />
        <label className="inline-flex items-center gap-1.5 type-body-sm">
          <input type="checkbox" checked={includeOld} onChange={e => setIncludeOld(e.target.checked)} />
          Include old versions
        </label>
        <button type="submit" className="h-10 rounded-[10px] bg-[var(--primary)] px-5 text-[14px] font-semibold text-[var(--on-primary)]">
          {isFetching ? "Searching…" : "Search"}
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          {results.length === 0 ? (
            <EmptyState title="No matching passages" description="Try different terms, enable superseded versions, or check whether you have access to that collection." />
          ) : (
            results.map((r, idx) => (
              <button
                key={r.chunkId}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full rounded-[10px] border p-4 text-left transition-colors ${
                  selected?.chunkId === r.chunkId
                    ? "border-[var(--primary)] bg-[var(--surface)]"
                    : "border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-2)]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[var(--ink)]">{r.documentTitle}</span>
                  <span className="type-mono text-[12px] text-[var(--cite)]">v{r.version} · p. {r.pageFrom}</span>
                  {!r.isLatest && <StatusPill kind="warn" label="Superseded" />}
                  {r.ocrApplied && <StatusPill kind="info" label="OCR" />}
                </div>
                <p className="type-body-sm mt-1 text-[var(--ink-2)] line-clamp-2">{r.text}</p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-6">
          {selected && (
            <div className="sticky top-20 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-nest-1">
              <div className="flex items-center justify-between gap-2">
                <span className="type-label text-[var(--cite)]">{selected.collectionName}</span>
                <Link to={`/box/${slug}/documents/${selected.documentId}`} className="type-label text-[var(--primary)] hover:underline">
                  Full document →
                </Link>
              </div>
              <h2 className="type-h2 mt-1">{selected.documentTitle} v{selected.version} · p. {selected.pageFrom}</h2>
              <p className="type-body-sm text-[var(--ink-2)]">{selected.headingPath}</p>
              <div className="passage-highlight mt-4 type-answer text-[var(--ink)]">
                {selected.text}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== COLLECTIONS & DOCUMENTS ==================== */

function BoxCollectionsView({ slug, user }: { slug: string; user: BoxUser }) {
  const { data } = useQuery({
    queryKey: ["box-collections", slug],
    queryFn: () =>
      apiFetch<{
        collections: Array<{
          id: number;
          name: string;
          description: string;
          languages: string[];
          documentCount: number;
          legalHold: boolean;
          restricted: boolean;
        }>;
      }>(`/box/${slug}/api/v1/collections`),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collections"
        subtitle={`Showing collections readable by ${user.name} (${user.role.replace("_", " ")}).`}
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(data?.collections || []).map(c => (
          <Link
            key={c.id}
            to={`/box/${slug}/collections/${c.id}`}
            className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--primary)]"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="type-h3 text-[var(--ink)]">{c.name}</h2>
              {c.restricted && <StatusPill kind="danger" label="Restricted" />}
            </div>
            <p className="type-body-sm mt-1.5 text-[var(--ink-2)]">{c.description}</p>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 type-label text-[var(--ink-2)]">
              <span>{c.documentCount} active documents</span>
              <span>{c.languages.join(", ").toUpperCase()}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function BoxCollectionDetailView({ slug, user }: { slug: string; user: BoxUser }) {
  const { id } = useParams();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [textContent, setTextContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["box-collection", slug, id],
    queryFn: () =>
      apiFetch<{
        collection: { id: number; name: string; description: string; legalHold: boolean; restricted: boolean };
        documents: Array<{ id: number; title: string; filename: string; version: number; isLatest: boolean; ocrApplied: boolean; pages: number; language: string; status: string }>;
      }>(`/box/${slug}/api/v1/collections/${id}`),
  });

  if (isLoading || !data) return <div className="h-48 animate-pulse rounded-[10px] bg-[var(--surface-2)]" />;

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("collectionId", String(id));
      if (title) fd.append("title", title);
      if (textContent) fd.append("textContent", textContent);
      if (file) fd.append("file", file);
      const res = await apiFetch<{ title: string; version: number; chunksCreated: number }>(`/box/${slug}/api/v1/documents/upload`, {
        method: "POST",
        body: fd,
      });
      toast.success(`Ingested ${res.title} v${res.version} (${res.chunksCreated} passages indexed).`);
      setTitle("");
      setTextContent("");
      setFile(null);
      qc.invalidateQueries({ queryKey: ["box-collection", slug, id] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function deleteDoc(docId: number) {
    try {
      await apiFetch(`/box/${slug}/api/v1/documents/${docId}`, { method: "DELETE" });
      toast.success("Document and all its passages/vectors deleted.");
      qc.invalidateQueries({ queryKey: ["box-collection", slug, id] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Delete blocked.");
    }
  }

  const canUpload = user.role === "box_admin" || user.role === "collection_manager";

  return (
    <div className="space-y-6">
      <PageHeader
        title={data.collection.name}
        subtitle={data.collection.description}
        action={data.collection.legalHold ? <StatusPill kind="warn" label="Legal hold active" /> : undefined}
      />

      {canUpload && (
        <form onSubmit={handleUpload} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Upload className="h-4 w-4 text-[var(--primary)]" />
            <h2 className="type-h3">Ingest document (PDF, DOCX, XLSX, TXT, or Kannada circular)</h2>
          </div>
          <p className="type-body-sm text-[var(--ink-2)]">
            Uploading a document with an existing title automatically creates the next version and supersedes the old one.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Document title (e.g. Gold Loan Policy (Demo))" className="h-10 rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3" />
            <input type="file" onChange={e => setFile(e.target.files?.[0] ?? null)} className="h-10 rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 type-body-sm" />
          </div>
          <textarea rows={2} value={textContent} onChange={e => setTextContent(e.target.value)} placeholder="Or paste circular text (English / Kannada / Hindi) directly for immediate indexing..." className="w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] p-3 type-body-sm" />
          <button type="submit" disabled={uploading} className="h-10 rounded-[10px] bg-[var(--primary)] px-5 text-[14px] font-semibold text-[var(--on-primary)]">
            {uploading ? "Parsing, embedding & indexing…" : "Ingest & index document"}
          </button>
        </form>
      )}

      <div className="divide-y divide-[var(--line)] rounded-[10px] border border-[var(--line)] bg-[var(--surface)]">
        {data.documents.map(doc => (
          <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <FileText className="h-4 w-4 text-[var(--primary)]" />
                <Link to={`/box/${slug}/documents/${doc.id}`} className="font-semibold text-[var(--ink)] hover:text-[var(--primary)]">
                  {doc.title}
                </Link>
                <span className="type-mono text-[12px] text-[var(--cite)]">v{doc.version}</span>
                {doc.isLatest ? <StatusPill kind="ok" label="Active" /> : <StatusPill kind="warn" label="Superseded" />}
                {doc.ocrApplied && <StatusPill kind="info" label="OCR 300 DPI" />}
              </div>
              <div className="type-mono text-[11px] text-[var(--ink-2)]">
                {doc.filename} · {doc.pages} pages · lang: {doc.language}
              </div>
            </div>
            {canUpload && (
              <button
                type="button"
                onClick={() => deleteDoc(doc.id)}
                className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--line)] px-2.5 py-1 type-label text-[var(--danger)] hover:bg-[var(--danger-tint)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function BoxDocumentPreviewView({ slug }: { slug: string }) {
  const { id } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["box-doc", slug, id],
    queryFn: () =>
      apiFetch<{
        document: { id: number; title: string; filename: string; version: number; pages: number; sha256: string; ocrApplied: boolean };
        passages: Array<{ id: number; pageFrom: number; headingPath: string; text: string }>;
        versions: Array<{ id: number; version: number; isLatest: boolean }>;
      }>(`/box/${slug}/api/v1/documents/${id}`),
  });

  if (isLoading || !data) return <div className="h-48 animate-pulse rounded-[10px] bg-[var(--surface-2)]" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${data.document.title} (v${data.document.version})`}
        subtitle={`${data.document.filename} · SHA-256: ${data.document.sha256.slice(0, 12)}…`}
        action={
          <div className="flex gap-2">
            {data.versions.map(v => (
              <Link
                key={v.id}
                to={`/box/${slug}/documents/${v.id}`}
                className={`rounded-[6px] border px-3 py-1 type-label ${
                  v.id === data.document.id ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)]" : "border-[var(--line)] bg-[var(--surface)]"
                }`}
              >
                v{v.version} {v.isLatest ? "(Active)" : "(Old)"}
              </Link>
            ))}
          </div>
        }
      />
      <div className="space-y-4">
        {data.passages.map(p => (
          <div key={p.id} className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="type-label text-[var(--cite)]">Page {p.pageFrom} · {p.headingPath}</div>
            <p className="type-answer mt-2 text-[var(--ink)]">{p.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== HASH-CHAINED AUDIT LOG ==================== */

function BoxAuditView({ slug }: { slug: string }) {
  const [chainResult, setChainResult] = useState<{
    verified: boolean;
    totalRecords: number;
    headHash: string | null;
    reason: string | null;
  } | null>(null);

  const { data } = useQuery({
    queryKey: ["box-audit", slug],
    queryFn: () =>
      apiFetch<{
        records: Array<{ id: number; actorEmail: string; action: string; target: string; prevHash: string; hash: string; createdAtIso: string }>;
      }>(`/box/${slug}/api/v1/audit`),
  });

  async function verifyChain() {
    const res = await apiFetch<typeof chainResult>(`/box/${slug}/api/v1/audit/verify`, { method: "POST" });
    setChainResult(res);
    if (res?.verified) toast.success(`All ${res.totalRecords} audit records verified.`);
    else toast.error(res?.reason || "Chain verification failed.");
  }

  async function exportAudit() {
    const res = await apiFetch(`/box/${slug}/api/v1/audit/export`);
    const blob = new Blob([JSON.stringify(res, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gudu-${slug}-audit-export.json`;
    a.click();
    toast.success("Exported signed audit log.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hash-Chained Audit Log"
        subtitle="Append-only SHA-256 ledger of every sign-in, search, question, upload, and permission change."
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={verifyChain} className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[var(--primary)] px-4 text-[14px] font-semibold text-[var(--on-primary)]">
              <ShieldCheck className="h-4 w-4" />
              Verify SHA-256 chain
            </button>
            <button type="button" onClick={exportAudit} className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-4 text-[14px] font-semibold">
              <Download className="h-4 w-4" />
              Export signed JSON
            </button>
          </div>
        }
      />

      {chainResult && (
        <div className={`rounded-[10px] border p-4 flex items-center justify-between ${chainResult.verified ? "border-[var(--ok)] bg-[var(--ok-tint)]" : "border-[var(--danger)] bg-[var(--danger-tint)]"}`}>
          <div className="flex items-center gap-2.5">
            {chainResult.verified ? <CheckCircle2 className="h-5 w-5 text-[var(--ok)]" /> : <ShieldAlert className="h-5 w-5 text-[var(--danger)]" />}
            <div>
              <div className="font-semibold">
                {chainResult.verified
                  ? `Chain verified cleanly (${chainResult.totalRecords} records intact)`
                  : `Tampering detected: ${chainResult.reason}`}
              </div>
              <div className="type-mono text-[12px] text-[var(--ink-2)]">Head hash: {chainResult.headHash?.slice(0, 16)}…</div>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--surface)]">
        <table className="w-full text-left type-body-sm">
          <thead className="border-b border-[var(--line)] bg-[var(--surface-2)]">
            <tr>
              <th className="px-4 py-3 font-semibold">Time</th>
              <th className="px-4 py-3 font-semibold">Actor</th>
              <th className="px-4 py-3 font-semibold">Action</th>
              <th className="px-4 py-3 font-semibold">Target</th>
              <th className="px-4 py-3 font-semibold">Hash (8-char)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {(data?.records || []).map(r => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 type-mono text-[12px] text-[var(--ink-2)]">{formatIndianDate(r.createdAtIso)}</td>
                <td className="px-4 py-2.5">{r.actorEmail}</td>
                <td className="px-4 py-2.5 type-mono text-[var(--primary)]">{r.action}</td>
                <td className="px-4 py-2.5">{r.target}</td>
                <td className="px-4 py-2.5 type-mono text-[12px] text-[var(--ink-2)]">{r.hash.slice(0, 8)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== BOX ADMIN (PERMISSIONS, UPDATES, TELEMETRY, BACKUPS) ==================== */

function BoxAdminView({ slug, user }: { slug: string; user: BoxUser }) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"permissions" | "models" | "updates" | "telemetry" | "backups">("permissions");
  const [bundleJson, setBundleJson] = useState("");
  const [verifyRes, setVerifyRes] = useState<{ verified: boolean; reason?: string; version?: string; keyId?: string; notesSummary?: string } | null>(null);

  const { data: adminData } = useQuery({
    queryKey: ["box-admin", slug],
    enabled: user.role === "box_admin",
    queryFn: () =>
      apiFetch<{
        box: { version: string; answerMode: "local" | "standin" | "extractive"; telemetryEnabled: boolean; storeQuestionTextInAudit: boolean; serial: string };
        models: Array<{ id: number; name: string; role: string; licenceName: string; status: string }>;
        backups: Array<{ id: number; filename: string; sha256: string; status: string; createdAt: string }>;
        telemetryPreview: Record<string, unknown>;
        telemetryHistory: Array<{ id: number; status: string; sentAt: string; payload: Record<string, unknown> }>;
        appliedUpdates: Array<{ id: number; version: string; previousVersion: string; method: string; result: string; detail: string; appliedAt: string }>;
        diagnosticsPreview: Record<string, unknown>;
      }>(`/box/${slug}/api/v1/admin/overview`),
  });

  const { data: permData } = useQuery({
    queryKey: ["box-perms", slug],
    enabled: user.role === "box_admin",
    queryFn: () =>
      apiFetch<{
        groups: Array<{ id: number; name: string }>;
        collections: Array<{ id: number; name: string; restricted: boolean }>;
        grants: Array<{ collectionId: number; groupId: number; level: string }>;
      }>(`/box/${slug}/api/v1/permissions`),
  });

  if (user.role !== "box_admin") {
    return <EmptyState title="Box Administrator required" description="Sign in as a box administrator to manage permissions, updates, backups, and telemetry." />;
  }

  async function updateGrant(collectionId: number, groupId: number, level: string) {
    await apiFetch(`/box/${slug}/api/v1/permissions`, {
      method: "POST",
      body: JSON.stringify({ collectionId, groupId, level }),
    });
    toast.success("Collection permission updated & audit-logged.");
    qc.invalidateQueries({ queryKey: ["box-perms", slug] });
  }

  async function updateSettings(patch: Record<string, unknown>) {
    await apiFetch(`/box/${slug}/api/v1/admin/settings`, {
      method: "POST",
      body: JSON.stringify(patch),
    });
    toast.success("Box settings saved.");
    qc.invalidateQueries({ queryKey: ["box-admin", slug] });
    qc.invalidateQueries({ queryKey: ["box-info", slug] });
  }

  async function loadSampleBundle(tampered: boolean) {
    // Fetch real signed 1.6.3 release bundle via console public/release or synthesize tampered test
    try {
      const rels = await apiFetch<{ releases: Array<{ id: number; version: string }> }>("/api/v1/releases");
      const target = rels.releases[0];
      if (!target) return;
      const bundle = await apiFetch<{ manifest: Record<string, unknown>; signature: string }>(`/api/v1/releases/${target.id}/bundle`);
      if (tampered) {
        bundle.manifest.notes_summary = "TAMPERED PAYLOAD INJECTED BY ATTACKER";
      }
      setBundleJson(JSON.stringify(bundle, null, 2));
      setVerifyRes(null);
    } catch {
      toast.info("Sign in to the Fleet Console in another tab or paste a downloaded .gudu bundle JSON.");
    }
  }

  async function verifyBundle() {
    try {
      const parsed = JSON.parse(bundleJson);
      const res = await apiFetch<typeof verifyRes>(`/box/${slug}/api/v1/admin/updates/verify`, {
        method: "POST",
        body: JSON.stringify(parsed),
      });
      setVerifyRes(res);
    } catch {
      setVerifyRes({ verified: false, reason: "Invalid JSON syntax." });
    }
  }

  async function applyBundle(simulateFailure: boolean) {
    try {
      const parsed = JSON.parse(bundleJson);
      const res = await apiFetch<{ ok: boolean; rolledBack: boolean; message: string }>(`/box/${slug}/api/v1/admin/updates/apply`, {
        method: "POST",
        body: JSON.stringify({ bundle: parsed, method: "air_gapped_usb", simulateHealthCheckFailure: simulateFailure }),
      });
      if (res.ok) toast.success(res.message);
      else toast.error(res.message);
      qc.invalidateQueries({ queryKey: ["box-admin", slug] });
      qc.invalidateQueries({ queryKey: ["box-info", slug] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Update refused.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Box Administration" subtitle={`Local settings, permissions, Ed25519 updates, encrypted backups, and telemetry for ${slug}.`} />

      <div className="flex flex-wrap gap-2 border-b border-[var(--line)] pb-3">
        {[
          { id: "permissions", label: "Permissions matrix" },
          { id: "models", label: "Models & answer mode" },
          { id: "updates", label: "Signed updates (BundleVerify)" },
          { id: "telemetry", label: "Telemetry & diagnostics" },
          { id: "backups", label: "Encrypted backups" },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-[10px] px-4 py-2 type-body-sm font-semibold ${
              tab === t.id ? "bg-[var(--primary)] text-[var(--on-primary)]" : "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "permissions" && permData && (
        <div className="overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="type-h3 mb-3">PermissionMatrix (Groups × Collections)</h2>
          <table className="w-full text-left type-body-sm">
            <thead className="border-b border-[var(--line)] bg-[var(--surface-2)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Collection</th>
                {permData.groups.map(g => (
                  <th key={g.id} className="px-4 py-3 font-semibold">{g.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {permData.collections.map(c => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium">
                    {c.name} {c.restricted && <StatusPill kind="danger" label="Restricted" />}
                  </td>
                  {permData.groups.map(g => {
                    const current = permData.grants.find(gr => gr.collectionId === c.id && gr.groupId === g.id)?.level ?? "none";
                    return (
                      <td key={g.id} className="px-4 py-2.5">
                        <select
                          aria-label={`${c.name} access for ${g.name}`}
                          value={current}
                          onChange={e => updateGrant(c.id, g.id, e.target.value)}
                          className="h-9 rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-2 type-body-sm"
                        >
                          <option value="none">No access</option>
                          <option value="reader">Reader</option>
                          <option value="editor">Editor</option>
                          <option value="manager">Manager</option>
                        </select>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "models" && adminData && (
        <div className="space-y-5">
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
            <h2 className="type-h3">Answer mode</h2>
            <div className="flex flex-wrap gap-3">
              {(["standin", "extractive", "local"] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateSettings({ answerMode: m })}
                  className={`rounded-[10px] border px-4 py-2.5 type-body-sm font-semibold ${
                    adminData.box.answerMode === m ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)]" : "border-[var(--line)] bg-[var(--bg)]"
                  }`}
                >
                  {m === "standin" ? "Demo stand-in (hosted preview)" : m === "extractive" ? "Extractive (cited passages only)" : "Local model (MODEL_BASE_URL)"}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
            <h2 className="type-h3">Installed open-weight models</h2>
            {adminData.models.map(m => (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3 last:border-0">
                <div>
                  <div className="font-semibold">{m.name} ({m.role})</div>
                  <div className="type-body-sm text-[var(--ink-2)]">Licence: {m.licenceName}</div>
                </div>
                {m.status === "unaccepted" ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/box/${slug}/api/v1/admin/models/${m.id}/accept-licence`, { method: "POST" });
                      toast.success(`Accepted ${m.licenceName} for ${m.name}.`);
                      qc.invalidateQueries({ queryKey: ["box-admin", slug] });
                    }}
                    className="h-9 rounded-[10px] bg-[var(--primary)] px-3.5 type-label text-[var(--on-primary)]"
                  >
                    Accept licence
                  </button>
                ) : (
                  <StatusPill kind="ok" label={m.status} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "updates" && adminData && (
        <div className="space-y-5">
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="type-h3">BundleVerify · Offline USB / Online Update Verification</h2>
              <div className="flex gap-2">
                <button type="button" onClick={() => loadSampleBundle(false)} className="rounded-[6px] border border-[var(--line)] px-3 py-1 type-label hover:border-[var(--primary)]">
                  Load valid signed bundle
                </button>
                <button type="button" onClick={() => loadSampleBundle(true)} className="rounded-[6px] border border-[var(--danger)] px-3 py-1 type-label text-[var(--danger)]">
                  Load tampered bundle
                </button>
              </div>
            </div>
            <textarea
              rows={6}
              value={bundleJson}
              onChange={e => setBundleJson(e.target.value)}
              placeholder="Paste downloaded .gudu.json signed release bundle..."
              className="w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] p-3 type-mono text-[12px]"
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={verifyBundle} className="h-10 rounded-[10px] bg-[var(--primary)] px-4 text-[14px] font-semibold text-[var(--on-primary)]">
                Verify Ed25519 signature
              </button>
              {verifyRes?.verified && (
                <>
                  <button type="button" onClick={() => applyBundle(false)} className="h-10 rounded-[10px] bg-[var(--ok)] px-4 text-[14px] font-semibold text-white">
                    Backup &amp; apply v{verifyRes.version}
                  </button>
                  <button type="button" onClick={() => applyBundle(true)} className="h-10 rounded-[10px] border border-[var(--warn)] px-4 text-[14px] font-semibold text-[var(--warn)]">
                    Test failed health check (auto-rollback)
                  </button>
                </>
              )}
            </div>
            {verifyRes && (
              <div className={`rounded-[10px] border p-4 type-body-sm ${verifyRes.verified ? "border-[var(--ok)] bg-[var(--ok-tint)]" : "border-[var(--danger)] bg-[var(--danger-tint)]"}`}>
                {verifyRes.verified ? (
                  <div>
                    <div className="font-semibold text-[var(--ok)]">Ed25519 signature verified ({verifyRes.keyId})</div>
                    <p className="mt-1">Ready to apply version {verifyRes.version}: {verifyRes.notesSummary}</p>
                  </div>
                ) : (
                  <div className="font-semibold text-[var(--danger)]">Refused: {verifyRes.reason}</div>
                )}
              </div>
            )}
          </div>

          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <h3 className="type-h3 mb-3">Update history</h3>
            <div className="divide-y divide-[var(--line)]">
              {adminData.appliedUpdates.map(u => (
                <div key={u.id} className="py-2.5 flex flex-wrap justify-between gap-2 type-body-sm">
                  <div>
                    <span className="font-semibold">v{u.previousVersion} → v{u.version}</span>{" "}
                    <StatusPill kind={u.result === "applied" ? "ok" : u.result === "rolled_back" ? "warn" : "danger"} label={u.result} />
                    <p className="text-[var(--ink-2)] mt-0.5">{u.detail}</p>
                  </div>
                  <span className="type-mono text-[11px] text-[var(--ink-2)]">{formatIndianDate(u.appliedAt)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "telemetry" && adminData && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="type-h3">Telemetry Preview (exact JSON)</h2>
              <label className="inline-flex items-center gap-2 type-label">
                <input
                  type="checkbox"
                  checked={adminData.box.telemetryEnabled}
                  onChange={e => updateSettings({ telemetryEnabled: e.target.checked })}
                />
                Telemetry enabled
              </label>
            </div>
            <pre className="overflow-x-auto rounded-[6px] bg-[var(--bg)] p-3 type-mono text-[12px]">
              {JSON.stringify(adminData.telemetryPreview, null, 2)}
            </pre>
            <button
              type="button"
              onClick={async () => {
                const res = await apiFetch<{ status: string }>(`/box/${slug}/api/v1/admin/telemetry/send`, {
                  method: "POST",
                  body: JSON.stringify({ payload: adminData.telemetryPreview }),
                });
                toast.success(`Telemetry processed (${res.status}).`);
                qc.invalidateQueries({ queryKey: ["box-admin", slug] });
              }}
              className="h-10 rounded-[10px] bg-[var(--primary)] px-4 text-[14px] font-semibold text-[var(--on-primary)]"
            >
              Sign &amp; dispatch allowlisted heartbeat
            </button>
          </div>

          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
            <h2 className="type-h3">Scrubbed Diagnostic Bundle Preview</h2>
            <p className="type-body-sm text-[var(--ink-2)]">
              Review every byte before attaching to a support ticket. Zero document names, passages, or user names.
            </p>
            <pre className="overflow-x-auto rounded-[6px] bg-[var(--bg)] p-3 type-mono text-[12px]">
              {JSON.stringify(adminData.diagnosticsPreview, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {tab === "backups" && adminData && (
        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="type-h3">Encrypted Backups (AES-256-GCM)</h2>
              <p className="type-body-sm text-[var(--ink-2)]">Taken automatically before every update or on demand.</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await apiFetch(`/box/${slug}/api/v1/admin/backups`, { method: "POST" });
                toast.success("Encrypted AES-256-GCM backup created & verified.");
                qc.invalidateQueries({ queryKey: ["box-admin", slug] });
              }}
              className="h-10 rounded-[10px] bg-[var(--primary)] px-4 text-[14px] font-semibold text-[var(--on-primary)]"
            >
              Create encrypted backup
            </button>
          </div>
          <div className="divide-y divide-[var(--line)]">
            {adminData.backups.map(b => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 type-body-sm">
                <div>
                  <div className="type-mono font-semibold">{b.filename}</div>
                  <div className="type-mono text-[11px] text-[var(--ink-2)]">SHA-256: {b.sha256.slice(0, 12)}…</div>
                </div>
                <StatusPill kind="ok" label={b.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
