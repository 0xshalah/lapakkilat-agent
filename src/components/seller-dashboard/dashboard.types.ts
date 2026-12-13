export type DashboardNavSection =
  | "overview"
  | "hitl"
  | "queue"
  | "inventory"
  | "bundles"
  | "autopitch"
  | "security";

export type SellerItemStatus = "AVAILABLE" | "DEAL_PENDING_APPROVAL" | "SOLD";
export type VelocityTag = "FAST_MOVING" | "NORMAL" | "SLOW_MOVING";
export type AutoPitchChannelKey = "wa_group" | "ig_story" | "forum";

export interface SellerInventoryItem {
  id: string;
  code: string;
  name: string;
  velocityTag: VelocityTag;
  conditionScore: number;
  displayPriceIdr: number;
  /** Strictly Seller-Private DB field. Never expose on public storefront. */
  floorPriceIdr: number;
  status: SellerItemStatus;
  version: number;
  imageSrc: string;
}

export interface HitlDealTicket {
  dealId: string;
  bookingCode: string;
  title: string;
  buyerDisplay: string;
  pickupDisplay: string;
  itemIds: string[];
  thumbnails: string[];
  agreedPriceIdr: number;
  normalPriceIdr: number;
  combinedFloorIdr: number;
  marginAboveFloorIdr: number;
  status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
}

/**
 * Optimistic lock conflict surfaced by the backend HITL approve endpoint.
 * `attemptedVersion` is what this client sent, `currentVersion` is what the
 * server actually holds now. Rendered as `LOCK vX -> vY` on the HITL card.
 */
export interface HitlLockConflict {
  attemptedVersion: number;
  currentVersion: number;
}

export interface AuctionBidRow {
  id: string;
  buyerName: string;
  offerIdr: number;
  pickupSpeed: "COD_1_HOUR" | "TODAY" | "TOMORROW" | "NEXT_WEEK";
  scheduleLabel: string;
  paymentMethod: "QRIS_NOW" | "COD_CASH" | "TRANSFER";
  isBundle: boolean;
  scoreUrgent: number;
  scoreNormal: number;
  status: "PRIORITAS" | "OUTBID" | "MENUNGGU";
}

export interface AutoPitchTemplate {
  label: string;
  copy: string;
  deepLink: string;
}

export interface SecurityAuditItem {
  id: string;
  time: string;
  event: string;
  result: string;
  severity: "blocked" | "ok" | "warn";
}

export interface SellerSaasDashboardData {
  campaign: {
    id: string;
    slug: string;
    name: string;
    breadcrumb: string;
    codLocation: string;
    revenueTargetIdr: number;
    collectedIdr: number;
    hoursRemaining: number;
    countdownLabel: string;
    sseStatus: string;
    authBadge: string;
  };
  items: SellerInventoryItem[];
  pendingHitlDeal: HitlDealTicket;
  auctionQueue: AuctionBidRow[];
  autoPitches: Record<AutoPitchChannelKey, AutoPitchTemplate>;
  securityLogs: SecurityAuditItem[];
}
