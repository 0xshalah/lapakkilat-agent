"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { HeroContentData } from "./hero.types";
import { LapakKilatNavbar } from "./LapakKilatNavbar";
import { SceneDecompositionStage } from "./SceneDecompositionStage";
import { LiveBargainingProofPanels } from "./LiveBargainingProofPanels";

interface LapakKilatHeroSectionProps {
  data: HeroContentData;
  useCleanPhotoWithInteractiveBoxes?: boolean;
}

export function LapakKilatHeroSection({
  data,
  useCleanPhotoWithInteractiveBoxes = true,
}: LapakKilatHeroSectionProps) {
  const [hitlApproved, setHitlApproved] = useState(false);

  const collected =
    data.telemetryRail.collectedIdr +
    (hitlApproved ? data.telemetryRail.approvedDeltaIdr : 0);

  return (
    <div className="lk-hero-surface flex min-h-screen flex-col justify-between bg-[#0C0E10] text-[#F5F4EE]">
      <LapakKilatNavbar data={data.navbar} />

      {/* Main 2-Column Architectural Split */}
      <main id="hero-main" className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Value Proposition + CTAs + 3-Column Metrics */}
        <div className="flex flex-col justify-between border-b border-[#24282E] lg:col-span-6 lg:border-r lg:border-b-0">
          <div className="flex flex-1 flex-col justify-center px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
            {/* Sharp Technical Eyebrow */}
            <div className="mb-6 flex items-center gap-2.5">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-[#CCFF00]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A3AAB2]">
                {data.hero.eyebrow}
              </span>
            </div>

            {/* Monumental Swiss Neo-Grotesque Display Headline */}
            <h1 className="font-display text-[40px] leading-[1.06] font-bold tracking-[-0.03em] sm:text-[54px] xl:text-[64px]">
              {data.hero.headlineLines.map((line, index) => (
                <span
                  key={index}
                  className={`block ${line.accent ? "text-[#CCFF00]" : "text-[#F5F4EE]"}`}
                >
                  {line.text}
                </span>
              ))}
            </h1>

            {/* Crisp Editorial Subheadline */}
            <p className="mt-6 max-w-[560px] font-display text-[15px] leading-[1.6] text-[#A3AAB2] sm:text-[17px]">
              {data.hero.subheadline}
            </p>

            {/* Sharp Rectangular CTA Pair */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href={data.hero.primaryCta.href}
                className="lk-focus-ring inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#CCFF00] px-6 font-display text-[14px] font-bold text-[#0C0E10] transition-colors hover:bg-[#D9FF3D]"
              >
                <span>{data.hero.primaryCta.label}</span>
                <span aria-hidden="true">-&gt;</span>
              </Link>
              <Link
                href={data.hero.secondaryCta.href}
                className="lk-focus-ring inline-flex min-h-[48px] items-center justify-center border border-[#363C44] bg-transparent px-6 font-display text-[14px] font-medium text-[#F5F4EE] transition-colors hover:border-[#F5F4EE]"
              >
                {data.hero.secondaryCta.label}
              </Link>
            </div>
          </div>

          {/* 3-Column Hairline Proof Metrics Strip */}
          <div className="grid grid-cols-1 border-t border-[#24282E] sm:grid-cols-3">
            {data.hero.metrics.map((metric, idx) => (
              <div
                key={metric.index}
                className={`px-5 py-5 sm:px-6 ${
                  idx < data.hero.metrics.length - 1
                    ? "border-b border-[#24282E] sm:border-r sm:border-b-0"
                    : ""
                }`}
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#767E87]">
                  {metric.index}
                </div>
                <div className="mt-1.5 font-mono text-[15px] font-semibold text-[#F5F4EE]">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Scene Decomposition Stage + Live Bargaining Proof Panels */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <SceneDecompositionStage
            data={data.sceneDecomposition}
            useCleanPhotoWithInteractiveBoxes={useCleanPhotoWithInteractiveBoxes}
          />
          <LiveBargainingProofPanels
            data={data.liveProof}
            hitlApproved={hitlApproved}
            onToggleApprove={() => setHitlApproved((prev) => !prev)}
          />
        </div>
      </main>

      {/* Bottom 1px Hairline Telemetry Rail */}
      <footer className="w-full border-t border-[#24282E] bg-[#0C0E10]">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono text-[11px] tracking-[0.06em] text-[#A3AAB2] sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              TARGET CUCI GUDANG:{" "}
              <strong className="text-[#F5F4EE]">
                Rp {data.telemetryRail.targetIdr.toLocaleString("id-ID")}
              </strong>
            </span>
            <span className="text-[#363C44]">|</span>
            <span>
              TERKUMPUL:{" "}
              <strong className={hitlApproved ? "text-[#CCFF00]" : "text-[#F5F4EE]"}>
                Rp {collected.toLocaleString("id-ID")}
              </strong>
            </span>
            <span className="text-[#363C44]">|</span>
            <span>SISA WAKTU: {data.telemetryRail.remainingTime}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#767E87]">
            {data.telemetryRail.protocols.map((proto, idx) => (
              <React.Fragment key={proto}>
                <span>{proto}</span>
                {idx < data.telemetryRail.protocols.length - 1 && (
                  <span className="text-[#363C44]">|</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LapakKilatHeroSection;
