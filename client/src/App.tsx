/**
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * Root application router mounting Public site, Fleet Console, and Private AI Boxes.
 */
import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { NestLogo } from "./components/gudu/NestLogo";
import { PublicFooter } from "./components/gudu/Credit";

import LandingPage from "./pages/LandingPage";
import {
  WhatWeSeePage,
  ModelsPage,
  SecurityPage,
  GuidesPage,
  LegalPage,
} from "./pages/PublicTrustPages";
import {
  ConsoleLoginPage,
  ForgotPasswordPage,
  ResetPasswordPage,
} from "./pages/ConsoleAuthPages";

const ConsoleApp = lazy(() => import("./pages/ConsoleApp"));
const BoxApp = lazy(() => import("./pages/BoxApp"));
const DesignSystemPage = lazy(() => import("./pages/DesignSystemPage"));

function PageLoader() {
  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col items-center justify-center gap-4 text-[var(--ink-2)]">
      <NestLogo size={40} />
      <p className="text-sm font-mono">Loading Gudu…</p>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-lg mx-auto">
        <div className="mb-6">
          <NestLogo size={48} />
        </div>
        <p className="text-xs font-mono uppercase tracking-[0.12em] text-[var(--accent)] mb-2">
          404 · Page Not Found
        </p>
        <h1 className="font-serif text-3xl font-semibold mb-3">This corridor is empty.</h1>
        <p className="text-sm text-[var(--ink-2)] mb-6">
          The page you requested does not exist on this Gudu instance. Return to the landing page,
          Fleet Console, or one of the live virtual boxes.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 rounded-[6px] bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-medium hover:bg-[var(--accent-hover)]"
          >
            Back to Home
          </Link>
          <Link
            to="/console/login"
            className="inline-flex items-center px-4 py-2 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] text-sm font-medium hover:bg-[var(--bg-subtle)]"
          >
            Fleet Console
          </Link>
          <Link
            to="/box/hdccb-hq"
            className="inline-flex items-center px-4 py-2 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] text-sm font-medium hover:bg-[var(--bg-subtle)]"
          >
            Explore Demo Box
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <Toaster position="bottom-right" />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Marketing & Trust Site */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/what-we-see" element={<WhatWeSeePage />} />
              <Route path="/models" element={<ModelsPage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/guides" element={<GuidesPage />} />
              <Route path="/privacy" element={<LegalPage kind="privacy" />} />
              <Route path="/terms" element={<LegalPage kind="terms" />} />

              {/* Fleet Console Auth & Living Design System */}
              <Route path="/login" element={<ConsoleLoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              <Route path="/invite/:token" element={<ResetPasswordPage />} />
              <Route path="/console/login" element={<ConsoleLoginPage />} />
              <Route path="/console/signin" element={<Navigate to="/console/login" replace />} />
              <Route path="/console/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/console/reset-password" element={<ResetPasswordPage />} />
              <Route path="/console/design-system" element={<DesignSystemPage />} />

              {/* Fleet Console Authenticated App */}
              <Route path="/console/*" element={<ConsoleApp />} />

              {/* Virtual & Local On-Premises Boxes */}
              <Route path="/box" element={<Navigate to="/box/hdccb-hq" replace />} />
              <Route path="/box/:slug/*" element={<BoxApp />} />

              {/* Fallback */}
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
