import "server-only";

import type {
  AuctionBidRow,
  AutoPitchChannelKey,
  AutoPitchTemplate,
  HitlDealTicket,
  SecurityAuditItem,
  SellerInventoryItem,
  SellerSaasDashboardData,
} from "@/components/seller-dashboard/dashboard.types";
import { rankCompetingOffers } from "@/domain/negotiation";
import type {
  BidStatus,
  ItemStatus,
  PendingHitlDeal,
  SellerPrivateItem,
} from "@/domain/types";
import { getCampaign, getSellerItems, getSellerSeed } from "@/server/data";

/**
 * Server-side mapper for the seller SaaS dashboard.
 *
 * This module is the only place where the private `SellerPrivateItem` shape
 * (which carries `floorPriceIdr`) is projected into the dashboard contract.
 * Nothing here may be imported from a public route: the page behind
 * `isSellerAuthorized()` is the only consumer.
 */

const CAMPAIGN_NAME = "Bazar Kemang";
const CAMPAIGN_BREADCRUMB = "/ KOMANDO PENJUAL";
const SSE_STATUS = "SSE SIMULASI";
const AUTH_BADGE = "HttpOnly Auth";

/** Hours (23.3) -> "Sisa 23j 18m". Never emits NaN or a negative label. */
function toCountdownLabel(hoursRemaining: number): string {
  if (!Number.isFinite(hoursRemaining)) return "Sisa 0j 00m";
  const safe = Math.max(0, hoursRemaining);
  let hours = Math.floor(safe);
  let minutes = Math.round((safe - hours) * 60);
  if (minutes >= 60) {
    hours += 1;
    minutes = 0;
  }
  return `Sisa ${hours}j ${String(minutes).padStart(2, "0")}m`;
}

/**
 * The dashboard inventory type only knows three states. Negotiating items are
 * still locked into a deal, so they collapse into DEAL_PENDING_APPROVAL; a
 * draft is treated as not-yet-listable stock.
 */
function toSellerItemStatus(status: ItemStatus): SellerInventoryItem["status"] {
  switch (status) {
    case "SOLD":
      return "SOLD";
    case "DEAL_PENDING_APPROVAL":
    case "NEGOTIATING":
      return "DEAL_PENDING_APPROVAL";
    case "AVAILABLE":
    case "DRAFT":
    default:
      return "AVAILABLE";
  }
}

function toInventoryItem(item: SellerPrivateItem): SellerInventoryItem {
  return {
    id: item.id,
    code: item.code,
    name: item.name,
    velocityTag: item.velocityTag,
    conditionScore: item.conditionScore,
    displayPriceIdr: item.displayPriceIdr,
    floorPriceIdr: item.floorPriceIdr,
    status: toSellerItemStatus(item.status),
    version: item.version,
    imageSrc: item.imageSrc,
  };
}

function toDealStatus(status: PendingHitlDeal["status"]): HitlDealTicket["status"] {
  switch (status) {
    case "APPROVED":
      return "APPROVED";
    case "REJECTED":
    case "EXPIRED":
      return "REJECTED";
    case "DEAL_PENDING_APPROVAL":
    default:
      return "PENDING_APPROVAL";
  }
}

function emptyDeal(): HitlDealTicket {
  return {
    dealId: "",
    bookingCode: "",
    title: "Tidak ada deal menunggu persetujuan",
    buyerDisplay: "-",
    pickupDisplay: "-",
    itemIds: [],
    thumbnails: [],
    agreedPriceIdr: 0,
    normalPriceIdr: 0,
    combinedFloorIdr: 0,
    marginAboveFloorIdr: 0,
    status: "REJECTED",
  };
}

function toHitlTicket(deal: PendingHitlDeal, items: SellerInventoryItem[]): HitlDealTicket {
  const thumbnails = deal.itemIds
    .map((itemId) => items.find((item) => item.id === itemId)?.imageSrc)
    .filter((src): src is string => typeof src === "string" && src.length > 0);

  return {
    dealId: deal.dealId,
    bookingCode: deal.bookingCode,
    title: deal.targetLabel,
    buyerDisplay: `${deal.buyerName} (${deal.buyerPhoneMasked})`,
    pickupDisplay: deal.pickupLabel,
    itemIds: deal.itemIds,
    thumbnails,
    agreedPriceIdr: deal.agreedPriceIdr,
    normalPriceIdr: deal.displaySumIdr,
    combinedFloorIdr: deal.combinedFloorIdr,
    marginAboveFloorIdr: deal.marginAboveFloorIdr,
    status: toDealStatus(deal.status),
  };
}

/** Only rank 1 of the seed's PENDING_HITL bid earns the PRIORITAS badge. */
const BID_STATUS_FALLBACK: Record<BidStatus, AuctionBidRow["status"]> = {
  PENDING_HITL: "MENUNGGU",
  OUTBID: "OUTBID",
  WAITING: "MENUNGGU",
  APPROVED: "MENUNGGU",
  EXPIRED: "MENUNGGU",
};

const AUTO_PITCH_META: Record<
  AutoPitchChannelKey,
  { label: string; source: string }
> = {
  wa_group: { label: "Grup WA", source: "wa_group" },
  ig_story: { label: "IG Story", source: "ig_story" },
  forum: { label: "Forum Lokal", source: "forum_local" },
};

function toAutoPitchTemplate(
  channel: AutoPitchChannelKey,
  copy: string,
  storefrontSlug: string,
): AutoPitchTemplate {
  const meta = AUTO_PITCH_META[channel];
  return {
    label: meta.label,
    copy,
    deepLink: `/s/${storefrontSlug}?src=${meta.source}`,
  };
}

/**
 * Security audit rows are seeded as plain strings. The feed is rendered newest
 * first, so the hard-coded blocked injection row is prepended to stay visible
 * above the fold instead of being truncated by the rail's 3-row slice.
 */
function toSecurityLogs(logs: string[]): SecurityAuditItem[] {
  const mapped: SecurityAuditItem[] = logs.map((log, index) => ({
    id: `sec_${String(index + 1).padStart(2, "0")}`,
    time: `01:${String(index).padStart(2, "0")}`,
    event: log,
    result: "OK",
    severity: "ok",
  }));

  const blocked: SecurityAuditItem = {
    id: "sec_blocked_injection",
    time: "01:03",
    event: "Prompt injection ditolak",
    result: "BLOCKED",
    severity: "blocked",
  };

  return [blocked, ...mapped];
}

export function getSellerDashboardData(): SellerSaasDashboardData {
  const campaign = getCampaign();
  const seed = getSellerSeed();
  const items = getSellerItems().map(toInventoryItem);

  const pendingDeal = seed.pendingHitlDeals[0];
  const pendingHitlDeal = pendingDeal ? toHitlTicket(pendingDeal, items) : emptyDeal();

  // Benchmark is the server-side display sum of the pending bundle, never a
  // buyer's own bid. With no pending deal the engine falls back to the highest
  // offer inside `rankCompetingOffers` (benchmark 0).
  const benchmarkIdr = pendingDeal?.displaySumIdr ?? 0;
  const urgentRanked = rankCompetingOffers(
    seed.competingBids,
    benchmarkIdr,
    campaign.hoursRemaining,
  );
  const normalRanked = rankCompetingOffers(seed.competingBids, benchmarkIdr, 999);

  const urgentScoreById = new Map(
    urgentRanked.map((bid) => [bid.bidId, bid.timeValueScore] as const),
  );
  const normalScoreById = new Map(
    normalRanked.map((bid) => [bid.bidId, bid.timeValueScore] as const),
  );
  const rankById = new Map(urgentRanked.map((bid) => [bid.bidId, bid.rank] as const));

  const auctionQueue: AuctionBidRow[] = seed.competingBids.map((bid) => {
    const isLeader = bid.status === "PENDING_HITL" && rankById.get(bid.bidId) === 1;
    return {
      id: bid.bidId,
      buyerName: bid.buyerLabel,
      offerIdr: bid.offerIdr,
      pickupSpeed: bid.pickupSpeed,
      scheduleLabel: bid.pickupLabel,
      paymentMethod: bid.paymentMethod,
      isBundle: bid.isBundle,
      scoreUrgent: urgentScoreById.get(bid.bidId) ?? 0,
      scoreNormal: normalScoreById.get(bid.bidId) ?? 0,
      status: isLeader ? "PRIORITAS" : BID_STATUS_FALLBACK[bid.status],
    };
  });

  return {
    campaign: {
      id: campaign.id,
      slug: campaign.slug,
      name: CAMPAIGN_NAME,
      breadcrumb: CAMPAIGN_BREADCRUMB,
      codLocation: campaign.codLocation,
      revenueTargetIdr: campaign.revenueTargetIdr,
      collectedIdr: campaign.collectedIdr,
      hoursRemaining: campaign.hoursRemaining,
      countdownLabel: toCountdownLabel(campaign.hoursRemaining),
      sseStatus: SSE_STATUS,
      authBadge: AUTH_BADGE,
    },
    items,
    pendingHitlDeal,
    auctionQueue,
    autoPitches: {
      wa_group: toAutoPitchTemplate("wa_group", seed.autoPitches.wa_group, campaign.slug),
      ig_story: toAutoPitchTemplate("ig_story", seed.autoPitches.ig_story, campaign.slug),
      forum: toAutoPitchTemplate("forum", seed.autoPitches.forum_local, campaign.slug),
    },
    securityLogs: toSecurityLogs(seed.securityAuditLogs),
  };
}
