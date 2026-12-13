"use client";

import { useState } from "react";
import type { LandingContentData } from "./landing.types";

interface ClosedLoopPipelineSectionProps {
  pipeline: LandingContentData["pipeline"];
}

export function ClosedLoopPipelineSection({ pipeline }: ClosedLoopPipelineSectionProps) {
  const [activeStep, setActiveStep] = useState<string>("04");

  return (
    <section
      id={pipeline.id}
      aria-labelledby="pipeline-heading"
      className="border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="border-b border-[#24282E] pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3AAB2]">
            <span className="inline-block h-2 w-2 bg-[#CCFF00]" aria-hidden="true" />
            {pipeline.eyebrow}
          </p>
          <h2
            id="pipeline-heading"
            className="mt-3 font-display text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F5F4EE] sm:text-[42px]"
          >
            {pipeline.headlinePrefix}
            <span className="text-[#CCFF00]">{pipeline.headlineAccent}</span>
          </h2>
          <p className="mt-3 max-w-[68ch] font-sans text-[15px] text-[#A3AAB2]">
            {pipeline.subheadline}
          </p>
        </div>

        {/* 4-Stage Architectural Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {pipeline.stages.map((stage) => {
            const isSelected = activeStep === stage.step;
            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setActiveStep(stage.step)}
                aria-pressed={isSelected}
                className={`lk-focus-ring flex flex-col justify-between border p-5 text-left transition-colors ${
                  stage.highlight || isSelected
                    ? "border-[#CCFF00] border-t-[3px] bg-[#121519]"
                    : "border-[#24282E] bg-[#121519] hover:border-[#363C44]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[13px] font-bold tracking-[0.06em] ${
                        stage.highlight || isSelected ? "text-[#CCFF00]" : "text-[#F5F4EE]"
                      }`}
                    >
                      {stage.step} // {stage.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#8B929A]">
                      {stage.step === "04" ? "LOOP" : "->"}
                    </span>
                  </div>

                  <div className="mt-3 inline-block border border-[#363C44] bg-[#0C0E10] px-2 py-1 font-mono text-[11px] text-[#A3AAB2]">
                    {stage.tool}
                  </div>

                  <p className="mt-4 font-sans text-[14px] leading-[1.6] text-[#F5F4EE]/90">
                    {stage.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#24282E] pt-3 font-mono text-[11px] font-semibold text-[#CCFF00]">
                  {stage.metric}
                </div>
              </button>
            );
          })}
        </div>

        {/* Orthogonal Closed-Loop Feedback Connector */}
        <div className="mt-6 border border-[#CCFF00] bg-[#121519] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="bg-[#CCFF00] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0C0E10]">
              CLOSED-LOOP FEEDBACK
            </span>
            <p className="flex-1 font-mono text-[12px] text-[#F5F4EE]">
              {pipeline.closedLoopBanner}
            </p>
          </div>
        </div>

        {/* Bottom Status Rail */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#24282E] pt-4 font-mono text-[11px] text-[#8B929A]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {pipeline.footerRail.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-4">
                {idx > 0 && <span className="text-[#363C44]">|</span>}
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
