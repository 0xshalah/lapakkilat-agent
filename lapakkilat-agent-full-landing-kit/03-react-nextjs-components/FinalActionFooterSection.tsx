"use client";

import Link from "next/link";
import type { LandingContentData } from "./landing.types";
import { LapakKilatMarkSvg } from "./LapakKilatNavbar";

interface FinalActionFooterSectionProps {
  brandName: string;
  brandBadge: string;
  closing: LandingContentData["closingFooter"];
}

export function FinalActionFooterSection({
  brandName,
  brandBadge,
  closing,
}: FinalActionFooterSectionProps) {
  return (
    <div className="bg-[#0C0E10]">
      {/* Section 06: Monumental Final Action Band */}
      <section
        aria-labelledby="closing-cta-heading"
        className="lk-grid-bg border-t-[3px] border-t-[#CCFF00] border-b border-b-[#24282E] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
            <span className="inline-block h-2 w-2 bg-[#CCFF00]" aria-hidden="true" />
            {closing.eyebrow}
          </p>

          <h2
            id="closing-cta-heading"
            className="mt-4 font-display text-[40px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#F5F4EE] sm:text-[56px]"
          >
            {closing.headlineLine1}
            <span className="mt-1 block text-[#CCFF00]">{closing.headlineLine2Accent}</span>
          </h2>

          <p className="mt-5 max-w-[58ch] font-sans text-[16px] leading-[1.6] text-[#A3AAB2]">
            {closing.subheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {closing.ctas.map((cta) => {
              const cls =
                cta.variant === "primary"
                  ? "bg-[#CCFF00] text-[#0C0E10] font-sans font-bold hover:bg-[#D9FF3D]"
                  : cta.variant === "secondary"
                    ? "border border-[#F5F4EE] bg-transparent text-[#F5F4EE] font-sans font-semibold hover:bg-[#181C21]"
                    : "border border-[#363C44] bg-[#121519] text-[#A3AAB2] font-mono text-[12px] hover:border-[#F5F4EE] hover:text-[#F5F4EE]";
              return (
                <Link
                  key={cta.href}
                  href={cta.href}
                  className={`lk-focus-ring inline-flex min-h-[48px] items-center px-5 text-[14px] transition-colors rounded-[2px] ${cls}`}
                >
                  {cta.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architectural 4-Column Footer */}
      <footer className="bg-[#0C0E10]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-[#24282E] border-b border-[#24282E] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="p-6 sm:p-8">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#8B929A]">01 // PROYEK</p>
            <div className="mt-4 inline-flex items-center gap-2.5">
              <LapakKilatMarkSvg size={26} />
              <span className="font-display text-[17px] font-bold tracking-[-0.03em] text-[#F5F4EE]">
                {brandName}
              </span>
              <span className="border border-[#CCFF00] px-1.5 py-[2px] font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
                {brandBadge}
              </span>
            </div>
            <p className="mt-3 font-sans text-[13px] leading-[1.6] text-[#A3AAB2]">
              {closing.tagline}
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#8B929A]">
              02 // RUTE APLIKASI
            </p>
            <ul className="mt-4 space-y-2 font-mono text-[12px]">
              {closing.routes.map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    className="lk-focus-ring text-[#F5F4EE] transition-colors hover:text-[#CCFF00]"
                  >
                    - {r.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 sm:p-8">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#8B929A]">
              03 // ARSITEKTUR &amp; KEAMANAN
            </p>
            <ul className="mt-4 space-y-2 font-sans text-[13px] text-[#F5F4EE]/90">
              {closing.architectureHighlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="p-6 sm:p-8">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#8B929A]">
              04 // BATASAN JUJUR MVP
            </p>
            <ul className="mt-4 space-y-2 font-sans text-[13px] text-[#A3AAB2]">
              {closing.honestMvpLimits.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[11px] text-[#8B929A] sm:px-8">
          <span>{closing.bottomLeft}</span>
          <span>{closing.bottomRight}</span>
        </div>
      </footer>
    </div>
  );
}
