import type { AuctionBidRow, SellerInventoryItem } from "./dashboard.types";

export function formatIdr(amount: number): string {
  return "Rp " + Math.round(amount).toLocaleString("id-ID");
}

export interface RankedAuctionRow extends AuctionBidRow {
  rank: number;
  activeScore: number;
  computedStatus: "Prioritas" | "Outbid" | "Menunggu";
}

export function rankAuctionQueue(
  rows: AuctionBidRow[],
  urgentDeadline: boolean
): RankedAuctionRow[] {
  const sorted = [...rows]
    .map((row) => ({
      ...row,
      activeScore: urgentDeadline ? row.scoreUrgent : row.scoreNormal,
    }))
    .sort((a, b) => b.activeScore - a.activeScore);

  return sorted.map((row, idx) => {
    let computedStatus: "Prioritas" | "Outbid" | "Menunggu" = "Menunggu";
    if (idx === 0) {
      computedStatus = "Prioritas";
    } else if (idx === 1) {
      computedStatus = "Outbid";
    }
    return {
      ...row,
      rank: idx + 1,
      computedStatus,
    };
  });
}

export interface ReRouteRecommendation {
  title: string;
  bundlePriceIdr: number;
  savingsIdr: number;
  remainingGapAfterDealIdr: number;
  itemIds: string[];
}

export function computeBundleReRoute(
  items: SellerInventoryItem[],
  revenueTargetIdr: number,
  collectedIdr: number,
  pendingDealValueIdr: number
): ReRouteRecommendation | null {
  const available = items.filter((it) => it.status === "AVAILABLE");
  if (available.length < 2) return null;

  const fast = available.find((it) => it.velocityTag === "FAST_MOVING") ?? available[0];
  const partner =
    available.find((it) => it.id !== fast.id && it.velocityTag !== "FAST_MOVING") ??
    available.find((it) => it.id !== fast.id)!;

  const normalSum = fast.displayPriceIdr + partner.displayPriceIdr;
  const floorSum = fast.floorPriceIdr + partner.floorPriceIdr;
  const proposed = Math.max(floorSum + 20000, Math.round((normalSum - 30000) / 5000) * 5000);
  const savingsIdr = Math.max(10000, normalSum - proposed);
  const remainingGapAfterDealIdr = Math.max(
    0,
    revenueTargetIdr - collectedIdr - pendingDealValueIdr
  );

  return {
    title: `${fast.name.split(" ")[0]} + ${partner.name.split(" ").slice(0, 2).join(" ")}`,
    bundlePriceIdr: proposed,
    savingsIdr,
    remainingGapAfterDealIdr,
    itemIds: [fast.id, partner.id],
  };
}
