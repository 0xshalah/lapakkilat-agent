"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { formatIdr } from "@/domain/format";
import type { HeroContentData } from "@/domain/types";
import { LiveBargainingProofPanels } from "./LiveBargainingProofPanels";
import { SceneDecompositionStage } from "./SceneDecompositionStage";

interface LapakKilatHeroSectionProps {
  data: HeroContentData;
}

export function LapakKilatHeroSection({ data }: LapakKilatHeroSectionProps) {
  const [hitlApproved, setHitlApproved] = useState(false);

  const collectedIdr =
    data.telemetryRail.collectedIdr +
    (hitlApproved ? data.telemetryRail.approvedDeltaIdr : 0);

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative w-full min-w-0 overflow-hidden border-b border-lk-hairline bg-lk-carbon text-lk-chalk"
    >
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 lg:grid-cols-12">
        {/* Left column: value proposition, CTA pair, hairline metric strip */}
        <div className="flex min-w-0 flex-col gap-8 border-b border-lk-hairline lg:col-span-6 lg:gap-10 lg:border-b-0 lg:border-r">
          <div className="flex flex-col px-5 pt-12 sm:px-8 lg:px-10 lg:pt-14 xl:pt-16">
            <div className="mb-6 flex items-center gap-2.5">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-lk-volt" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-lk-slate-light">
                {data.hero.eyebrow}
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-display text-[36px] font-bold leading-[1.06] tracking-[-0.03em] sm:text-[50px] lg:text-[44px] xl:text-[54px] 2xl:text-[64px]"
            >
              {data.hero.headlineLines.map((line, index) => (
                <span
                  key={`${line.text}-${index}`}
                  className={`block ${line.accent ? "text-lk-volt" : "text-lk-chalk"}`}
                >
                  {line.text}
                </span>
              ))}
            </h1>

            <p className="mt-6 max-w-[520px] font-display text-[15px] leading-[1.6] text-lk-slate-light sm:text-[17px]">
              {data.hero.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={data.hero.primaryCta.href}
                className="lk-focus-ring inline-flex min-h-[48px] items-center justify-center gap-2.5 whitespace-nowrap bg-lk-volt px-6 font-display text-[14px] font-bold text-lk-carbon transition-colors hover:bg-lk-volt-hover"
              >
                <span>{data.hero.primaryCta.label}</span>
                <span aria-hidden="true">-&gt;</span>
              </Link>
              <Link
                href={data.hero.secondaryCta.href}
                className="lk-focus-ring inline-flex min-h-[48px] items-center justify-center whitespace-nowrap border border-lk-hairline-strong bg-transparent px-6 font-display text-[14px] font-medium text-lk-chalk transition-colors hover:border-lk-chalk"
              >
                {data.hero.secondaryCta.label}
              </Link>
            </div>
          </div>

          <div className="border-t border-lk-hairline">
            <p className="px-5 pt-3.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-lk-slate">
              4/4 KRITERIA TEMA TERPENUHI
            </p>

            <div className="mt-1.5 grid grid-cols-2 lg:grid-cols-4">
              {data.hero.metrics.map((metric, index) => {
                const cellDividers = [
                  index >= 2 ? "border-t lg:border-t-0" : "",
                  index % 2 === 1 ? "border-l" : "",
                  index % 4 === 0 ? "lg:border-l-0" : "lg:border-l",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <div
                    key={metric.index}
                    className={`min-w-0 border-lk-hairline px-5 py-4 ${cellDividers}`}
                  >
                    <div className="break-words font-mono text-[9.5px] uppercase leading-[1.4] tracking-[0.08em] text-lk-slate sm:text-[10px]">
                      {metric.index}
                    </div>
                    <div className="mt-1.5 break-words font-mono text-[18px] font-semibold leading-[1.15] tabular-nums text-lk-chalk sm:text-[20px]">
                      {metric.value}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: scene decomposition stage above the live proof panels */}
        <div className="flex min-w-0 flex-col lg:col-span-6">
          <SceneDecompositionStage data={data.sceneDecomposition} />
          <LiveBargainingProofPanels
            data={data.liveProof}
            hitlApproved={hitlApproved}
            onToggleApprove={() => setHitlApproved((prev) => !prev)}
          />
        </div>
      </div>

      {/* Telemetry rail: only numbers from data, no invented claims */}
      <div className="border-t border-lk-hairline bg-lk-carbon">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-3 px-3 py-3 font-mono text-[11px] tracking-[0.06em] text-lk-slate-light sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              TARGET CUCI GUDANG:{" "}
              <strong className="font-semibold tabular-nums text-lk-chalk">
                {formatIdr(data.telemetryRail.targetIdr)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-lk-hairline-strong">
              |
            </span>
            <span>
              TERKUMPUL:{" "}
              <strong
                className={`font-semibold tabular-nums ${
                  hitlApproved ? "text-lk-volt" : "text-lk-chalk"
                }`}
              >
                {formatIdr(collectedIdr)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-lk-hairline-strong">
              |
            </span>
            <span className="tabular-nums">
              SISA WAKTU: {data.telemetryRail.remainingTime}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lk-slate">
            {data.telemetryRail.protocols.map((protocol, index) => (
              <Fragment key={protocol}>
                {index > 0 && (
                  <span aria-hidden="true" className="text-lk-hairline-strong">
                    |
                  </span>
                )}
                <span>{protocol}</span>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default LapakKilatHeroSection;
