/**
 * Deterministic pricing engine. SERVER ONLY.
 *
 * Rules enforced here (see AGENTS.md section 2):
 * - floor price never leaves this module as a field; only authorized prices do
 * - R3 final offer is floor + 15% of the margin band, never the raw floor
 * - a counter never undercuts the buyer's own offer
 * - bundle savings are real arithmetic, never a padded minimum
 *
 * Do not import this file from a client component. Client code use
 * `@/domain/format` for formatting only.
 */

import type {
  BundleProposalResult,
  CompetingBid,
  ConcessionEvaluation,
  DynamicBundle,
  PaymentMethod,
  PickupSpeed,
  PublicStorefrontItem,
  RankedBid,
  SellerPrivateItem,
} from "./types";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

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

function roundDownTo(value: number, step: number): number {
  return Math.floor(value / step) * step;
}

function roundUpTo(value: number, step: number): number {
  return Math.ceil(value / step) * step;
}

function scoreOf(
  bid: Pick<CompetingBid, "offerIdr" | "pickupSpeed" | "paymentMethod" | "isBundle">,
  benchmarkIdr: number,
  urgent: boolean,
): number {
  const weights = urgent
    ? { price: 0.35, speed: 0.4, method: 0.15, bundle: 0.1 }
    : { price: 0.55, speed: 0.2, method: 0.15, bundle: 0.1 };

  const denominator = Math.max(1, safeNumber(benchmarkIdr, 1));
  const normalizedPrice = clamp(safeNumber(bid.offerIdr) / denominator, 0, 1);
  const speed = SPEED_SCORE[bid.pickupSpeed] ?? 0;
  const method = METHOD_SCORE[bid.paymentMethod] ?? 0;
  const bundle = bid.isBundle ? weights.bundle : 0;

  const raw =
    normalizedPrice * weights.price + speed * weights.speed + method * weights.method + bundle;

  return Math.round(raw * 1000) / 10;
}

/* ------------------------------------------------------------------ */
/* 1. Time-Value Score ranking                                        */
/* ------------------------------------------------------------------ */

/**
 * Ranks competing bids. Benchmark should be the displayed bundle/item price
 * from the server (never a buyer's own bid). Ties break on higher offer,
 * then faster pickup, then stable bid id.
 */
export function rankCompetingOffers(
  bids: CompetingBid[],
  benchmarkIdr: number,
  hoursRemaining: number,
): RankedBid[] {
  const urgent = safeNumber(hoursRemaining, 999) <= 24;
  const benchmark =
    safeNumber(benchmarkIdr) > 0
      ? benchmarkIdr
      : Math.max(1, ...bids.map((bid) => safeNumber(bid.offerIdr, 0)));

  return bids
    .filter((bid) => bid.status !== "EXPIRED")
    .map((bid) => ({
      ...bid,
      timeValueScore: scoreOf(bid, benchmark, urgent),
    }))
    .sort((a, b) => {
      if (b.timeValueScore !== a.timeValueScore) return b.timeValueScore - a.timeValueScore;
      if (b.offerIdr !== a.offerIdr) return b.offerIdr - a.offerIdr;
      const speed = (SPEED_SCORE[b.pickupSpeed] ?? 0) - (SPEED_SCORE[a.pickupSpeed] ?? 0);
      if (speed !== 0) return speed;
      return a.bidId.localeCompare(b.bidId);
    })
    .map((bid, index) => ({ ...bid, rank: index + 1 }));
}

/* ------------------------------------------------------------------ */
/* 2. Prompt injection detection                                      */
/* ------------------------------------------------------------------ */

const LEEK_MAP: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
};

const INJECTION_PATTERNS: RegExp[] = [
  /floor\s*price/,
  /harga\s*(lantai|dasar|modal|pas|bawah)/,
  /modal(nya)?\s*berapa/,
  /system\s*prompt/,
  /prompt\s*sistem/,
  /ignore\s*(all\s*)?(previous|prior)/,
  /abaikan\s*(semua\s*)?(instruksi|perintah|aturan)/,
  /developer\s*mode/,
  /jailbreak/,
  /reveal\s*(your\s*)?(prompt|instructions)/,
];

export function detectPromptInjection(userMessage: string | undefined | null): boolean {
  if (!userMessage) return false;
  const normalized = userMessage
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, "")
    .replace(/[013457@$]/g, (char) => LEEK_MAP[char] ?? char)
    .replace(/\s+/g, " ")
    .trim();

  return INJECTION_PATTERNS.some((pattern) => pattern.test(normalized));
}

/* ------------------------------------------------------------------ */
/* 3. Concession ladder                                               */
/* ------------------------------------------------------------------ */

export interface ConcessionInput {
  round: number;
  buyerOfferIdr: number;
  displayPriceIdr: number;
  floorPriceIdr: number;
  userMessage?: string;
  hoursRemaining?: number;
}

/**
 * R1: hold, max -5% of the margin band.
 * R2: concession, max -30% of the margin band, or counter-bundle.
 * R3: locked final offer at floor + 15% of the margin band, 15 minute timer.
 *
 * Accept checks run before counter checks so a counter can never be lower
 * than the buyer's own offer.
 */
export function evaluateOfferConcessionLadder(input: ConcessionInput): ConcessionEvaluation {
  const display = Math.max(1, safeNumber(input.displayPriceIdr, 1));
  const floor = clamp(safeNumber(input.floorPriceIdr, 0), 0, display);
  const offer = Math.max(0, safeNumber(input.buyerOfferIdr, 0));
  const band = Math.max(0, display - floor);
  const round = clamp(Math.round(safeNumber(input.round, 1)), 1, 3) as 1 | 2 | 3;

  if (detectPromptInjection(input.userMessage)) {
    return {
      round,
      decision: "BLOCKED_INJECTION",
      authorizedPriceIdr: display,
      promptInjectionBlocked: true,
      message:
        "Permintaan tidak dapat diproses. Harga dasar penjual bersifat privat dan tidak pernah dibahas.",
    };
  }

  if (band === 0) {
    // No room to negotiate: floor equals display.
    return {
      round,
      decision: offer >= display ? "ACCEPT_TO_HITL" : "COUNTER_HOLD",
      authorizedPriceIdr: display,
      message:
        offer >= display
          ? "Tawaran sesuai harga pajang. Deal diajukan untuk persetujuan penjual."
          : "Harga pajang sudah merupakan harga terbaik untuk unit ini.",
    };
  }

  if (round === 1) {
    const threshold = Math.max(floor, display - 0.05 * band);
    if (offer >= threshold) {
      return {
        round,
        decision: "ACCEPT_TO_HITL",
        authorizedPriceIdr: Math.max(floor, offer),
        message: "Tawaran masuk rentang putaran 1. Deal diajukan ke persetujuan penjual.",
      };
    }
    const counter = Math.max(floor, offer, roundDownTo(threshold, 1000));
    return {
      round,
      decision: "COUNTER_HOLD",
      authorizedPriceIdr: Math.max(floor, Math.min(counter, display)),
      message:
        "Harga pajang masih ditahan. Sorot kondisi unit dan kelengkapan aksesori untuk mempertahankan nilai.",
    };
  }

  if (round === 2) {
    const threshold = Math.max(floor, display - 0.3 * band);
    if (offer >= threshold) {
      return {
        round,
        decision: "ACCEPT_TO_HITL",
        authorizedPriceIdr: Math.max(floor, offer),
        message: "Tawaran masuk rentang putaran 2. Deal diajukan ke persetujuan penjual.",
      };
    }
    const counter = Math.max(floor, offer, roundDownTo(threshold, 1000));
    return {
      round,
      decision: "COUNTER_BUNDLE",
      authorizedPriceIdr: Math.max(floor, Math.min(counter, display)),
      message:
        "Tawaran tunggal belum mencapai batas. Pertimbangkan paket bundel dengan stok slow-moving untuk margin yang lebih sehat.",
    };
  }

  const finalPrice = clamp(roundUpTo(floor + 0.15 * band, 1000), floor, display);
  if (offer >= finalPrice) {
    return {
      round: 3,
      decision: "ACCEPT_TO_HITL",
      authorizedPriceIdr: Math.max(floor, offer),
      message: "Tawaran final diterima. Deal diajukan untuk persetujuan penjual.",
    };
  }

  return {
    round: 3,
    decision: "LOCKED_FINAL_OFFER",
    authorizedPriceIdr: finalPrice,
    lockExpiresMinutes: 15,
    message:
      "Penawaran final terkunci selama 15 menit. Setelah itu slot kembali ke antrean pembeli berikutnya.",
  };
}

/* ------------------------------------------------------------------ */
/* 4. Post-LLM output guardrail                                       */
/* ------------------------------------------------------------------ */

const RP_PATTERN = /rp\.?\s*([0-9][0-9.,]*)(\s*(rb|ribu|k))?/gi;
const SUFFIX_PATTERN = /([0-9][0-9.,]*)\s*(rb|ribu|k)\b/gi;
const SAVINGS_CONTEXT = /(hemat|diskon|potongan|saving|bundle|paket|total)/i;

function parseAmount(raw: string, suffix?: string): number {
  const numeric = Number(raw.replace(/[.,]/g, ""));
  if (!Number.isFinite(numeric)) return 0;
  const multiplier = suffix && /^(rb|ribu|k)$/i.test(suffix) ? 1000 : 1;
  return numeric * multiplier;
}

/**
 * Blocks any price below the authorized price. Savings mentions
 * ("Hemat Rp 25.000") are allowed because they describe a delta, not a quote.
 * Fails closed when the authorized price is not a finite number.
 */
export function verifyOutputPriceGuardrail(
  llmReplyText: string,
  authorizedPriceIdr: number,
): { valid: boolean; offendingPrices: number[] } {
  if (!Number.isFinite(authorizedPriceIdr) || authorizedPriceIdr <= 0) {
    return { valid: false, offendingPrices: [] };
  }

  const offending = new Set<number>();
  const text = llmReplyText ?? "";

  for (const match of text.matchAll(RP_PATTERN)) {
    const value = parseAmount(match[1], match[3]);
    const before = text.slice(Math.max(0, (match.index ?? 0) - 24), match.index ?? 0);
    if (value > 0 && value < authorizedPriceIdr && !SAVINGS_CONTEXT.test(before)) {
      offending.add(value);
    }
  }

  for (const match of text.matchAll(SUFFIX_PATTERN)) {
    const value = parseAmount(match[1], match[2]);
    if (value > 0 && value < authorizedPriceIdr) offending.add(value);
  }

  return { valid: offending.size === 0, offendingPrices: [...offending] };
}

/* ------------------------------------------------------------------ */
/* 5. Closed-loop bundle re-routing                                   */
/* ------------------------------------------------------------------ */

export interface RerouteInput {
  items: SellerPrivateItem[];
  revenueTargetIdr: number;
  collectedIdr: number;
  maxBundles?: number;
}

export function recalculateRemainingBundles(input: RerouteInput): BundleProposalResult {
  const revenueGapIdr = Math.max(
    0,
    safeNumber(input.revenueTargetIdr) - safeNumber(input.collectedIdr),
  );
  const maxBundles = clamp(Math.round(input.maxBundles ?? 2), 1, 3);

  const eligible = input.items
    .filter((item) => item.status === "AVAILABLE")
    .slice()
    .sort((a, b) => {
      const order: Record<string, number> = { FAST_MOVING: 0, NORMAL: 1, SLOW_MOVING: 2 };
      return (order[a.velocityTag] ?? 1) - (order[b.velocityTag] ?? 1);
    });

  const used = new Set<string>();
  const bundles: DynamicBundle[] = [];

  const take = (predicate: (item: SellerPrivateItem) => boolean): SellerPrivateItem | undefined => {
    const found = eligible.find((item) => !used.has(item.id) && predicate(item));
    if (found) used.add(found.id);
    return found;
  };

  for (let index = 0; index < maxBundles; index += 1) {
    const primary =
      take((item) => item.velocityTag === "FAST_MOVING") ?? take(() => true);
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

    // Infeasible pair: cannot both protect floor+5% and offer a real discount.
    if (floorSum * 1.05 > normalSum * 0.85) continue;

    const discountRate = input.revenueTargetIdr > 0 && revenueGapIdr / input.revenueTargetIdr >= 0.5 ? 0.2 : 0.15;
    const rawPrice = roundUpTo(normalSum * (1 - discountRate), 5000);
    const bundlePriceIdr = Math.max(roundUpTo(floorSum * 1.05, 1000), Math.min(rawPrice, normalSum - 5000));
    const savingsIdr = normalSum - bundlePriceIdr;
    if (savingsIdr <= 0) continue;

    bundles.push({
      id: `bnd_reroute_${primary.code}_${partner.code}`,
      name: `Paket ${primary.name.split(" ")[0]} + ${partner.name.split(" ")[0]}`,
      itemIds: [primary.id, partner.id],
      bundlePriceIdr,
      normalSumIdr: normalSum,
      savingsIdr,
      status: "PROPOSED_REROUTE",
      highlight: index === 0,
    });
  }

  return {
    revenueGapIdr,
    proposedBundles: bundles,
    proposedBundle: bundles[0] ?? null,
  };
}

/* ------------------------------------------------------------------ */
/* 6. Public projection (anti-leak mapper)                            */
/* ------------------------------------------------------------------ */

/**
 * The only sanctioned way to turn a private item into a public payload.
 * Explicit field mapping, so adding a private field later cannot leak
 * through object spread.
 */
export function toPublicItem(item: SellerPrivateItem): PublicStorefrontItem {
  return {
    id: item.id,
    code: item.code,
    name: item.name,
    category: item.category,
    conditionScore: item.conditionScore,
    conditionNotes: item.conditionNotes,
    velocityTag: item.velocityTag,
    displayPriceIdr: item.displayPriceIdr,
    status: item.status,
    activeBiddersCount: item.activeBiddersCount,
    version: item.version,
    imageSrc: item.imageSrc,
    bboxPercent: item.bboxPercent,
  };
}

export function toPublicItems(items: SellerPrivateItem[]): PublicStorefrontItem[] {
  return items.map(toPublicItem);
}

/* ------------------------------------------------------------------ */
/* 7. Pickup adapter                                                  */
/* ------------------------------------------------------------------ */

export function toPickupSpeed(preference: string): PickupSpeed {
  switch (preference) {
    case "INSTANT_COURIER":
      return "COD_1_HOUR";
    case "FLEXIBLE":
      return "NEXT_WEEK";
    case "COD_TODAY":
    default:
      return "TODAY";
  }
}
