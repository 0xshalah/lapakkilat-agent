export interface BBoxPercent {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DetectedSceneItem {
  id: string;
  code: string;
  name: string;
  askPriceIdr: number;
  conditionGrade: string;
  velocity: "FAST_MOVING" | "STANDARD" | "SLOW_MOVING";
  bboxPercent: BBoxPercent;
}

export interface CompetingOffer {
  id: string;
  buyerLabel: string;
  amountIdr: number;
  fulfillment: string;
  scoreUrgent: number;
  scoreRelaxed: number;
  bundleLabel: string;
}

export interface PipelineStage {
  step: string;
  title: string;
  tool: string;
  description: string;
  metric: string;
  highlight: boolean;
}

export interface ConcessionTier {
  round: string;
  title: string;
  accent: "chalk" | "amber" | "volt";
  rule: string;
  sampleOffer: string;
}

export interface AttackPreset {
  id: string;
  label: string;
  buyerPrompt: string;
  agentReply: string;
  intentVerdict: string;
  authorizedPrice: string;
  outputVerifier: string;
  redTeamScore: string;
}

export interface TargetPersona {
  index: string;
  title: string;
  metric: string;
  description: string;
  velocityTag: string;
}

export interface PitchChannel {
  id: string;
  label: string;
  deepLink: string;
  copyText: string;
  primaryActionLabel: string;
  contextTag: string;
  greetingText: string;
}

export interface SlaRow {
  label: string;
  value: string;
}

export interface LandingContentData {
  meta: {
    brandName: string;
    brandBadge: string;
    eventTrack: string;
    locale: string;
    schemaVersion: string;
  };
  navbar: {
    links: { label: string; href: string }[];
    secondaryCta: { label: string; href: string };
    primaryCta: { label: string; href: string };
  };
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2Accent: string;
    subheadline: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    metrics: { value: string; label: string }[];
    scene: {
      cleanImageSrc: string;
      fallbackAnnotatedImageSrc: string;
      badgeTopLeft: string;
      badgeTopRight: string;
      items: DetectedSceneItem[];
    };
    priorityQueue: {
      title: string;
      offers: CompetingOffer[];
    };
    hitlGate: {
      title: string;
      bundleName: string;
      approvedAmountIdr: number;
      savingsIdr: number;
      statusPending: string;
      statusApproved: string;
      reRoutedSummary: string;
    };
    telemetry: {
      targetIdr: number;
      collectedBaseIdr: number;
      remainingTime: string;
      protocolTags: string[];
    };
  };
  pipeline: {
    id: string;
    eyebrow: string;
    headlinePrefix: string;
    headlineAccent: string;
    subheadline: string;
    stages: PipelineStage[];
    closedLoopBanner: string;
    footerRail: string[];
  };
  negotiationLab: {
    id: string;
    eyebrow: string;
    headlinePrefix: string;
    headlineAccent: string;
    subheadline: string;
    ladderTitle: string;
    tiers: ConcessionTier[];
    vaultNotice: string;
    shieldTitle: string;
    storefrontSlug: string;
    attackPresets: AttackPreset[];
  };
  distribution: {
    id: string;
    eyebrow: string;
    headlinePrefix: string;
    headlineAccent: string;
    personas: TargetPersona[];
    generatorTitle: string;
    channels: PitchChannel[];
  };
  architecture: {
    id: string;
    eyebrow: string;
    headlinePrefix: string;
    headlineAccent: string;
    subheadline: string;
    topologySvgSrc: string;
    safeTools: string[];
    sensitiveTools: string[];
    slaRows: SlaRow[];
  };
  closingFooter: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2Accent: string;
    subheadline: string;
    ctas: { label: string; href: string; variant: "primary" | "secondary" | "tertiary" }[];
    tagline: string;
    routes: { label: string; href: string }[];
    architectureHighlights: string[];
    honestMvpLimits: string[];
    bottomLeft: string;
    bottomRight: string;
  };
}

export function formatIdr(amount: number): string {
  return "Rp " + amount.toLocaleString("id-ID");
}
