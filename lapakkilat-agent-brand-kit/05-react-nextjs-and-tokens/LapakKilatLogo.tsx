"use client";

import React from "react";
import Link from "next/link";

export type LapakKilatLogoVariant = "dark" | "light" | "mono-white" | "mono-black";
export type LapakKilatLogoLayout = "horizontal" | "stacked" | "mark";

export interface LapakKilatLogoProps {
  /** Theme polarity: dark (#F5F4EE + #CCFF00) or light (#0C0E10 + #0B8F4E WCAG AA) */
  variant?: LapakKilatLogoVariant;
  /** Composition: horizontal for navbar, stacked for hero/footer, mark for compact icon */
  layout?: LapakKilatLogoLayout;
  /** Icon size in pixels */
  size?: number;
  /** Optional link href; pass null to render as non-interactive div */
  href?: string | null;
  className?: string;
}

const PALETTE: Record<LapakKilatLogoVariant, { ink: string; accent: string }> = {
  dark: { ink: "#F5F4EE", accent: "#CCFF00" },
  light: { ink: "#0C0E10", accent: "#0B8F4E" },
  "mono-white": { ink: "#F5F4EE", accent: "#F5F4EE" },
  "mono-black": { ink: "#0C0E10", accent: "#0C0E10" },
};

/**
 * LapakKilat-Agent Brand Logo (Exact 1:1 Geometric LK Price-Tag Lightning Monogram)
 * - Strictly sharp neo-industrial Swiss geometry (zero capsule pills, zero gradients)
 * - Accessible: icon uses aria-hidden when paired with wordmark so screen readers read brand once
 */
export function LapakKilatLogo({
  variant = "dark",
  layout = "horizontal",
  size = 30,
  href = "/",
  className = "",
}: LapakKilatLogoProps) {
  const { ink, accent } = PALETTE[variant];
  const isStacked = layout === "stacked";
  const showWordmark = layout !== "mark";

  const content = (
    <span
      className={`inline-flex select-none items-center ${
        isStacked ? "flex-col gap-3.5 text-center" : "flex-row gap-2.5"
      } ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden={showWordmark ? "true" : undefined}
        role={showWordmark ? undefined : "img"}
        aria-label={showWordmark ? undefined : "LapakKilat Agent"}
        className="shrink-0 transition-transform duration-150 group-hover:-translate-y-[1px] motion-reduce:transition-none"
      >
        <path fill={ink} d="M 0 0 H 21 V 70 H 35 L 18 100 H 0 Z" />
        <path fill={ink} d="M 37 0 H 73 L 100 27 V 100 H 21 L 52.5 68.5 L 60.5 79 H 80 L 57.5 48 L 77.5 21 H 58 L 37 48.5 Z" />
        <path fill={accent} d="M 49.5 48 H 57 L 46.5 62 H 39 Z" />
      </svg>

      {showWordmark && (
        <span className="inline-flex items-center gap-2 leading-none">
          <span
            className="font-display font-bold tracking-[-0.03em]"
            style={{
              color: ink,
              fontSize: `${Math.max(16, Math.round(size * 0.62))}px`,
            }}
          >
            LapakKilat
          </span>
          <span
            className="border px-1.5 py-[3px] font-mono font-semibold uppercase tracking-[0.12em]"
            style={{
              color: accent,
              borderColor: accent,
              borderRadius: "1px",
              fontSize: `${Math.max(9.5, Math.round(size * 0.33))}px`,
            }}
          >
            AGENT
          </span>
        </span>
      )}
    </span>
  );

  if (!href) {
    return <div className="inline-flex items-center">{content}</div>;
  }

  return (
    <Link
      href={href}
      aria-label="LapakKilat Agent - Beranda"
      className="group inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#CCFF00]"
    >
      {content}
    </Link>
  );
}

export default LapakKilatLogo;
