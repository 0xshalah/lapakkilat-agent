"use client";

import Link from "next/link";
import { formatIdr, type LandingContentData } from "./landing.types";
import { SceneDecompositionStage } from "./SceneDecompositionStage";
import { LiveBargainingProofPanels } from "./LiveBargainingProofPanels";

interface LapakKilatHeroSectionProps {
  hero: LandingContentData["hero"];
  dealApproved: boolean;
  onApproveDeal: () => void;
  useCleanPhotoWithInteractiveBoxes?: boolean;
}

export function LapakKilatHeroSection({
  hero,
  dealApproved,
  onApproveDeal,
  useCleanPhotoWithInteractiveBoxes = true,
}: LapakKilatHeroSectionProps) {
  const collectedAmount = dealApproved
    ? hero.telemetry.collectedBaseIdr + hero.hitlGate.approvedAmountIdr
    : hero.telemetry.collectedBaseIdr;

  return (
    <section aria-labelledby="hero-heading" className="lk-grid-bg border-b border-[#24282E]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-4 py-10 sm:px-8 lg:grid-cols-12 lg:py-14">
        {/* Left Column: Value Proposition + Metrics */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A3AAB2]">
              <span className="inline-block h-2 w-2 bg-[#CCFF00]" aria-hidden="true" />
              {hero.eyebrow}
            </p>

            <h1
              id="hero-heading"
              className="mt-4 font-display text-[38px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#F5F4EE] sm:text-[48px] xl:text-[54px]"
            >
              {hero.headlineLine1}
              <span className="mt-1 block text-[#CCFF00]">{hero.headlineLine2Accent}</span>
            </h1>

            <p className="mt-5 max-w-[52ch] font-sans text-[15px] leading-[1.6] text-[#A3AAB2] sm:text-[16px]">
              {hero.subheadline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={hero.primaryCta.href}
                className="lk-focus-ring inline-flex min-h-[46px] items-center bg-[#CCFF00] px-5 font-sans text-[14px] font-bold text-[#0C0E10] transition-colors hover:bg-[#D9FF3D] rounded-[2px]"
              >
                {hero.primaryCta.label}
              </Link>
              <Link
                href={hero.secondaryCta.href}
                className="lk-focus-ring inline-flex min-h-[46px] items-center border border-[#F5F4EE] bg-transparent px-5 font-sans text-[14px] font-semibold text-[#F5F4EE] transition-colors hover:bg-[#181C21] rounded-[2px]"
              >
                {hero.secondaryCta.label}
              </Link>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-1 border-t border-[#24282E] pt-5 sm:grid-cols-3 sm:gap-4">
            {hero.metrics.map((m) => (
              <div key={m.label} className="border-b border-[#24282E] py-2.5 sm:border-b-0 sm:py-0">
                <dt className="font-mono text-[10px] tracking-[0.08em] text-[#8B929A]">
                  {m.label}
                </dt>
                <dd className="mt-1 font-display text-[18px] font-bold text-[#F5F4EE]">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right Column: Live Scene Decomposition + Proof Panels */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <SceneDecompositionStage
            cleanImageSrc={hero.scene.cleanImageSrc}
            fallbackAnnotatedImageSrc={hero.scene.fallbackAnnotatedImageSrc}
            badgeTopLeft={hero.scene.badgeTopLeft}
            badgeTopRight={hero.scene.badgeTopRight}
            items={hero.scene.items}
            useCleanPhotoWithInteractiveBoxes={useCleanPhotoWithInteractiveBoxes}
          />
          <LiveBargainingProofPanels
            priorityQueue={hero.priorityQueue}
            hitlGate={hero.hitlGate}
            dealApproved={dealApproved}
            onApproveDeal={onApproveDeal}
          />
        </div>
      </div>

      {/* Bottom Telemetry Rail */}
      <div className="border-t border-[#24282E] bg-[#0C0E10]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono text-[11px] sm:px-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#A3AAB2]">
            <span>TARGET CUCI GUDANG: {formatIdr(hero.telemetry.targetIdr)}</span>
            <span className="text-[#363C44]">|</span>
            <span className="font-semibold text-[#CCFF00]">
              TERKUMPUL: {formatIdr(collectedAmount)}
            </span>
            <span className="text-[#363C44]">|</span>
            <span>SISA WAKTU: {hero.telemetry.remainingTime}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#8B929A]">
            {hero.telemetry.protocolTags.map((tag, idx) => (
              <span key={tag} className="inline-flex items-center gap-3">
                {idx > 0 && <span className="text-[#363C44]">|</span>}
                <span>{tag}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
