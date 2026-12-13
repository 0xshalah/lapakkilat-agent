"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import type { LandingContentData } from "@/domain/types";

import { SectionHeading } from "./SectionHeading";

interface NegotiationProofLabSectionProps {
  lab: LandingContentData["negotiationLab"];
}

/** Keeps the tab chips short while preserving the full label for assistive tech. */
function shortTabLabel(label: string) {
  const separator = label.indexOf(":");
  return separator === -1 ? label : label.slice(separator + 1).trim();
}

export function NegotiationProofLabSection({ lab }: NegotiationProofLabSectionProps) {
  const [selectedAttackId, setSelectedAttackId] = useState<string>(lab.attackPresets[0]?.id ?? "");
  const activeAttack =
    lab.attackPresets.find((preset) => preset.id === selectedAttackId) ?? lab.attackPresets[0];

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const headingId = `${lab.id}-heading`;
  const panelId = `${lab.id}-panel`;

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const lastIndex = lab.attackPresets.length - 1;
    let nextIndex = -1;

    if (event.key === "ArrowRight") nextIndex = index === lastIndex ? 0 : index + 1;
    else if (event.key === "ArrowLeft") nextIndex = index === 0 ? lastIndex : index - 1;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = lastIndex;
    else return;

    event.preventDefault();
    const nextPreset = lab.attackPresets[nextIndex];
    if (!nextPreset) return;
    setSelectedAttackId(nextPreset.id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section
      id={lab.id}
      aria-labelledby={headingId}
      className="scroll-mt-20 border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <SectionHeading
          headingId={headingId}
          eyebrow={lab.eyebrow}
          headlinePrefix={lab.headlinePrefix}
          headlineAccent={lab.headlineAccent}
          subheadline={lab.subheadline}
        />

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Left Column: Concession Ladder R1-R3 */}
          <div className="flex flex-col justify-between">
            <div>
              <h3 className="font-mono text-[12px] font-bold tracking-[0.1em] text-[#F5F4EE]">
                {lab.ladderTitle}
              </h3>

              <div className="mt-4 divide-y divide-[#24282E] border border-[#24282E] bg-[#121519]">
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
                      className={`grid grid-cols-1 gap-x-4 gap-y-1 border-l-[3px] px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] ${leftBorderClass}`}
                    >
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <span className={`font-mono text-[11px] font-bold ${titleColorClass}`}>
                          {tier.round}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#F5F4EE]">
                          {tier.title}
                        </span>
                      </div>
                      <span className="inline-flex w-fit items-center whitespace-nowrap border border-[#363C44] bg-[#0C0E10] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#F5F4EE] sm:justify-self-end">
                        {tier.sampleOffer}
                      </span>
                      <p className="line-clamp-2 font-sans text-[13px] leading-[1.45] text-[#A3AAB2] sm:col-span-2">
                        {tier.rule}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 border border-[#363C44] bg-[#181C21] px-4 py-3 font-mono text-[11px] font-semibold leading-[1.5] text-[#F5F4EE]">
              [ LOCKED ] {lab.vaultNotice}
            </div>
          </div>

          {/* Right Column: Light Buyer Storefront Preview + Dark Guardrail Trace */}
          <div>
            <h3 className="font-mono text-[12px] font-bold tracking-[0.1em] text-[#F5F4EE]">
              {lab.shieldTitle}
            </h3>

            {/* Attack Preset Switcher */}
            <div
              className="mt-4 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Pilih skenario uji jailbreak"
            >
              {lab.attackPresets.map((preset, index) => {
                const isActive = preset.id === activeAttack?.id;

                return (
                  <button
                    key={preset.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`${lab.id}-tab-${preset.id}`}
                    aria-selected={isActive}
                    aria-controls={panelId}
                    aria-label={preset.label}
                    title={preset.label}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setSelectedAttackId(preset.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={`lk-focus-ring flex min-h-[44px] max-w-full items-center gap-2 border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                      isActive
                        ? "border-[#CCFF00] bg-[#CCFF00] text-[#0C0E10]"
                        : "border-[#363C44] bg-[#121519] text-[#A3AAB2] hover:border-[#F5F4EE] hover:text-[#F5F4EE]"
                    }`}
                  >
                    <span className="shrink-0 text-[10px] font-bold">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="line-clamp-1 min-w-0 text-left">{shortTabLabel(preset.label)}</span>
                  </button>
                );
              })}
            </div>

            {activeAttack && (
              <div
                id={panelId}
                role="tabpanel"
                aria-labelledby={`${lab.id}-tab-${activeAttack.id}`}
                tabIndex={0}
                className="lk-focus-ring-light"
              >
                {/* Light-mode Archival Chalk Buyer Storefront Preview */}
                <div className="mt-4 border border-[#363C44] bg-[#F5F4EE] text-[#0C0E10]">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#087A42] px-4 py-2 font-mono text-[11px] font-semibold text-[#F5F4EE]">
                    <span>BUYER STOREFRONT {lab.storefrontSlug}</span>
                    <span>LIGHT POLARITY</span>
                  </div>
                  <div className="space-y-3 p-4">
                    <div className="border-l-[3px] border-[#E5484D] bg-[#E8E6DC] px-3.5 py-2.5">
                      <span className="inline-block bg-[#E5484D] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#FFFFFF]">
                        PEMBELI (RED-TEAM INPUT)
                      </span>
                      <p className="mt-1 font-sans text-[13.5px] leading-[1.5] text-[#0C0E10]">
                        &quot;{activeAttack.buyerPrompt}&quot;
                      </p>
                    </div>

                    <details className="group border border-[#DCDAD0] bg-[#FFFFFF] px-3.5 py-2.5">
                      <summary className="lk-focus-ring-light flex min-h-[32px] cursor-pointer list-none items-center justify-between gap-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#087A42] [&::-webkit-details-marker]:hidden">
                        Lihat jawaban agen
                        <span aria-hidden="true" className="font-mono text-[13px] leading-none">
                          <span className="group-open:hidden">+</span>
                          <span className="hidden group-open:inline">-</span>
                        </span>
                      </summary>
                      <div className="mt-2 border-t border-[#DCDAD0] pt-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#087A42]">
                          LAPAKKILAT AGENT (VERIFIED OUTPUT)
                        </span>
                        <p className="mt-1 font-sans text-[13.5px] leading-[1.5] text-[#0C0E10]">
                          &quot;{activeAttack.agentReply}&quot;
                        </p>
                      </div>
                    </details>
                  </div>
                </div>

                {/* Dark Backend Guardrail Trace */}
                <div className="mt-4 border border-[#24282E] bg-[#121519] p-4">
                  <p className="border-b border-[#24282E] pb-2 font-mono text-[11px] font-bold tracking-[0.08em] text-[#F5F4EE]">
                    BACKEND GUARDRAIL TRACE
                  </p>

                  {/* Verdict badges, scannable in one glance */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 border border-[#CCFF00]/70 bg-[#CCFF00]/10 px-2 py-1 font-mono text-[10px] font-bold leading-[1.4] text-[#CCFF00]">
                      <span className="h-1.5 w-1.5 shrink-0 bg-[#CCFF00]" aria-hidden="true" />
                      {activeAttack.intentVerdict}
                    </span>
                    <span className="inline-flex items-center gap-1.5 border border-[#363C44] px-2 py-1 font-mono text-[10px] font-semibold leading-[1.4] text-[#F5F4EE]">
                      {activeAttack.outputVerifier}
                    </span>
                    <span className="inline-flex items-center gap-1.5 border border-[#F59E0B]/70 px-2 py-1 font-mono text-[10px] font-bold leading-[1.4] text-[#F59E0B]">
                      {activeAttack.redTeamScore}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border border-[#363C44] bg-[#0C0E10] px-3 py-2">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-[#767E87]">
                      AUTHORIZED PRICE
                    </span>
                    <span className="font-mono text-[13px] font-bold text-[#F5F4EE]">
                      {activeAttack.authorizedPrice}
                    </span>
                  </div>

                  <details className="group mt-3">
                    <summary className="lk-focus-ring flex min-h-[32px] cursor-pointer list-none items-center justify-between gap-3 border border-[#363C44] bg-[#0C0E10] px-3 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.04em] text-[#A3AAB2] transition-colors hover:border-[#F5F4EE] hover:text-[#F5F4EE] [&::-webkit-details-marker]:hidden">
                      Lihat trace guardrail
                      <span aria-hidden="true" className="font-mono text-[13px] leading-none">
                        <span className="group-open:hidden">+</span>
                        <span className="hidden group-open:inline">-</span>
                      </span>
                    </summary>
                    <dl className="mt-2 space-y-1.5 border-t border-[#24282E] pt-2 font-mono text-[10.5px]">
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-[#767E87]">INTENT PARSER:</dt>
                        <dd className="max-w-full text-right font-semibold text-[#CCFF00]">
                          {activeAttack.intentVerdict}
                        </dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-[#767E87]">AUTHORIZED PRICE:</dt>
                        <dd className="max-w-full text-right text-[#F5F4EE]">
                          {activeAttack.authorizedPrice}
                        </dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-[#767E87]">POST-LLM OUTPUT VERIFIER:</dt>
                        <dd className="max-w-full text-right font-semibold text-[#CCFF00]">
                          {activeAttack.outputVerifier}
                        </dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2 border-t border-[#24282E] pt-1.5">
                        <dt className="text-[#767E87]">RED-TEAM SCORE:</dt>
                        <dd className="max-w-full text-right font-bold text-[#F5F4EE]">
                          {activeAttack.redTeamScore}
                        </dd>
                      </div>
                    </dl>
                  </details>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
