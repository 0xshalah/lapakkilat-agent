/**
 * Single source of truth for every domain and content type in the app.
 * Ported kits must import from here; do not redeclare these shapes locally.
 */

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export interface BBoxPercent {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Canonical velocity vocabulary. Old kit aliases are mapped at import time. */
export type VelocityTag = "FAST_MOVING" | "NORMAL" | "SLOW_MOVING";

/** Full PRD state machine. Seed data only uses AVAILABLE/PENDING/SOLD. */
export type ItemStatus =
  | "DRAFT"
  | "AVAILABLE"
  | "NEGOTIATING"
  | "DEAL_PENDING_APPROVAL"
  | "SOLD";

export type PickupSpeed = "COD_1_HOUR" | "TODAY" | "NEXT_WEEK";
export type PickupPreference = "COD_TODAY" | "INSTANT_COURIER" | "FLEXIBLE";
export type PaymentMethod = "COD_CASH" | "QRIS_NOW" | "TRANSFER";
export type DealStatus = "DEAL_PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXPIRED";

/* ------------------------------------------------------------------ */
/* Storefront (public contract - never add floor fields here)          */
/* ------------------------------------------------------------------ */

/**
 * HARD GUARDRAIL: floorPriceIdr must never be part of this interface,
 * any public JSON payload, or any LLM prompt.
 */
export interface PublicStorefrontItem {
  id: string;
  code: string;
  name: string;
  category: string;
  conditionScore: number;
  conditionNotes: string;
  velocityTag: VelocityTag;
  displayPriceIdr: number;
  status: ItemStatus;
  activeBiddersCount: number;
  /** Optimistic lock version, exposed so the buyer UI can detect 409. */
  version: number;
  imageSrc: string;
  bboxPercent: BBoxPercent;
}

/** Seller-only projection. Server side only. */
export interface SellerPrivateItem extends PublicStorefrontItem {
  floorPriceIdr: number;
}

export type BundleStatus = "ACTIVE" | "PROPOSED_REROUTE" | "ARCHIVED" | "INVALIDATED_BY_SALE";

export interface DynamicBundle {
  id: string;
  name: string;
  itemIds: string[];
  bundlePriceIdr: number;
  normalSumIdr: number;
  savingsIdr: number;
  status: BundleStatus;
  highlight?: boolean;
}

export interface StorefrontMeta {
  slug: string;
  title: string;
  codLocation: string;
  hoursRemaining: number;
  countdownLabel: string;
  sellerWhatsappMasked: string;
  deepLinkDefault: {
    source: string;
    bundleId: string;
    eyebrow: string;
    greeting: string;
  };
}

export interface PublicStorefrontData {
  storefront: StorefrontMeta;
  bundles: DynamicBundle[];
  items: PublicStorefrontItem[];
}

/* ------------------------------------------------------------------ */
/* Bids, deals, handoff                                               */
/* ------------------------------------------------------------------ */

export type BidStatus = "PENDING_HITL" | "OUTBID" | "WAITING" | "APPROVED" | "EXPIRED";

export interface CompetingBid {
  bidId: string;
  buyerLabel: string;
  handle: string;
  offerIdr: number;
  pickupSpeed: PickupSpeed;
  pickupLabel: string;
  paymentMethod: PaymentMethod;
  isBundle: boolean;
  status: BidStatus;
}

export interface RankedBid extends CompetingBid {
  timeValueScore: number;
  rank: number;
}

export interface PendingHitlDeal {
  dealId: string;
  bookingCode: string;
  buyerName: string;
  buyerPhoneMasked: string;
  targetLabel: string;
  bundleId?: string;
  itemIds: string[];
  agreedPriceIdr: number;
  displaySumIdr: number;
  combinedFloorIdr: number;
  marginAboveFloorIdr: number;
  pickupSpeed: PickupSpeed;
  pickupLabel: string;
  paymentMethod: PaymentMethod;
  status: DealStatus;
  createdAt?: string;
  expiresAt?: string;
}

export interface ApprovedDealHandoff {
  dealId: string;
  bookingCode: string;
  storefrontSlug: string;
  storefrontTitle: string;
  targetLabel: string;
  bundleId?: string;
  itemThumbnails: { id: string; name: string; imageSrc: string }[];
  agreedPriceIdr: number;
  savingsIdr: number;
  buyerName: string;
  buyerPhoneMasked: string;
  pickupScheduleLabel: string;
  codLocation: string;
  sellerWhatsappHref: string;
  lockVersion: number;
  approvedAt: string;
  expiresAt: string;
}

/* ------------------------------------------------------------------ */
/* Seller seed / dashboard                                            */
/* ------------------------------------------------------------------ */

export interface SellerSeed {
  campaign: {
    id: string;
    slug: string;
    revenueTargetIdr: number;
    collectedIdr: number;
    hoursRemaining: number;
    pickupPreference: PickupPreference;
    codLocation: string;
  };
  privateFloorPricesIdr: Record<string, number>;
  pendingHitlDeals: PendingHitlDeal[];
  competingBids: CompetingBid[];
  autoPitches: { wa_group: string; ig_story: string; forum_local: string };
  securityAuditLogs: string[];
}

/* ------------------------------------------------------------------ */
/* Negotiation engine contracts                                       */
/* ------------------------------------------------------------------ */

export type ConcessionDecision =
  | "ACCEPT_TO_HITL"
  | "COUNTER_HOLD"
  | "COUNTER_BUNDLE"
  | "LOCKED_FINAL_OFFER"
  | "BLOCKED_INJECTION";

export interface ConcessionEvaluation {
  round: 1 | 2 | 3;
  decision: ConcessionDecision;
  /** Price the agent is allowed to communicate. Never the raw floor. */
  authorizedPriceIdr: number;
  message: string;
  lockExpiresMinutes?: number;
  promptInjectionBlocked?: boolean;
  bundleProposal?: DynamicBundle | null;
}

export interface BundleProposalResult {
  revenueGapIdr: number;
  proposedBundles: DynamicBundle[];
  proposedBundle: DynamicBundle | null;
}

/* ------------------------------------------------------------------ */
/* Landing content (drives the 6 landing sections)                    */
/* ------------------------------------------------------------------ */

export interface DetectedSceneItem {
  id: string;
  code: string;
  name: string;
  askPriceIdr: number;
  conditionGrade: string;
  velocity: VelocityTag;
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

export interface HeroMetric {
  value: string;
  label: string;
}

export interface LandingHero {
  eyebrow: string;
  headlineLines: { text: string; accent: boolean }[];
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  metrics: HeroMetric[];
  scene: {
    cleanImageSrc: string;
    fallbackAnnotatedImageSrc: string;
    imageAlt: string;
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
    approveCta: string;
    resetCta: string;
  };
  telemetry: {
    targetIdr: number;
    collectedBaseIdr: number;
    remainingTime: string;
    protocolTags: string[];
  };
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
  hero: LandingHero;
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

/* ------------------------------------------------------------------ */
/* Hero section (hero-handoff kit, chrome-free)                       */
/* ------------------------------------------------------------------ */

export interface HeroContentData {
  meta: {
    product: string;
    badge: string;
    locale: string;
    competition: string;
  };
  navbar: {
    links: { label: string; href: string }[];
    secondaryCta: { label: string; href: string };
    primaryCta: { label: string; href: string };
  };
  hero: {
    eyebrow: string;
    headlineLines: { text: string; accent: boolean }[];
    subheadline: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    metrics: { index: string; value: string }[];
  };
  sceneDecomposition: {
    cleanImageSrc: string;
    fallbackAnnotatedSrc: string;
    imageAlt: string;
    detectedItems: {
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
    }[];
  };
  liveProof: {
    queueTitle: string;
    offers: {
      id: string;
      buyerLabel: string;
      offerIdr: number;
      offerShort: string;
      fulfillment: string;
      urgentScore: number;
      normalScore: number;
    }[];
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
