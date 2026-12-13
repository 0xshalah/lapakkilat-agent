// Strict Public vs Seller-Private Type Separation (Zero-Trust Pricing Isolation)

export type ItemStatus =
  | "AVAILABLE"
  | "DEAL_PENDING_APPROVAL"
  | "SOLD";

export type VelocityTag = "FAST_MOVING" | "NORMAL" | "SLOW_MOVING";

export type PickupSpeed = "COD_1_HOUR" | "TODAY" | "NEXT_WEEK";
export type PaymentMethod = "COD_CASH" | "QRIS_NOW" | "TRANSFER";

export interface BBoxPercent {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * PUBLIC item contract for /s/[slug] and /s/[slug]/item/[id].
 * HARD GUARDRAIL: Never add floorPriceIdr or margin fields to this interface.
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
  version: number;
  imageSrc: string;
  bboxPercent: BBoxPercent;
}

/**
 * SELLER-ONLY item contract for /seller/new and /seller/dashboard/[id].
 * Protected behind signed HttpOnly HMAC cookie (/api/seller/*).
 */
export interface SellerPrivateItem extends PublicStorefrontItem {
  floorPriceIdr: number;
}

export interface DynamicBundle {
  id: string;
  name: string;
  itemIds: string[];
  bundlePriceIdr: number;
  normalSumIdr: number;
  savingsIdr: number;
  status: "ACTIVE" | "PROPOSED_REROUTE" | "ARCHIVED";
  highlight?: boolean;
}

export interface PublicStorefrontData {
  storefront: {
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
  };
  bundles: DynamicBundle[];
  items: PublicStorefrontItem[];
}

export interface PendingHitlDeal {
  dealId: string;
  bookingCode: string;
  buyerName: string;
  buyerPhoneMasked: string;
  targetLabel: string;
  itemIds: string[];
  agreedPriceIdr: number;
  displaySumIdr: number;
  combinedFloorIdr: number;
  marginAboveFloorIdr: number;
  pickupSpeed: PickupSpeed;
  pickupLabel: string;
  paymentMethod: PaymentMethod;
  status: "DEAL_PENDING_APPROVAL" | "APPROVED" | "REJECTED";
}

export interface CompetingBid {
  bidId: string;
  buyerLabel: string;
  handle: string;
  offerIdr: number;
  pickupSpeed: PickupSpeed;
  pickupLabel: string;
  paymentMethod: PaymentMethod;
  isBundle: boolean;
  status: "PENDING_HITL" | "OUTBID" | "WAITING" | "APPROVED";
}

export interface RankedBid extends CompetingBid {
  timeValueScore: number;
  rank: number;
}

export interface ApprovedDealHandoff {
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
}
