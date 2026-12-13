"use client";

import { useState } from "react";
import type { LandingContentData } from "./landing.types";

interface DistributionAutoPitchSectionProps {
  distribution: LandingContentData["distribution"];
}

export function DistributionAutoPitchSection({ distribution }: DistributionAutoPitchSectionProps) {
  const [activeChannelId, setActiveChannelId] = useState<string>(
    distribution.channels[0]?.id ?? "wa_group"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeChannel =
    distribution.channels.find((c) => c.id === activeChannelId) ?? distribution.channels[0];

  async function handleCopy(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  }

  return (
    <section
      id={distribution.id}
      aria-labelledby="distribusi-heading"
      className="border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="border-b border-[#24282E] pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3AAB2]">
            <span className="inline-block h-2 w-2 bg-[#CCFF00]" aria-hidden="true" />
            {distribution.eyebrow}
          </p>
          <h2
            id="distribusi-heading"
            className="mt-3 font-display text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#F5F4EE] sm:text-[42px]"
          >
            {distribution.headlinePrefix}
            <span className="mt-1 block text-[#CCFF00]">{distribution.headlineAccent}</span>
          </h2>
        </div>

        {/* 3 Real-World Target Customer Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {distribution.personas.map((p) => (
            <article
              key={p.index}
              className="flex flex-col justify-between border border-[#24282E] bg-[#121519] p-5"
            >
              <div>
                <h3 className="font-mono text-[13px] font-bold tracking-[0.06em] text-[#F5F4EE]">
                  {p.index} / {p.title}
                </h3>
                <div className="mt-3 inline-block border border-[#363C44] bg-[#0C0E10] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#CCFF00]">
                  [ {p.metric} ]
                </div>
                <p className="mt-4 font-sans text-[14px] leading-[1.6] text-[#F5F4EE]/90">
                  {p.description}
                </p>
              </div>
              <p className="mt-5 border-t border-[#24282E] pt-3 font-mono text-[11px] text-[#8B929A]">
                {p.velocityTag}
              </p>
            </article>
          ))}
        </div>

        {/* Multi-Channel Auto-Pitch Interactive Generator */}
        <div className="mt-8 border border-[#24282E] bg-[#121519]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24282E] px-5 py-3.5">
            <h3 className="font-mono text-[12px] font-bold tracking-[0.06em] text-[#F5F4EE]">
              {distribution.generatorTitle}
            </h3>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih kanal distribusi">
              {distribution.channels.map((ch) => {
                const isActive = ch.id === activeChannel?.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveChannelId(ch.id)}
                    className={`lk-focus-ring border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                      isActive
                        ? "border-[#CCFF00] bg-[#CCFF00] text-[#0C0E10]"
                        : "border-[#363C44] bg-[#0C0E10] text-[#A3AAB2] hover:border-[#F5F4EE] hover:text-[#F5F4EE]"
                    }`}
                  >
                    {ch.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeChannel && (
            <div className="grid grid-cols-1 divide-y divide-[#24282E] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              {/* Left: Copyable Generated Message */}
              <div className="p-5">
                <p className="font-mono text-[11px] text-[#8B929A]">
                  GENERATED TEXT // READY TO BROADCAST
                </p>
                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap border border-[#24282E] bg-[#0C0E10] p-4 font-mono text-[12px] leading-[1.65] text-[#F5F4EE]">
                  {activeChannel.copyText}
                </pre>
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeChannel.copyText, activeChannel.id)}
                    className="lk-focus-ring min-h-[40px] border border-[#F5F4EE] bg-transparent px-4 font-mono text-[12px] font-semibold text-[#F5F4EE] transition-colors hover:bg-[#181C21]"
                  >
                    {copiedId === activeChannel.id ? "[ Tersalin ]" : "[ Salin Teks ]"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeChannel.deepLink, `${activeChannel.id}_link`)}
                    className="lk-focus-ring min-h-[40px] bg-[#CCFF00] px-4 font-sans text-[13px] font-bold text-[#0C0E10] transition-colors hover:bg-[#D9FF3D]"
                  >
                    {copiedId === `${activeChannel.id}_link`
                      ? "Deep Link Tersalin [OK]"
                      : activeChannel.primaryActionLabel}
                  </button>
                </div>
              </div>

              {/* Right: Context-Aware Deep-Link Storefront Greeting Preview */}
              <div className="flex flex-col justify-between p-5">
                <div>
                  <p className="font-mono text-[11px] text-[#8B929A]">
                    CONTEXT-AWARE DEEP-LINK GREETING // LIVE STOREFRONT PREVIEW
                  </p>
                  <div className="mt-3 inline-block border border-[#363C44] bg-[#0C0E10] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#CCFF00]">
                    [ {activeChannel.contextTag} ]
                  </div>

                  <div className="mt-4 border border-[#24282E] bg-[#0C0E10] p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#CCFF00] bg-[#121519] font-mono text-[11px] font-bold text-[#CCFF00]">
                        LK
                      </span>
                      <div>
                        <p className="font-mono text-[11px] font-semibold text-[#A3AAB2]">
                          LapakKilat Agent // Autopilot
                        </p>
                        <p className="mt-1.5 font-sans text-[14px] leading-[1.6] text-[#F5F4EE]">
                          {activeChannel.greetingText}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-4 font-mono text-[11px] text-[#8B929A]">
                  [ BUYER ENTRY: 0 LOGIN REQUIRED // DIRECT HAGGLING ENGAGED ]
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
