"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import type { LandingContentData } from "@/domain/types";

import { SectionHeading } from "./SectionHeading";

interface DistributionAutoPitchSectionProps {
  distribution: LandingContentData["distribution"];
}

interface CopyFeedback {
  id: string;
  ok: boolean;
}

/** "TARGET Rp 8.500.000 | 24 JAM" renders as a big figure plus a small timing suffix. */
function splitMetric(metric: string) {
  const separator = metric.indexOf("|");
  if (separator === -1) return { primary: metric.trim(), suffix: "" };
  return {
    primary: metric.slice(0, separator).trim(),
    suffix: metric.slice(separator + 1).trim(),
  };
}

export function DistributionAutoPitchSection({ distribution }: DistributionAutoPitchSectionProps) {
  const [activeChannelId, setActiveChannelId] = useState<string>(
    distribution.channels[0]?.id ?? "wa_group"
  );
  const [copyFeedback, setCopyFeedback] = useState<CopyFeedback | null>(null);

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const headingId = `${distribution.id}-heading`;
  const panelId = `${distribution.id}-panel`;

  const activeChannel =
    distribution.channels.find((channel) => channel.id === activeChannelId) ??
    distribution.channels[0];

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, []);

  async function handleCopy(text: string, id: string) {
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    let ok = false;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API tidak tersedia");
      }
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }

    setCopyFeedback({ id, ok });
    resetTimerRef.current = setTimeout(() => {
      setCopyFeedback(null);
      resetTimerRef.current = null;
    }, 2400);
  }

  function copyLabel(id: string, idleLabel: string, successLabel: string) {
    if (copyFeedback?.id !== id) return idleLabel;
    return copyFeedback.ok ? successLabel : "Gagal menyalin";
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const lastIndex = distribution.channels.length - 1;
    let nextIndex = -1;

    if (event.key === "ArrowRight") nextIndex = index === lastIndex ? 0 : index + 1;
    else if (event.key === "ArrowLeft") nextIndex = index === 0 ? lastIndex : index - 1;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = lastIndex;
    else return;

    event.preventDefault();
    const nextChannel = distribution.channels[nextIndex];
    if (!nextChannel) return;
    setActiveChannelId(nextChannel.id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section
      id={distribution.id}
      aria-labelledby={headingId}
      className="scroll-mt-20 border-b border-[#24282E] bg-[#0C0E10] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <SectionHeading
          headingId={headingId}
          eyebrow={distribution.eyebrow}
          headlinePrefix={distribution.headlinePrefix}
          headlineAccent={distribution.headlineAccent}
          accentBlock
        />

        {/* 3 Real-World Target Customer Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {distribution.personas.map((persona) => {
            const metric = splitMetric(persona.metric);

            return (
              <article
                key={persona.index}
                className="flex flex-col border border-[#24282E] bg-[#121519] p-5"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[11px] font-bold text-[#CCFF00]">
                    {persona.index}
                  </span>
                  <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#F5F4EE]">
                    {persona.title}
                  </h3>
                </div>

                <p className="mt-4 break-words font-display text-[22px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#CCFF00] sm:text-[24px]">
                  {metric.primary}
                </p>
                {metric.suffix ? (
                  <p className="mt-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#F5F4EE]">
                    {metric.suffix}
                  </p>
                ) : null}

                <p className="mt-3 line-clamp-2 font-sans text-[13px] leading-[1.5] text-[#F5F4EE]/90">
                  {persona.description}
                </p>

                <p className="mt-auto line-clamp-1 border-t border-[#24282E] pt-3 font-mono text-[10px] text-[#767E87]">
                  {persona.velocityTag}
                </p>
              </article>
            );
          })}
        </div>

        {/* Multi-Channel Auto-Pitch Interactive Generator */}
        <div className="mt-8 border border-[#24282E] bg-[#121519]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24282E] px-5 py-3.5">
            <h3 className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#F5F4EE]">
              {distribution.generatorTitle}
            </h3>
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Pilih kanal distribusi"
            >
              {distribution.channels.map((channel, index) => {
                const isActive = channel.id === activeChannel?.id;

                return (
                  <button
                    key={channel.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`${distribution.id}-tab-${channel.id}`}
                    aria-selected={isActive}
                    aria-controls={panelId}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveChannelId(channel.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={`lk-focus-ring min-h-[44px] border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                      isActive
                        ? "border-[#CCFF00] bg-[#CCFF00] text-[#0C0E10]"
                        : "border-[#363C44] bg-[#0C0E10] text-[#A3AAB2] hover:border-[#F5F4EE] hover:text-[#F5F4EE]"
                    }`}
                  >
                    {channel.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeChannel && (
            <div
              id={panelId}
              role="tabpanel"
              aria-labelledby={`${distribution.id}-tab-${activeChannel.id}`}
              tabIndex={0}
              className="lk-focus-ring grid grid-cols-1 divide-y divide-[#24282E] lg:grid-cols-2 lg:divide-x lg:divide-y-0"
            >
              {/* Left: Copyable Generated Message (clamped, never the full wall of text) */}
              <div className="p-5">
                <p className="font-mono text-[10px] tracking-[0.08em] text-[#767E87]">
                  GENERATED TEXT // READY TO BROADCAST
                </p>
                <p
                  title={activeChannel.copyText}
                  className="mt-3 line-clamp-4 whitespace-pre-line break-words border border-[#24282E] bg-[#0C0E10] p-4 font-mono text-[12px] leading-[1.6] text-[#F5F4EE]"
                >
                  {activeChannel.copyText}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeChannel.copyText, activeChannel.id)}
                    className="lk-focus-ring min-h-[44px] border border-[#F5F4EE] bg-transparent px-4 font-mono text-[12px] font-semibold text-[#F5F4EE] transition-colors hover:bg-[#181C21]"
                  >
                    {copyLabel(activeChannel.id, "Salin", "Tersalin")}
                  </button>
                  <Link
                    href={activeChannel.deepLink}
                    className="lk-focus-ring inline-flex min-h-[44px] items-center bg-[#CCFF00] px-4 font-sans text-[13px] font-bold text-[#0C0E10] transition-colors hover:bg-[#D9FF3D]"
                  >
                    Buka Deep Link -&gt;
                  </Link>
                </div>

                <p className="mt-2 break-all font-mono text-[10px] text-[#767E87]">
                  {activeChannel.deepLink}
                </p>

                <p role="status" aria-live="polite" className="sr-only">
                  {copyFeedback
                    ? copyFeedback.ok
                      ? "Teks berhasil disalin ke clipboard."
                      : "Gagal menyalin. Clipboard tidak dapat diakses."
                    : ""}
                </p>
              </div>

              {/* Right: Context-Aware Deep-Link Storefront Greeting Preview */}
              <div className="flex flex-col justify-between p-5">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.08em] text-[#767E87]">
                    CONTEXT-AWARE DEEP-LINK GREETING
                  </p>
                  <span className="mt-3 inline-block max-w-full break-words border border-[#363C44] bg-[#0C0E10] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[#CCFF00]">
                    [ {activeChannel.contextTag} ]
                  </span>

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

                <p className="mt-4 font-mono text-[10px] text-[#767E87]">
                  [ BUYER ENTRY: 0 LOGIN // DIRECT HAGGLING ENGAGED ]
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
