/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "./GuduPrimitives";
import { NestLogo } from "./NestLogo";

const NAV_LINKS = [
  { to: "/what-we-see", label: "What we see" },
  { to: "/models", label: "Models" },
  { to: "/security", label: "Security" },
  { to: "/guides", label: "Guides" },
];

export function PublicNav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6">
        <Link to="/" className="focus-visible:outline-2 rounded-[6px]">
          <NestLogo size={32} showKannada />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`type-body-sm font-medium transition-colors ${
                pathname === item.to ? "text-[var(--primary)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle />
          <Link
            to="/login"
            className="inline-flex h-10 items-center rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-4 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-2)]"
          >
            Fleet console
          </Link>
          <Link
            to="/box/hdccb-hq/login"
            className="inline-flex h-10 items-center rounded-[10px] bg-[var(--primary)] px-4 text-[14px] font-semibold text-[var(--on-primary)] hover:opacity-92"
          >
            Try demo box
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setOpen(v => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map(item => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="py-1.5 type-body font-medium text-[var(--ink)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-[var(--line)] pt-3">
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-[10px] border border-[var(--line)] bg-[var(--bg)] font-semibold text-[var(--ink)]"
              >
                Fleet console
              </Link>
              <Link
                to="/box/hdccb-hq/login"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[var(--primary)] font-semibold text-[var(--on-primary)]"
              >
                Try demo box
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
