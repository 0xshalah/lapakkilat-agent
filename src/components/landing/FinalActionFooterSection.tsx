import Link from "next/link";

import type { LandingContentData } from "@/domain/types";

interface FinalActionFooterSectionProps {
  closing: LandingContentData["closingFooter"];
  brandName?: string;
  brandBadge?: string;
}

function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path fill="#F5F4EE" d="M 0 0 H 21 V 70 H 35 L 18 100 H 0 Z" />
      <path
        fill="#F5F4EE"
        d="M 37 0 H 73 L 100 27 V 100 H 21 L 52.5 68.5 L 60.5 79 H 80 L 57.5 48 L 77.5 21 H 58 L 37 48.5 Z"
      />
      <path fill="#CCFF00" d="M 49.5 48 H 57 L 46.5 62 H 39 Z" />
    </svg>
  );
}

export function FinalActionFooterSection({
  closing,
  brandName = "LapakKilat",
  brandBadge = "AGENT",
}: FinalActionFooterSectionProps) {
  return (
    <div className="bg-[#0C0E10]">
      {/* Section 06: Monumental Final Action Band */}
      <section
        id="penutup"
        aria-labelledby="penutup-heading"
        className="lk-grid-bg scroll-mt-20 border-b border-b-[#24282E] border-t-[3px] border-t-[#CCFF00] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
            <span className="inline-block h-2 w-2 shrink-0 bg-[#CCFF00]" aria-hidden="true" />
            {closing.eyebrow}
          </p>

          <h2
            id="penutup-heading"
            className="mt-4 font-display text-[40px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#F5F4EE] sm:text-[56px]"
          >
            {closing.headlineLine1}
            <span className="mt-1 block text-[#CCFF00]">{closing.headlineLine2Accent}</span>
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
            {closing.ctas.map((cta) => {
              const isPrimary = cta.variant === "primary";
              const variantClass = isPrimary
                ? "min-h-[84px] bg-[#CCFF00] px-6 font-display text-[18px] font-extrabold tracking-[-0.01em] text-[#0C0E10] hover:bg-[#D9FF3D]"
                : cta.variant === "secondary"
                  ? "min-h-[76px] border border-[#F5F4EE] bg-transparent px-5 font-sans text-[14px] font-semibold text-[#F5F4EE] hover:bg-[#181C21]"
                  : "min-h-[76px] border border-[#363C44] bg-[#121519] px-5 font-mono text-[12px] text-[#A3AAB2] hover:border-[#F5F4EE] hover:text-[#F5F4EE]";

              return (
                <Link
                  key={cta.href}
                  href={cta.href}
                  className={`lk-focus-ring flex items-center justify-between gap-4 transition-colors ${variantClass}`}
                >
                  <span>{cta.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architectural 4-Column Footer */}
      <footer className="bg-[#0C0E10]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-[#24282E] border-b border-[#24282E] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="p-5 sm:p-6">
            <h3 className="font-mono text-[10px] font-normal tracking-[0.12em] text-[#767E87]">
              01 // PROYEK
            </h3>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <BrandMark size={26} />
              <span className="font-display text-[17px] font-bold tracking-[-0.03em] text-[#F5F4EE]">
                {brandName}
              </span>
              <span className="border border-[#CCFF00] px-1.5 py-[2px] font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
                {brandBadge}
              </span>
            </div>
            <p className="mt-3 font-sans text-[12.5px] leading-[1.5] text-[#A3AAB2]">
              {closing.tagline}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <h3 className="font-mono text-[10px] font-normal tracking-[0.12em] text-[#767E87]">
              02 // RUTE APLIKASI
            </h3>
            <ul className="mt-1 font-mono text-[12px]">
              {closing.routes.slice(0, 4).map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className="lk-focus-ring inline-flex min-h-[40px] items-center text-[#F5F4EE] transition-colors hover:text-[#CCFF00]"
                  >
                    - {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 sm:p-6">
            <h3 className="font-mono text-[10px] font-normal tracking-[0.12em] text-[#767E87]">
              03 // ARSITEKTUR &amp; KEAMANAN
            </h3>
            <ul className="mt-3 space-y-1.5 font-sans text-[12.5px] leading-[1.5] text-[#F5F4EE]/90">
              {closing.architectureHighlights.slice(0, 4).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="p-5 sm:p-6">
            <h3 className="font-mono text-[10px] font-normal tracking-[0.12em] text-[#767E87]">
              04 // BATASAN JUJUR MVP
            </h3>
            <ul className="mt-3 space-y-1.5 font-sans text-[12.5px] leading-[1.5] text-[#A3AAB2]">
              {closing.honestMvpLimits.slice(0, 4).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[10.5px] text-[#767E87] sm:px-8">
          <span>{closing.bottomLeft}</span>
          <span>{closing.bottomRight}</span>
        </div>
      </footer>
    </div>
  );
}
