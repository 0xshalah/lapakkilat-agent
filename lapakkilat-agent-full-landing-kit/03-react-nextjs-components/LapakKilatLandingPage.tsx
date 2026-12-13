"use client";

import { useState } from "react";
import type { LandingContentData } from "./landing.types";
import { LapakKilatNavbar } from "./LapakKilatNavbar";
import { LapakKilatHeroSection } from "./LapakKilatHeroSection";
import { ClosedLoopPipelineSection } from "./ClosedLoopPipelineSection";
import { NegotiationProofLabSection } from "./NegotiationProofLabSection";
import { DistributionAutoPitchSection } from "./DistributionAutoPitchSection";
import { SystemArchitectureSection } from "./SystemArchitectureSection";
import { FinalActionFooterSection } from "./FinalActionFooterSection";

interface LapakKilatLandingPageProps {
  data: LandingContentData;
  useCleanPhotoWithInteractiveBoxes?: boolean;
}

export function LapakKilatLandingPage({
  data,
  useCleanPhotoWithInteractiveBoxes = true,
}: LapakKilatLandingPageProps) {
  const [dealApproved, setDealApproved] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-[#0C0E10] text-[#F5F4EE] antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#CCFF00] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#0C0E10]"
      >
        Lewati ke konten utama
      </a>

      <LapakKilatNavbar
        brandName={data.meta.brandName}
        brandBadge={data.meta.brandBadge}
        navbar={data.navbar}
      />

      <main id="main-content" tabIndex={-1}>
        <LapakKilatHeroSection
          hero={data.hero}
          dealApproved={dealApproved}
          onApproveDeal={() => setDealApproved(true)}
          useCleanPhotoWithInteractiveBoxes={useCleanPhotoWithInteractiveBoxes}
        />

        <ClosedLoopPipelineSection pipeline={data.pipeline} />

        <NegotiationProofLabSection lab={data.negotiationLab} />

        <DistributionAutoPitchSection distribution={data.distribution} />

        <SystemArchitectureSection architecture={data.architecture} />
      </main>

      <FinalActionFooterSection
        brandName={data.meta.brandName}
        brandBadge={data.meta.brandBadge}
        closing={data.closingFooter}
      />
    </div>
  );
}
