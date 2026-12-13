"use client";

import { useState } from "react";
import type { SaasLandingContent } from "./landing-saas.types";

interface SaasNegotiationSectionProps {
  data: SaasLandingContent["negotiation"];
}

export function SaasNegotiationSection({ data }: SaasNegotiationSectionProps) {
  const [activeScenarioId, setActiveScenarioId] = useState<string>(
    data.simulatorCard.scenarios[0]?.id ?? ""
  );

  const scenario =
    data.simulatorCard.scenarios.find((s) => s.id === activeScenarioId) ??
    data.simulatorCard.scenarios[0];

  return (
    <section id="mesin-tawar" className="border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#CCFF00]">
              {data.eyebrow}
            </p>
            <h2 className="mt-2 max-w-xl text-3xl font-extrabold tracking-[-0.025em] text-[#F5F4EE] sm:text-4xl">
              {data.title}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#8B929A] md:text-right">
            {data.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Card: Concession Ladder R1-R3 */}
          <div className="lk-card flex flex-col justify-between p-6">
            <div>
              <h3 className="text-lg font-bold text-[#F5F4EE]">{data.ladderCard.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#8B929A]">
                {data.ladderCard.subtitle}
              </p>

              <div className="mt-5 space-y-3">
                {data.ladderCard.rounds.map((round) => {
                  const borderClass =
                    round.tone === "amber"
                      ? "border-[#F59E0B]/60 bg-[#F59E0B]/[0.04]"
                      : round.tone === "volt"
                        ? "border-[#CCFF00]/70 bg-[#CCFF00]/[0.05]"
                        : "border-[#24282E] bg-[#0C0E10]";
                  const badgeClass =
                    round.tone === "amber"
                      ? "border-[#F59E0B] text-[#F59E0B]"
                      : round.tone === "volt"
                        ? "border-[#CCFF00] text-[#CCFF00]"
                        : "border-[#343A43] text-[#8B929A]";
                  return (
                    <div
                      key={round.number}
                      className={`rounded-[4px] border p-4 ${borderClass}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-bold text-[#F5F4EE]">
                          <span className="mr-1.5 font-mono text-xs text-[#8B929A]">
                            {round.number} //
                          </span>
                          {round.title}
                        </span>
                        <span
                          className={`rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] ${badgeClass}`}
                        >
                          {round.badge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#8B929A]">
                        {round.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-[4px] border border-[#CCFF00]/35 bg-[#0C0E10] px-4 py-3 font-mono text-xs text-[#CCFF00]">
              [LOCKED] {data.ladderCard.floorLockNote}
            </div>
          </div>

          {/* Right Card: Interactive Bargaining & Anti-Jailbreak Simulator */}
          <div className="lk-card flex flex-col justify-between p-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#F5F4EE]">
                    {data.simulatorCard.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#8B929A]">
                    {data.simulatorCard.subtitle}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {data.simulatorCard.scenarios.map((item) => {
                    const active = item.id === scenario?.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveScenarioId(item.id)}
                        className={`lk-focus inline-flex min-h-[44px] items-center rounded-[2px] border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                          active
                            ? "border-[#CCFF00] bg-[#CCFF00] text-[#0C0E10]"
                            : "border-[#24282E] bg-[#0C0E10] text-[#8B929A] hover:text-[#F5F4EE]"
                        }`}
                        aria-pressed={active}
                      >
                        {item.buttonLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {scenario && (
                <div className="mt-5 rounded-[4px] border border-[#24282E] bg-[#0C0E10] p-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
                    {scenario.tag}
                  </p>

                  {/* Buyer bubble */}
                  <div className="mt-3 ml-auto max-w-[90%] rounded-[4px] border border-[#24282E] bg-[#171B20] px-3.5 py-2.5 text-xs leading-relaxed text-[#F5F4EE]">
                    {scenario.buyerMessage}
                  </div>

                  {/* Agent reply (Archival Chalk light contrast) */}
                  <div className="mt-3 mr-auto max-w-[92%] rounded-[4px] border border-[#DCD9CE] bg-[#F5F4EE] px-3.5 py-3 text-xs font-medium leading-relaxed text-[#0C0E10]">
                    {scenario.agentReply}
                  </div>

                  {/* Deterministic Backend Trace */}
                  <div className="mt-4 divide-y divide-[#24282E] border-t border-[#24282E] pt-1">
                    {scenario.trace.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between py-2 text-xs"
                      >
                        <span className="text-[#8B929A]">{row.label}</span>
                        <span
                          className={`font-mono font-bold ${
                            row.tone === "volt"
                              ? "text-[#CCFF00]"
                              : row.tone === "amber"
                                ? "text-[#F59E0B]"
                                : "text-[#F5F4EE]"
                          }`}
                        >
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {scenario && (
              <p className="mt-4 text-xs leading-relaxed text-[#8B929A]">{scenario.footnote}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
