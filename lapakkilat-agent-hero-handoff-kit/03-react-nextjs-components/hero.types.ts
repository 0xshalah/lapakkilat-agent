export type VelocityTag = "FAST" | "NORMAL" | "SLOW";

export interface BBoxPercent {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DetectedSceneItem {
  id: string;
  code: string;
  label: string;
  fullName: string;
  displayPriceIdr: number;
  priceTag: string;
  velocityTag: VelocityTag;
  conditionScore: number;
  conditionNotes: string;
  bboxPercent: BBoxPercent;
  labelPosition: "top-left" | "bottom-right";
}

export interface QueueOfferItem {
  id: string;
  buyerLabel: string;
  offerIdr: number;
  offerShort: string;
  fulfillment: string;
  urgentScore: number;
  normalScore: number;
}

export interface HeroContentData {
  meta: {
    product: string;
    badge: string;
    locale: string;
    competition: string;
  };
  navbar: {
    links: Array<{ label: string; href: string }>;
    secondaryCta: { label: string; href: string };
    primaryCta: { label: string; href: string };
  };
  hero: {
    eyebrow: string;
    headlineLines: Array<{ text: string; accent: boolean }>;
    subheadline: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    metrics: Array<{ index: string; value: string }>;
  };
  sceneDecomposition: {
    cleanImageSrc: string;
    fallbackAnnotatedSrc: string;
    imageAlt: string;
    detectedItems: DetectedSceneItem[];
  };
  liveProof: {
    queueTitle: string;
    offers: QueueOfferItem[];
    bundleTitle: string;
    bundleFormula: string;
    initialStatus: string;
    approvedStatus: string;
    approveCta: string;
    resetCta: string;
  };
  telemetryRail: {
    targetIdr: number;
    collectedIdr: number;
    approvedDeltaIdr: number;
    remainingTime: string;
    protocols: string[];
  };
}
