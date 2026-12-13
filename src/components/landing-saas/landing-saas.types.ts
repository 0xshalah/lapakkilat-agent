export interface BoundingBoxPercent {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DetectedHeroItem {
  id: string;
  code: string;
  shortLabel: string;
  name: string;
  condition: string;
  displayPriceIdr: number;
  velocityTag: "FAST_MOVING" | "NORMAL" | "SLOW_MOVING";
  floorStatus: string;
  bboxPercent: BoundingBoxPercent;
}

export interface NegotiationScenario {
  id: string;
  buttonLabel: string;
  tag: string;
  buyerMessage: string;
  agentReply: string;
  trace: Array<{
    label: string;
    value: string;
    tone: "volt" | "amber" | "neutral";
  }>;
  footnote: string;
}

export interface AutoPitchChannel {
  id: string;
  label: string;
  message: string;
  previewBadge: string;
  previewMessage: string;
  primaryAction: string;
  secondaryAction: string;
}

export interface SaasLandingContent {
  meta: {
    brandName: string;
    brandBadge: string;
    title: string;
    description: string;
    eventLabel: string;
  };
  navbar: {
    links: Array<{ label: string; href: string }>;
    secondaryCta: { label: string; href: string };
    primaryCta: { label: string; href: string };
  };
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2Prefix: string;
    headlineLine2Accent: string;
    leadCopy: string;
    trustSubnote: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    previewCardHeader: { leftLabel: string; rightBadge: string };
    cleanPhotoSrc: string;
    fallbackAnnotatedSrc: string;
    detectedItems: DetectedHeroItem[];
    statBar: Array<{ id: string; icon: string; title: string; description: string }>;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: Array<{ number: string; code: string; title: string; description: string }>;
    closedLoopBanner: { label: string; text: string };
  };
  negotiation: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ladderCard: {
      title: string;
      subtitle: string;
      rounds: Array<{
        number: string;
        title: string;
        badge: string;
        tone: "neutral" | "amber" | "volt";
        description: string;
      }>;
      floorLockNote: string;
    };
    simulatorCard: {
      title: string;
      subtitle: string;
      scenarios: NegotiationScenario[];
    };
  };
  marketAndPitch: {
    eyebrow: string;
    title: string;
    subtitle: string;
    personas: Array<{ number: string; title: string; description: string }>;
    autoPitch: {
      title: string;
      subtitle: string;
      channels: AutoPitchChannel[];
    };
  };
  systemSecurity: {
    eyebrow: string;
    title: string;
    subtitle: string;
    flowSteps: Array<{ title: string; detail: string }>;
    autonomousTitle: string;
    autonomousItems: string[];
    hitlTitle: string;
    hitlItems: string[];
    slaMetrics: Array<{ label: string; value: string }>;
  };
  closingCta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  };
  footer: {
    copyright: string;
    tagline: string;
    columns: Array<{
      title: string;
      links?: Array<{ label: string; href: string }>;
      items?: string[];
    }>;
    bottomRail: string;
  };
}
