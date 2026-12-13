import { SaasNavbar } from "./SaasNavbar";
import { SaasHeroSection } from "./SaasHeroSection";
import { SaasHowItWorksSection } from "./SaasHowItWorksSection";
import { SaasNegotiationSection } from "./SaasNegotiationSection";
import { SaasMarketAndPitchSection } from "./SaasMarketAndPitchSection";
import { SaasSystemSecuritySection } from "./SaasSystemSecuritySection";
import { SaasFinalCtaFooter } from "./SaasFinalCtaFooter";
import type { SaasLandingContent } from "./landing-saas.types";

interface LapakKilatSaasLandingPageProps {
  data: SaasLandingContent;
  useCleanPhotoWithInteractiveBoxes?: boolean;
}

export function LapakKilatSaasLandingPage({
  data,
  useCleanPhotoWithInteractiveBoxes = true,
}: LapakKilatSaasLandingPageProps) {
  return (
    <div className="min-h-screen bg-[#0C0E10] text-[#F5F4EE]">
      <a
        href="#main-content"
        className="lk-focus sr-only min-h-[44px] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:items-center focus:bg-[#CCFF00] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-[#0C0E10]"
      >
        Lewati ke konten utama
      </a>

      <SaasNavbar navbar={data.navbar} />
      <main id="main-content" tabIndex={-1}>
        <SaasHeroSection
          hero={data.hero}
          useCleanPhotoWithInteractiveBoxes={useCleanPhotoWithInteractiveBoxes}
        />
        <SaasHowItWorksSection data={data.howItWorks} />
        <SaasNegotiationSection data={data.negotiation} />
        <SaasMarketAndPitchSection data={data.marketAndPitch} />
        <SaasSystemSecuritySection data={data.systemSecurity} />
      </main>
      <SaasFinalCtaFooter closingCta={data.closingCta} footer={data.footer} />
    </div>
  );
}
