/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { CREDIT } from "@shared/credits";
import { ExternalLink, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { NestLogo } from "./NestLogo";

export function Credit({
  compact = false,
  offlineBox = false,
  className = "",
}: {
  compact?: boolean;
  offlineBox?: boolean;
  className?: string;
}) {
  if (offlineBox) {
    return (
      <div className={`type-body-sm text-[var(--ink-2)] ${className}`}>
        <span>{CREDIT.shortLine}</span>
        <span className="mx-1.5">·</span>
        <span>
          {CREDIT.contact.label}: {CREDIT.contact.whatsapp}
        </span>
      </div>
    );
  }

  if (compact) {
    return (
      <div className={`type-body-sm text-[var(--ink-2)] leading-snug ${className}`}>
        <span>Design &amp; developed by </span>
        <a
          href={CREDIT.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--primary)] underline underline-offset-2 hover:opacity-85"
        >
          {CREDIT.name}
        </a>
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 type-body-sm text-[var(--ink-2)] ${className}`}>
      <span>
        Design &amp; developed by{" "}
        <a
          href={CREDIT.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[var(--primary)] underline underline-offset-2 hover:opacity-85"
        >
          {CREDIT.name} — {CREDIT.url}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </span>
      <span aria-hidden="true" className="text-[var(--line)]">|</span>
      <a
        href={CREDIT.contact.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with mydesignnexus on WhatsApp"
        className="inline-flex items-center gap-1.5 font-medium text-[var(--ink)] hover:text-[var(--primary)]"
      >
        <MessageCircle className="h-4 w-4 text-[var(--ok)]" aria-hidden="true" />
        {CREDIT.contact.label}: {CREDIT.contact.whatsapp}
      </a>
    </div>
  );
}

export function WhatsAppButton({
  floating = false,
  label = "Chat on WhatsApp",
  className = "",
}: {
  floating?: boolean;
  label?: string;
  className?: string;
}) {
  if (floating) {
    return (
      <a
        href={CREDIT.contact.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with mydesignnexus on WhatsApp"
        title={`${CREDIT.contact.label}: ${CREDIT.contact.whatsapp}`}
        className={`fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--ok)] text-white shadow-nest-2 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${className}`}
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>
    );
  }

  return (
    <a
      href={CREDIT.contact.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with mydesignnexus on WhatsApp"
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-[var(--ok)] px-4 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 ${className}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

export function ContactUsSection() {
  return (
    <section
      id="contact"
      className="border-t border-[var(--line)] bg-[var(--surface)] py-14"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[16px] border border-[var(--line)] bg-[var(--bg)] p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-2">
            <span className="type-label text-[var(--cite)]">Direct engineering contact</span>
            <h2 id="contact-heading" className="type-h1 text-[var(--ink)]">
              Questions about deploying Gudu inside your building?
            </h2>
            <p className="type-body text-[var(--ink-2)]">
              Speak directly with the engineering team at {CREDIT.name}. Hardware sizing, Kannada OCR benchmarks, air-gapped USB updates, and pilot box trials.
            </p>
            <p className="type-mono pt-1 text-[var(--ink)]">
              {CREDIT.contact.label}: {CREDIT.contact.whatsapp}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <WhatsAppButton label={`WhatsApp ${CREDIT.contact.whatsapp}`} />
            <a
              href={CREDIT.contact.tel}
              className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-4 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-2)]"
            >
              <Phone className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
              Call {CREDIT.contact.whatsapp}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <NestLogo size={32} showKannada />
            <p className="type-body-sm max-w-md text-[var(--ink-2)]">
              Private AI boxes for regulated institutions. Your documents stay inside your walls; the fleet console sees only allowlisted health numbers and versions.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 type-body-sm text-[var(--ink-2)]">
            <Link to="/what-we-see" className="hover:text-[var(--primary)]">What we see</Link>
            <Link to="/models" className="hover:text-[var(--primary)]">Models</Link>
            <Link to="/security" className="hover:text-[var(--primary)]">Security</Link>
            <Link to="/guides" className="hover:text-[var(--primary)]">Feature guides</Link>
            <Link to="/login" className="hover:text-[var(--primary)]">Fleet console</Link>
            <Link to="/box/hdccb-hq/login" className="hover:text-[var(--primary)]">Demo bank box</Link>
            <Link to="/privacy" className="hover:text-[var(--primary)]">Privacy</Link>
            <Link to="/terms" className="hover:text-[var(--primary)]">Terms</Link>
          </nav>
        </div>
        <div className="border-t border-[var(--line)] pt-5">
          <Credit />
        </div>
      </div>
    </footer>
  );
}
