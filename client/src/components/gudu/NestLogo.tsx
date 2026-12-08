/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { APP_NAME, APP_NAME_KANNADA } from "@shared/credits";

export function NestLogo({
  size = 32,
  showWordmark = true,
  showKannada = false,
  inverted = false,
}: {
  size?: number;
  showWordmark?: boolean;
  showKannada?: boolean;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={inverted ? "#FFFFFF" : "var(--primary)"}
        />
        {/* Woven circular nest strands */}
        <circle
          cx="20"
          cy="20"
          r="12.5"
          stroke={inverted ? "#2B4C9B" : "var(--on-primary)"}
          strokeWidth="1.6"
          strokeDasharray="6 3"
          opacity="0.9"
        />
        <circle
          cx="20"
          cy="20"
          r="9.2"
          stroke={inverted ? "#8A5A1F" : "#D9A866"}
          strokeWidth="1.6"
          strokeDasharray="8 3"
        />
        {/* One small square inside: your data, safely held inside the nest */}
        <rect
          x="16"
          y="16"
          width="8"
          height="8"
          rx="1.5"
          fill={inverted ? "#2B4C9B" : "var(--on-primary)"}
        />
      </svg>
      {showWordmark && (
        <span className="inline-flex items-baseline gap-1.5">
          <span
            className="font-bold tracking-tight"
            style={{
              fontSize: Math.max(17, Math.round(size * 0.62)),
              color: inverted ? "#FFFFFF" : "var(--ink)",
            }}
          >
            {APP_NAME}
          </span>
          {showKannada && (
            <span
              className="type-body-sm"
              style={{ color: inverted ? "#A6A7A3" : "var(--ink-2)" }}
            >
              {APP_NAME_KANNADA}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export function WeaveDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`w-full overflow-hidden py-1 ${className}`}
      aria-hidden="true"
    >
      <svg
        width="100%"
        height="8"
        viewBox="0 0 1200 8"
        preserveAspectRatio="none"
        fill="none"
      >
        <line x1="0" y1="1.5" x2="1200" y2="1.5" stroke="var(--line)" strokeWidth="1" strokeDasharray="16 6" />
        <line x1="0" y1="4" x2="1200" y2="4" stroke="var(--cite)" strokeWidth="1" strokeOpacity="0.4" strokeDasharray="10 10" />
        <line x1="0" y1="6.5" x2="1200" y2="6.5" stroke="var(--line)" strokeWidth="1" strokeDasharray="16 6" strokeDashoffset="8" />
      </svg>
    </div>
  );
}
