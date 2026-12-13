/**
 * Seller-side display helpers.
 *
 * The authoritative pricing engine lives in `@/domain/negotiation` and is
 * documented as server only, so it is never imported from a client component.
 * The two scoring/proposal functions below mirror that engine for render-only
 * use inside the HMAC-gated seller tree. Server responses (deal status,
 * handoff, reroute result) always win over these local previews.
 */

import type {
  CompetingBid,
  DynamicBundle,
  PaymentMethod,
  PickupSpeed,
  RankedBid,
  SellerPrivateItem,
} from "@/domain/types";

const SPEED_SCORE: Record<PickupSpeed, number> = {
  COD_1_HOUR: 1,
  TODAY: 0.72,
  NEXT_WEEK: 0.25,
};

const METHOD_SCORE: Record<PaymentMethod, number> = {
  QRIS_NOW: 1,
  COD_CASH: 0.9,
  TRANSFER: 0.65,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function safeNumber(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

function roundUpTo(value: number, step: number): number {
  return Math.ceil(value / step) * step;
}

/**
 * Time-Value Score ranking, same weights and tie-breaks as the server engine.
 * `benchmarkIdr` must come from server data (display sum), never from a bid.
 */
export function rankBids(
  bids: CompetingBid[],
  benchmarkIdr: number,
  hoursRemaining: number,
): RankedBid[] {
  const urgent = safeNumber(hoursRemaining, 999) <= 24;
  const weights = urgent
    ? { price: 0.35, speed: 0.4, method: 0.15, bundle: 0.1 }
    : { price: 0.55, speed: 0.2, method: 0.15, bundle: 0.1 };

  const benchmark =
    safeNumber(benchmarkIdr) > 0
      ? benchmarkIdr
      : Math.max(1, ...bids.map((bid) => safeNumber(bid.offerIdr, 0)));

  return bids
    .filter((bid) => bid.status !== "EXPIRED")
    .map((bid) => {
      const normalizedPrice = clamp(safeNumber(bid.offerIdr) / Math.max(1, benchmark), 0, 1);
      const speed = SPEED_SCORE[bid.pickupSpeed] ?? 0;
      const method = METHOD_SCORE[bid.paymentMethod] ?? 0;
      const bundle = bid.isBundle ? weights.bundle : 0;
      const raw =
        normalizedPrice * weights.price + speed * weights.speed + method * weights.method + bundle;
      return { ...bid, timeValueScore: Math.round(raw * 1000) / 10 };
    })
    .sort((a, b) => {
      if (b.timeValueScore !== a.timeValueScore) return b.timeValueScore - a.timeValueScore;
      if (b.offerIdr !== a.offerIdr) return b.offerIdr - a.offerIdr;
      const speed = (SPEED_SCORE[b.pickupSpeed] ?? 0) - (SPEED_SCORE[a.pickupSpeed] ?? 0);
      if (speed !== 0) return speed;
      return a.bidId.localeCompare(b.bidId);
    })
    .map((bid, index) => ({ ...bid, rank: index + 1 }));
}

/**
 * Mirrors `recalculateRemainingBundles()` for the local preview card only.
 * The apply button still goes through `onApplyReroute` when one exists.
 */
export function pickRerouteBundle(
  items: SellerPrivateItem[],
  revenueTargetIdr: number,
  collectedIdr: number,
): DynamicBundle | null {
  const revenueGapIdr = Math.max(
    0,
    safeNumber(revenueTargetIdr) - safeNumber(collectedIdr),
  );

  const eligible = items
    .filter((item) => item.status === "AVAILABLE")
    .slice()
    .sort((a, b) => {
      const order: Record<string, number> = { FAST_MOVING: 0, NORMAL: 1, SLOW_MOVING: 2 };
      return (order[a.velocityTag] ?? 1) - (order[b.velocityTag] ?? 1);
    });

  const used = new Set<string>();
  const take = (predicate: (item: SellerPrivateItem) => boolean) => {
    const found = eligible.find((item) => !used.has(item.id) && predicate(item));
    if (found) used.add(found.id);
    return found;
  };

  for (let index = 0; index < 2; index += 1) {
    const primary = take((item) => item.velocityTag === "FAST_MOVING") ?? take(() => true);
    if (!primary) break;

    const partner =
      take((item) => item.velocityTag === "SLOW_MOVING") ??
      take((item) => item.velocityTag === "NORMAL") ??
      take(() => true);
    if (!partner) {
      used.delete(primary.id);
      break;
    }

    const normalSum = primary.displayPriceIdr + partner.displayPriceIdr;
    const floorSum = primary.floorPriceIdr + partner.floorPriceIdr;

    if (floorSum * 1.05 > normalSum * 0.85) continue;

    const discountRate =
      revenueTargetIdr > 0 && revenueGapIdr / revenueTargetIdr >= 0.5 ? 0.2 : 0.15;
    const rawPrice = roundUpTo(normalSum * (1 - discountRate), 5000);
    const bundlePriceIdr = Math.max(
      roundUpTo(floorSum * 1.05, 1000),
      Math.min(rawPrice, normalSum - 5000),
    );
    const savingsIdr = normalSum - bundlePriceIdr;
    if (savingsIdr <= 0) continue;

    return {
      id: `bnd_reroute_${primary.code}_${partner.code}`,
      name: `Paket ${primary.name.split(" ")[0]} + ${partner.name.split(" ")[0]}`,
      itemIds: [primary.id, partner.id],
      bundlePriceIdr,
      normalSumIdr: normalSum,
      savingsIdr,
      status: "PROPOSED_REROUTE",
      highlight: true,
    };
  }

  return null;
}

/** 23.3 -> "23J 18M". Never returns an unrounded or NaN label. */
export function formatHoursLabel(hoursRemaining: number): string {
  if (!Number.isFinite(hoursRemaining)) return "0J 00M";
  const safe = Math.max(0, hoursRemaining);
  let hours = Math.floor(safe);
  let minutes = Math.round((safe - hours) * 60);
  if (minutes >= 60) {
    hours += 1;
    minutes = 0;
  }
  return `${hours}J ${String(minutes).padStart(2, "0")}M`;
}

/**
 * Optimistic lock version of a deal: the highest items.version across the deal
 * items. Mirrors `currentDealVersion()` in src/server/store.ts, which the
 * approve endpoint compares against before bumping every item version by one.
 */
export function dealLockVersion(items: SellerPrivateItem[], itemIds: string[]): number {
  const versions = items
    .filter((item) => itemIds.includes(item.id))
    .map((item) => (Number.isFinite(item.version) ? item.version : 1));
  if (versions.length === 0) return 1;
  return Math.max(...versions);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readJsonObject(value: unknown): Record<string, unknown> | null {
  return isRecord(value) ? value : null;
}

/** Parses a fetch body without throwing on a non-JSON error page. */
export async function readJsonBody(response: Response): Promise<Record<string, unknown> | null> {
  try {
    return readJsonObject(await response.json());
  } catch {
    return null;
  }
}
