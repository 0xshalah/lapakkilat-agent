import type { LandingContentData } from "@/domain/types";

import { SectionHeading } from "./SectionHeading";

interface SystemArchitectureSectionProps {
  architecture: LandingContentData["architecture"];
}

export function SystemArchitectureSection({ architecture }: SystemArchitectureSectionProps) {
  const headingId = `${architecture.id}-heading`;

  return (
    <section
      id={architecture.id}
      aria-labelledby={headingId}
      className="scroll-mt-20 border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <SectionHeading
          headingId={headingId}
          eyebrow={architecture.eyebrow}
          headlinePrefix={architecture.headlinePrefix}
          headlineAccent={architecture.headlineAccent}
          subheadline={architecture.subheadline}
        />

        {/* 01 // System Topology Diagram */}
        <div className="mt-8 border border-[#24282E] bg-[#121519] p-4 sm:p-5">
          <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.08em] text-[#F5F4EE]">
            01 // SYSTEM TOPOLOGY &amp; DATA FLOW
          </p>
          <div
            role="region"
            aria-label="Diagram topologi sistem, gulir horizontal bila layar sempit"
            tabIndex={0}
            className="lk-focus-ring w-full overflow-x-auto overscroll-x-contain"
          >
            <img
              src={architecture.topologySvgSrc}
              alt="Diagram topologi arsitektur sistem LapakKilat-Agent meliputi Next.js 15, Vision Worker Gemini 2.5 Flash dan rembg, Negotiation Engine SSE, serta isolasi floor_price di SQLite WAL"
              width={1200}
              height={320}
              loading="lazy"
              decoding="async"
              className="h-auto w-full min-w-[720px] max-w-none"
            />
          </div>
        </div>

        {/* 02 & 03 Split Panels */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Tool Boundary Matrix */}
          <div className="border border-[#24282E] bg-[#121519] p-5">
            <h3 className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#F5F4EE]">
              02 // AGENT TOOL BOUNDARY
            </h3>

            <div className="mt-4 border border-[#24282E] bg-[#0C0E10] p-4">
              <p className="font-mono text-[10px] font-bold tracking-[0.1em] text-[#A3AAB2]">
                AMAN // OTOMATIS
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {architecture.safeTools.map((tool) => (
                  <code
                    key={tool}
                    className="max-w-full min-w-0 break-all border border-[#363C44] bg-[#121519] px-2 py-0.5 font-mono text-[10.5px] text-[#A3AAB2]"
                  >
                    {tool}
                  </code>
                ))}
              </div>
            </div>

            <div className="mt-4 border border-[#CCFF00] border-l-[3px] bg-[#0C0E10] p-4">
              <p className="font-mono text-[10px] font-bold tracking-[0.1em] text-[#CCFF00]">
                SENSITIF // HITL 1-KLIK
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {architecture.sensitiveTools.map((tool) => (
                  <code
                    key={tool}
                    className="max-w-full min-w-0 break-all border border-[#CCFF00]/70 bg-[#121519] px-2 py-0.5 font-mono text-[10.5px] text-[#F5F4EE]"
                  >
                    {tool}
                  </code>
                ))}
              </div>
              <p className="mt-2.5 font-mono text-[10px] text-[#767E87]">
                [ KONFIRMASI PENJUAL + DB LOCK ]
              </p>
            </div>
          </div>

          {/* Concurrency, Security & SLA */}
          <div className="border border-[#24282E] bg-[#121519] p-5">
            <h3 className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#F5F4EE]">
              03 // CONCURRENCY, SECURITY &amp; SLA
            </h3>
            <div className="mt-4 overflow-x-auto border border-[#24282E] bg-[#0C0E10]">
              <table className="w-full border-collapse text-left font-mono text-[10.5px]">
                <caption className="sr-only">
                  Tabel SLA performa, keamanan, dan isolasi data
                </caption>
                <thead>
                  <tr className="border-b border-[#24282E] bg-[#181C21] text-[9.5px] uppercase tracking-[0.1em] text-[#767E87]">
                    <th scope="col" className="px-3 py-1.5 font-bold">
                      METRIK
                    </th>
                    <th scope="col" className="px-3 py-1.5 font-bold">
                      TARGET
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24282E]">
                  {architecture.slaRows.map((row) => (
                    <tr key={row.label} className="align-top">
                      <th
                        scope="row"
                        className="w-[34%] px-3 py-2 font-bold leading-[1.4] text-[#F5F4EE]"
                      >
                        {row.label}
                      </th>
                      <td className="px-3 py-2 leading-[1.4] text-[#CCFF00]">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
