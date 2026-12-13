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
      <SaasNavbar navbar={data.navbar} />
      <main>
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
