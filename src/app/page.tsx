import type { Metadata } from "next";

import { ClosedLoopPipelineSection } from "@/components/landing/ClosedLoopPipelineSection";
import { DistributionAutoPitchSection } from "@/components/landing/DistributionAutoPitchSection";
import { FinalActionFooterSection } from "@/components/landing/FinalActionFooterSection";
import { NegotiationProofLabSection } from "@/components/landing/NegotiationProofLabSection";
import { SystemArchitectureSection } from "@/components/landing/SystemArchitectureSection";
import { LapakKilatHeroSection } from "@/components/hero/LapakKilatHeroSection";
import { LapakKilatNavbar } from "@/components/hero/LapakKilatNavbar";
import { heroContent, landingContent } from "@/content";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-lk-carbon text-lk-chalk">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-lk-volt focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-lk-carbon"
      >
        Lewati ke konten utama
      </a>

      <LapakKilatNavbar
        data={heroContent.navbar}
        brandName={heroContent.meta.product}
        brandBadge={heroContent.meta.badge}
      />

      <main id="main-content" tabIndex={-1}>
        <LapakKilatHeroSection data={heroContent} />
        <ClosedLoopPipelineSection pipeline={landingContent.pipeline} />
        <NegotiationProofLabSection lab={landingContent.negotiationLab} />
        <DistributionAutoPitchSection distribution={landingContent.distribution} />
        <SystemArchitectureSection architecture={landingContent.architecture} />
      </main>

      <FinalActionFooterSection
        closing={landingContent.closingFooter}
        brandName={landingContent.meta.brandName}
        brandBadge={landingContent.meta.brandBadge}
      />
    </div>
  );
}
