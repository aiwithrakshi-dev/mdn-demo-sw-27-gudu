/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { useTheme } from "@/contexts/ThemeContext";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Info,
  Moon,
  ShieldCheck,
  Sun,
  WifiOff,
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";

export type StatusKind = "ok" | "warn" | "danger" | "offline" | "info";

export function StatusPill({
  kind,
  label,
}: {
  kind: StatusKind;
  label: string;
}) {
  const styles: Record<StatusKind, { bg: string; fg: string; icon: ReactNode }> = {
    ok: {
      bg: "var(--ok-tint)",
      fg: "var(--ok)",
      icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    warn: {
      bg: "var(--warn-tint)",
      fg: "var(--warn)",
      icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    danger: {
      bg: "var(--danger-tint)",
      fg: "var(--danger)",
      icon: <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    offline: {
      bg: "var(--offline-tint)",
      fg: "var(--offline)",
      icon: <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    info: {
      bg: "var(--surface-2)",
      fg: "var(--primary)",
      icon: <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
  };
  const s = styles[kind];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[6px] px-2 py-0.5 type-label"
      style={{ backgroundColor: s.bg, color: s.fg }}
    >
      {s.icon}
      <span>{label}</span>
    </span>
  );
}

export function ModeChip({
  mode,
  airGapped = false,
}: {
  mode: "local" | "standin" | "extractive";
  airGapped?: boolean;
}) {
  if (mode === "local") {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--line)] px-2.5 py-1 type-label"
        style={{ backgroundColor: "var(--ok-tint)", color: "var(--ok)" }}
      >
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          {airGapped
            ? "Local model · air-gapped · nothing leaves this building"
            : "Local model · nothing leaves this building"}
        </span>
      </span>
    );
  }
  if (mode === "extractive") {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--line)] px-2.5 py-1 type-label"
        style={{ backgroundColor: "var(--cite-soft)", color: "var(--cite)" }}
      >
        <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Extractive mode · cited passages only</span>
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--line)] px-2.5 py-1 type-label"
      style={{ backgroundColor: "var(--warn-tint)", color: "var(--warn)" }}
    >
      <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Demo stand-in model · fictional documents only</span>
    </span>
  );
}

export function CitationChip({
  index,
  title,
  version,
  page,
  active = false,
  onClick,
}: {
  index: number;
  title: string;
  version: number;
  page: number;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-1 text-left type-label transition-colors"
      style={{
        borderColor: active ? "var(--cite)" : "var(--line)",
        backgroundColor: active ? "var(--cite-tint)" : "var(--cite-soft)",
        color: "var(--cite)",
      }}
    >
      <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[var(--cite)] text-[11px] font-bold text-white">
        {index}
      </span>
      <span className="max-w-[220px] truncate">
        {title} v{version} · p. {page}
      </span>
    </button>
  );
}

export function HealthBar({ days = 30, degradedIndices = [] }: { days?: number; degradedIndices?: number[] }) {
  const degradedSet = new Set(degradedIndices);
  return (
    <div className="flex items-center gap-1" role="img" aria-label={`${days}-day health history`}>
      {Array.from({ length: days }).map((_, idx) => (
        <span
          key={idx}
          className="h-5 flex-1 rounded-[2px]"
          style={{
            backgroundColor: degradedSet.has(idx) ? "var(--warn)" : "var(--ok)",
            opacity: degradedSet.has(idx) ? 0.95 : 0.85,
          }}
        />
      ))}
    </div>
  );
}

export function BrowserFrame({
  url,
  children,
  className = "",
}: {
  url: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--surface)] shadow-nest-2 ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--line)]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--line)]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--line)]" />
        <span className="ml-3 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] px-3 py-0.5 type-mono text-[12px] text-[var(--ink-2)]">
          {url}
        </span>
      </div>
      <div className="bg-[var(--bg)]">{children}</div>
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-2)]"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-3 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="type-h1 text-[var(--ink)]">{title}</h1>
        {subtitle && <p className="type-body-sm mt-1 text-[var(--ink-2)]">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-[var(--line)] bg-[var(--surface)] px-6 py-12 text-center">
      <div className="mb-3 h-1.5 w-20 rounded-full bg-[var(--cite-tint)]" />
      <h3 className="type-h3 text-[var(--ink)]">{title}</h3>
      <p className="type-body-sm mt-1 max-w-md text-[var(--ink-2)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
