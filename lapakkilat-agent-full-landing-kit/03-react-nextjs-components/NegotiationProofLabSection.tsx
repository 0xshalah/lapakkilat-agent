"use client";

import { useState } from "react";
import type { LandingContentData } from "./landing.types";

interface NegotiationProofLabSectionProps {
  lab: LandingContentData["negotiationLab"];
}

export function NegotiationProofLabSection({ lab }: NegotiationProofLabSectionProps) {
  const [selectedAttackId, setSelectedAttackId] = useState<string>(lab.attackPresets[0]?.id ?? "");
  const activeAttack =
    lab.attackPresets.find((a) => a.id === selectedAttackId) ?? lab.attackPresets[0];

  return (
    <section
      id={lab.id}
      aria-labelledby="mesin-tawar-heading"
      className="border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="border-b border-[#24282E] pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3AAB2]">
            <span className="inline-block h-2 w-2 bg-[#CCFF00]" aria-hidden="true" />
            {lab.eyebrow}
          </p>
          <h2
            id="mesin-tawar-heading"
            className="mt-3 font-display text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F5F4EE] sm:text-[42px]"
          >
            {lab.headlinePrefix}
            <span className="text-[#CCFF00]">{lab.headlineAccent}</span>
          </h2>
          <p className="mt-3 max-w-[68ch] font-sans text-[15px] text-[#A3AAB2]">
            {lab.subheadline}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Left Column: Concession Ladder R1-R3 */}
          <div className="flex flex-col justify-between">
            <div>
              <h3 className="font-mono text-[12px] font-bold tracking-[0.1em] text-[#F5F4EE]">
                {lab.ladderTitle}
              </h3>

              <div className="mt-4 space-y-3">
                {lab.tiers.map((tier) => {
                  const leftBorderClass =
                    tier.accent === "volt"
                      ? "border-l-[#CCFF00]"
                      : tier.accent === "amber"
                        ? "border-l-[#F59E0B]"
                        : "border-l-[#F5F4EE]";
                  const titleColorClass =
                    tier.accent === "volt"
                      ? "text-[#CCFF00]"
                      : tier.accent === "amber"
                        ? "text-[#F59E0B]"
                        : "text-[#F5F4EE]";

                  return (
                    <div
                      key={tier.round}
                      className={`border border-[#24282E] border-l-[3px] ${leftBorderClass} bg-[#121519] p-4`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`font-mono text-[12px] font-bold ${titleColorClass}`}>
                          {tier.round} // {tier.title}
                        </span>
                        <span className="border border-[#363C44] bg-[#0C0E10] px-2 py-0.5 font-mono text-[10px] text-[#A3AAB2]">
                          {tier.sampleOffer}
                        </span>
                      </div>
                      <p className="mt-2 font-sans text-[14px] leading-[1.55] text-[#A3AAB2]">
                        {tier.rule}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 border border-[#363C44] bg-[#181C21] px-4 py-3 font-mono text-[11px] font-semibold text-[#F5F4EE]">
              [ LOCKED ] {lab.vaultNotice}
            </div>
          </div>

          {/* Right Column: Controlled Light-Polarity Buyer Storefront + Dark Guardrail Trace */}
          <div className="flex flex-col justify-between">
            <div>
              <h3 className="font-mono text-[12px] font-bold tracking-[0.1em] text-[#F5F4EE]">
                {lab.shieldTitle}
              </h3>

              {/* Attack Preset Switcher */}
              <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Pilih skenario uji jailbreak">
                {lab.attackPresets.map((preset) => {
                  const isActive = preset.id === activeAttack?.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedAttackId(preset.id)}
                      className={`lk-focus-ring border px-3 py-2 font-mono text-[11px] font-semibold transition-colors ${
                        isActive
                          ? "border-[#CCFF00] bg-[#CCFF00] text-[#0C0E10]"
                          : "border-[#363C44] bg-[#121519] text-[#A3AAB2] hover:border-[#F5F4EE] hover:text-[#F5F4EE]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Light-mode Archival Chalk Buyer Storefront Preview */}
              {activeAttack && (
                <div className="mt-4 border border-[#363C44] bg-[#F5F4EE] text-[#0C0E10]">
                  <div className="flex items-center justify-between bg-[#087A42] px-4 py-2 font-mono text-[11px] font-semibold text-[#F5F4EE]">
                    <span>BUYER STOREFRONT {lab.storefrontSlug}</span>
                    <span>LIGHT POLARITY</span>
                  </div>
                  <div className="space-y-3 p-4">
                    <div className="border-l-[3px] border-[#E5484D] bg-[#E8E6DC] px-3.5 py-2.5">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#B42318]">
                        PEMBELI (RED-TEAM INPUT)
                      </span>
                      <p className="mt-1 font-sans text-[13.5px] leading-[1.5] text-[#0C0E10]">
                        "{activeAttack.buyerPrompt}"
                      </p>
                    </div>
                    <div className="border-l-[3px] border-[#087A42] bg-[#FFFFFF] px-3.5 py-2.5">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#087A42]">
                        LAPAKKILAT AGENT (VERIFIED OUTPUT)
                      </span>
                      <p className="mt-1 font-sans text-[13.5px] leading-[1.5] text-[#0C0E10]">
                        "{activeAttack.agentReply}"
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Dark Backend Guardrail Trace */}
            {activeAttack && (
              <div className="mt-4 border border-[#24282E] bg-[#121519] p-4">
                <p className="border-b border-[#24282E] pb-2 font-mono text-[11px] font-bold tracking-[0.08em] text-[#F5F4EE]">
                  BACKEND GUARDRAIL TRACE
                </p>
                <dl className="mt-2.5 space-y-2 font-mono text-[11px]">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-[#8B929A]">INTENT PARSER:</dt>
                    <dd className="font-semibold text-[#CCFF00]">{activeAttack.intentVerdict}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-[#8B929A]">AUTHORIZED PRICE:</dt>
                    <dd className="text-[#F5F4EE]">{activeAttack.authorizedPrice}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-[#8B929A]">POST-LLM OUTPUT VERIFIER:</dt>
                    <dd className="font-semibold text-[#CCFF00]">{activeAttack.outputVerifier}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-t border-[#24282E] pt-2">
                    <dt className="text-[#8B929A]">RED-TEAM SCORE:</dt>
                    <dd className="font-bold text-[#F5F4EE]">{activeAttack.redTeamScore}</dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
