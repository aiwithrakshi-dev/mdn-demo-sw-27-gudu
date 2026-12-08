/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Credit } from "@/components/gudu/Credit";
import { ThemeToggle } from "@/components/gudu/GuduPrimitives";
import { NestLogo } from "@/components/gudu/NestLogo";
import { apiFetch, ApiError } from "@/lib/api";
import { Lock } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const WalledCourtyard3D = lazy(() =>
  import("@/components/gudu/WalledCourtyard3D").then(m => ({ default: m.WalledCourtyard3D }))
);

const CONSOLE_DEMO_ACCOUNTS = [
  { email: "ops@gudu.demo", label: "Gudu Admin (All fleet)" },
  { email: "support@gudu.demo", label: "Gudu Support" },
  { email: "it@hdccb.demo", label: "Hassan Bank IT Admin" },
];

export function ConsoleLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("ops@gudu.demo");
  const [password, setPassword] = useState("Demo@12345");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent, overrideEmail?: string) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: overrideEmail ?? email, password }),
      });
      navigate("/console");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line)] bg-[var(--surface)]">
        <Link to="/">
          <NestLogo size={30} showKannada />
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/box/hdccb-hq/login" className="type-body-sm text-[var(--primary)] hover:underline">
            Switch to Demo Box login →
          </Link>
          <ThemeToggle />
        </div>
      </div>

      <div className="mx-auto grid flex-1 w-full max-w-[1120px] items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12">
        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-nest-1 lg:col-span-6">
          <div className="mb-6">
            <span className="type-label text-[var(--cite)]">Zero-content fleet management</span>
            <h1 className="type-h1 mt-1 text-[var(--ink)]">Sign in to Gudu Fleet Console</h1>
            <p className="type-body-sm mt-1 text-[var(--ink-2)]">
              Manage licences, allowlisted device health, and Ed25519 signed updates.
            </p>
          </div>

          {/* Demo account chips */}
          <div className="mb-5 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] p-3.5">
            <p className="type-label mb-2 text-[var(--ink-2)]">Try a demo account (password: Demo@12345)</p>
            <div className="flex flex-wrap gap-2">
              {CONSOLE_DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={e => {
                    setEmail(acc.email);
                    setPassword("Demo@12345");
                    handleSubmit(e, acc.email);
                  }}
                  className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 type-label text-[var(--primary)] hover:border-[var(--primary)]"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="console-email" className="type-label block mb-1.5 text-[var(--ink)]">
                Email address
              </label>
              <input
                id="console-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3 type-body text-[var(--ink)]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="console-password" className="type-label text-[var(--ink)]">
                  Password
                </label>
                <Link to="/forgot-password" className="type-body-sm text-[var(--primary)] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                id="console-password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3 type-body text-[var(--ink)]"
              />
            </div>

            {error && (
              <div role="alert" className="rounded-[6px] border border-[var(--danger)] bg-[var(--danger-tint)] px-3 py-2 type-body-sm text-[var(--danger)]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] px-4 text-[15px] font-semibold text-[var(--on-primary)] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              {loading ? "Signing in…" : "Sign in to Fleet Console"}
            </button>
          </form>
        </div>

        <div className="hidden lg:block lg:col-span-6">
          <Suspense fallback={<div className="h-[380px] rounded-[16px] bg-[var(--surface-2)]" />}>
            <WalledCourtyard3D interactiveTilt className="h-[380px] w-full" />
          </Suspense>
          <p className="type-body-sm mt-3 text-center text-[var(--ink-2)]">
            Every box keeps documents inside its own walls. The console never sees a file, question, or answer.
          </p>
        </div>
      </div>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)] px-6 py-4">
        <div className="mx-auto max-w-[1120px]">
          <Credit />
        </div>
      </footer>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("ops@gudu.demo");
  const [result, setResult] = useState<{ demoLink: string; notice: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch<{ demoLink: string; notice: string }>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    setResult(res);
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-nest-1">
        <NestLogo size={28} />
        <h1 className="type-h1 mt-4 text-[var(--ink)]">Reset your password</h1>
        <p className="type-body-sm mt-1 text-[var(--ink-2)]">
          A single-use reset link valid for 30 minutes will be issued.
        </p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3"
          />
          <button type="submit" className="h-10 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-[var(--on-primary)]">
            Send reset link
          </button>
        </form>
        {result && (
          <div className="mt-4 rounded-[10px] border border-[var(--cite)] bg-[var(--cite-soft)] p-3.5 type-body-sm">
            <p className="font-semibold text-[var(--cite)]">{result.notice}</p>
            <Link to={result.demoLink} className="mt-1 block text-[var(--primary)] underline">
              Open reset link: {result.demoLink}
            </Link>
          </div>
        )}
        <div className="mt-5 pt-4 border-t border-[var(--line)]">
          <Credit compact />
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch("/api/v1/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      setDone(true);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Reset failed.");
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-nest-1">
        <NestLogo size={28} />
        <h1 className="type-h1 mt-4 text-[var(--ink)]">Choose a new password</h1>
        <p className="type-body-sm mt-1 text-[var(--ink-2)]">At least 10 characters with a letter and a number.</p>
        {done ? (
          <p className="mt-4 text-[var(--ok)] font-semibold">Password updated. Redirecting to sign in…</p>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="New password"
              className="h-10 w-full rounded-[6px] border border-[var(--line)] bg-[var(--bg)] px-3"
            />
            {error && <p className="type-body-sm text-[var(--danger)]">{error}</p>}
            <button type="submit" className="h-10 w-full rounded-[10px] bg-[var(--primary)] font-semibold text-[var(--on-primary)]">
              Update password
            </button>
          </form>
        )}
        <div className="mt-5 pt-4 border-t border-[var(--line)]">
          <Credit compact />
        </div>
      </div>
    </div>
  );
}
