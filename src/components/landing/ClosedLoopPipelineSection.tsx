"use client";

import { useState } from "react";

import type { LandingContentData } from "@/domain/types";

import { SectionHeading } from "./SectionHeading";

interface ClosedLoopPipelineSectionProps {
  pipeline: LandingContentData["pipeline"];
}

export function ClosedLoopPipelineSection({ pipeline }: ClosedLoopPipelineSectionProps) {
  const [activeStep, setActiveStep] = useState<string>(
    () =>
      pipeline.stages.find((stage) => stage.highlight)?.step ??
      pipeline.stages[pipeline.stages.length - 1]?.step ??
      ""
  );
  const headingId = `${pipeline.id}-heading`;

  return (
    <section
      id={pipeline.id}
      aria-labelledby={headingId}
      className="scroll-mt-20 border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <SectionHeading
          headingId={headingId}
          eyebrow={pipeline.eyebrow}
          headlinePrefix={pipeline.headlinePrefix}
          headlineAccent={pipeline.headlineAccent}
          subheadline={pipeline.subheadline}
        />

        {/* 4-Stage Architectural Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {pipeline.stages.map((stage) => {
            const isSelected = activeStep === stage.step;
            const isEmphasized = stage.highlight || isSelected;

            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setActiveStep(stage.step)}
                aria-pressed={isSelected}
                className={`lk-focus-ring flex h-full min-h-[44px] flex-col border p-5 text-left transition-colors ${
                  isEmphasized
                    ? "border-[#CCFF00] border-t-[3px] bg-[#121519]"
                    : "border-[#24282E] bg-[#121519] hover:border-[#363C44]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className={`font-mono text-[44px] font-bold leading-[0.85] tracking-[-0.05em] ${
                      isEmphasized ? "text-[#CCFF00]" : "text-[#F5F4EE]"
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span className="mt-1 shrink-0 font-mono text-[10px] font-semibold tracking-[0.1em] text-[#767E87]">
                    {stage.step === "04" ? "LOOP" : "NEXT ->"}
                  </span>
                </div>

                <span className="mt-4 block font-display text-[20px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#F5F4EE]">
                  {stage.title}
                </span>

                <span className="mt-3 inline-flex w-fit max-w-full break-all border border-[#363C44] bg-[#0C0E10] px-2 py-0.5 font-mono text-[10.5px] leading-[1.5] text-[#A3AAB2]">
                  {stage.tool}
                </span>

                <p className="mt-3 line-clamp-2 font-sans text-[13.5px] leading-[1.5] text-[#A3AAB2]">
                  {stage.description}
                </p>

                <div className="mt-auto border-t border-[#24282E] pt-3">
                  <p className="font-mono text-[14px] font-bold leading-[1.35] text-[#CCFF00]">
                    {stage.metric}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Orthogonal Closed-Loop Feedback Connector */}
        <div className="mt-6 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 border border-[#CCFF00] bg-[#121519] px-4 py-3">
          <span className="shrink-0 bg-[#CCFF00] px-2 py-1 font-mono text-[10.5px] font-bold text-[#0C0E10]">
            LOOP 04 -&gt; 01
          </span>
          <p className="min-w-0 flex-1 break-all font-mono text-[11px] leading-[1.5] text-[#F5F4EE]">
            {pipeline.closedLoopBanner}
          </p>
        </div>

        {/* Bottom Status Rail */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#24282E] pt-4 font-mono text-[11px] text-[#767E87]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {pipeline.footerRail.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-4">
                {idx > 0 && (
                  <span className="text-[#363C44]" aria-hidden="true">
                    |
                  </span>
                )}
                <span>{item}</span>
              </span>
            ))}
          </div>
          <span>LAPAKKILAT AGENT // AUTONOMOUS RE-COMMERCE</span>
        </div>
      </div>
    </section>
  );
}
