"use client";

import type { LandingContentData } from "./landing.types";

interface SystemArchitectureSectionProps {
  architecture: LandingContentData["architecture"];
}

export function SystemArchitectureSection({ architecture }: SystemArchitectureSectionProps) {
  return (
    <section
      id={architecture.id}
      aria-labelledby="arsitektur-heading"
      className="border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="border-b border-[#24282E] pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3AAB2]">
            <span className="inline-block h-2 w-2 bg-[#CCFF00]" aria-hidden="true" />
            {architecture.eyebrow}
          </p>
          <h2
            id="arsitektur-heading"
            className="mt-3 font-display text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F5F4EE] sm:text-[42px]"
          >
            {architecture.headlinePrefix}
            <span className="text-[#CCFF00]">{architecture.headlineAccent}</span>
          </h2>
          <p className="mt-3 max-w-[68ch] font-sans text-[15px] text-[#A3AAB2]">
            {architecture.subheadline}
          </p>
        </div>

        {/* 01 // System Topology Diagram */}
        <div className="mt-8 border border-[#24282E] bg-[#121519] p-4 sm:p-5">
          <p className="mb-3 font-mono text-[12px] font-bold tracking-[0.08em] text-[#F5F4EE]">
            01 // SYSTEM TOPOLOGY &amp; DATA FLOW
          </p>
          <div className="w-full overflow-x-auto">
            <img
              src={architecture.topologySvgSrc}
              alt="Diagram topologi arsitektur sistem LapakKilat-Agent meliputi Next.js 15, Vision Worker Gemini 2.5 Flash dan rembg, Negotiation Engine SSE, serta isolasi floor_price di SQLite WAL"
              className="h-auto min-w-[780px] w-full"
            />
          </div>
        </div>

        {/* 02 & 03 Split Panels */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Tool Boundary Matrix */}
          <div className="border border-[#24282E] bg-[#121519] p-5">
            <h3 className="font-mono text-[12px] font-bold tracking-[0.08em] text-[#F5F4EE]">
              02 // AGENT TOOL BOUNDARY MATRIX (ZOD VERIFIED)
            </h3>

            <div className="mt-4 border border-[#24282E] bg-[#0C0E10] p-4">
              <p className="font-mono text-[11px] font-bold text-[#F5F4EE]">
                SAFE TOOLS (OTOMATIS)
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {architecture.safeTools.map((tool) => (
                  <code
                    key={tool}
                    className="border border-[#363C44] bg-[#121519] px-2.5 py-1 font-mono text-[11px] text-[#A3AAB2]"
                  >
                    {tool}
                  </code>
                ))}
              </div>
            </div>

            <div className="mt-4 border border-[#CCFF00] border-l-[3px] bg-[#0C0E10] p-4">
              <p className="font-mono text-[11px] font-bold text-[#CCFF00]">
                SENSITIVE TOOLS (WAJIB HITL 1-KLIK)
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {architecture.sensitiveTools.map((tool) => (
                  <code
                    key={tool}
                    className="border border-[#CCFF00]/70 bg-[#121519] px-2.5 py-1 font-mono text-[11px] text-[#F5F4EE]"
                  >
                    {tool}
                  </code>
                ))}
              </div>
              <p className="mt-3 font-mono text-[10px] text-[#8B929A]">
                [ REQUIRES SELLER CONFIRMATION + ATOMIC DB LOCK ]
              </p>
            </div>
          </div>

          {/* Concurrency, Security & SLA */}
          <div className="border border-[#24282E] bg-[#121519] p-5">
            <h3 className="font-mono text-[12px] font-bold tracking-[0.08em] text-[#F5F4EE]">
              03 // CONCURRENCY, SECURITY &amp; PERFORMANCE SLA
            </h3>
            <dl className="mt-4 divide-y divide-[#24282E] border border-[#24282E] bg-[#0C0E10]">
              {architecture.slaRows.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 font-mono text-[11px]"
                >
                  <dt className="font-bold text-[#F5F4EE]">{row.label}</dt>
                  <dd className="text-right text-[#CCFF00]">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
