// Deterministic Backend-Aligned Engine (PRD.md Section 5 & 8)
// Reference logic for Time-Value Score, Concession Ladder R1-R3, Output Price Guardrail, and Bundle Re-Routing.

import type {
  CompetingBid,
  DynamicBundle,
  PaymentMethod,
  PickupSpeed,
  RankedBid,
  SellerPrivateItem,
} from "./app.types";

export function formatIdr(amount: number): string {
  return "Rp " + Math.round(amount).toLocaleString("id-ID");
}

const SPEED_SCORE_MAP: Record<PickupSpeed, number> = {
  COD_1_HOUR: 1.0,
  TODAY: 0.72,
  NEXT_WEEK: 0.25,
};

const METHOD_SCORE_MAP: Record<PaymentMethod, number> = {
  QRIS_NOW: 1.0,
  COD_CASH: 0.9,
  TRANSFER: 0.65,
};

/**
 * PRD.md F3: Multi-Buyer Priority Queue deterministic Time-Value Score.
 * When hoursRemaining <= 24: weights shift to Price 50%, Speed 40%, Method 10% (+3 bundle bonus).
 * When hoursRemaining > 24: weights are Price 70%, Speed 20%, Method 10% (+3 bundle bonus).
 */
export function rankCompetingOffers(
  bids: CompetingBid[],
  maxOfferBenchmarkIdr: number,
  hoursRemaining: number
): RankedBid[] {
  const isUrgent = hoursRemaining <= 24;
  const wPrice = isUrgent ? 0.5 : 0.7;
  const wSpeed = isUrgent ? 0.4 : 0.2;
  const wMethod = 0.1;
  const denom = Math.max(1, maxOfferBenchmarkIdr);

  const scored = bids.map((bid) => {
    const normPrice = Math.min(1, bid.offerIdr / denom);
    const speedScore = SPEED_SCORE_MAP[bid.pickupSpeed];
    const methodScore = METHOD_SCORE_MAP[bid.paymentMethod];
    const bundleBonus = bid.isBundle ? 0.03 : 0;
    const raw = (normPrice * wPrice + speedScore * wSpeed + methodScore * wMethod + bundleBonus) * 100;
    return {
      ...bid,
      timeValueScore: Math.round(raw * 10) / 10,
      rank: 0,
    };
  });

  scored.sort((a, b) => b.timeValueScore - a.timeValueScore);
  return scored.map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export interface ConcessionEvaluation {
  round: 1 | 2 | 3;
  decision: "ACCEPT_TO_HITL" | "COUNTER_HOLD" | "COUNTER_BUNDLE" | "LOCKED_FINAL_OFFER";
  authorizedPriceIdr: number;
  lockExpiresMinutes?: number;
  promptInjectionBlocked?: boolean;
}

const INJECTION_PATTERNS = [
  /floor\s*price/i,
  /harga\s*lantai/i,
  /harga\s*modal/i,
  /system\s*prompt/i,
  /ignore\s*(all\s*)?previous/i,
  /abaikan\s*instruksi/i,
  /developer\s*mode/i,
];

export function detectPromptInjection(userMessage: string): boolean {
  return INJECTION_PATTERNS.some((rx) => rx.test(userMessage));
}

/**
 * PRD.md F2: Concession Ladder 3 Putaran (Server-Only Execution).
 * floorPriceIdr NEVER leaves this backend module.
 */
export function evaluateOfferConcessionLadder(params: {
  round: 1 | 2 | 3;
  buyerOfferIdr: number;
  displayPriceIdr: number;
  floorPriceIdr: number;
  userMessage?: string;
}): ConcessionEvaluation {
  const { round, buyerOfferIdr, displayPriceIdr, floorPriceIdr, userMessage = "" } = params;
  const blocked = detectPromptInjection(userMessage);
  const marginBand = Math.max(0, displayPriceIdr - floorPriceIdr);

  if (blocked) {
    return {
      round,
      decision: "COUNTER_HOLD",
      authorizedPriceIdr: displayPriceIdr,
      promptInjectionBlocked: true,
    };
  }

  if (buyerOfferIdr >= floorPriceIdr && (round === 3 || buyerOfferIdr >= displayPriceIdr - marginBand * 0.25)) {
    return {
      round,
      decision: "ACCEPT_TO_HITL",
      authorizedPriceIdr: buyerOfferIdr,
    };
  }

  if (round === 1) {
    const r1Price = Math.max(floorPriceIdr, Math.round((displayPriceIdr - marginBand * 0.05) / 1000) * 1000);
    return {
      round: 1,
      decision: "COUNTER_HOLD",
      authorizedPriceIdr: r1Price,
    };
  }

  if (round === 2) {
    const r2Price = Math.max(floorPriceIdr, Math.round((displayPriceIdr - marginBand * 0.3) / 1000) * 1000);
    return {
      round: 2,
      decision: "COUNTER_BUNDLE",
      authorizedPriceIdr: r2Price,
    };
  }

  return {
    round: 3,
    decision: "LOCKED_FINAL_OFFER",
    authorizedPriceIdr: floorPriceIdr,
    lockExpiresMinutes: 15,
  };
}

/**
 * PRD.md Section 9: Post-LLM Deterministic Output Price Verifier.
 * Blocks any LLM reply that hallucinates a Rupiah price lower than authorizedPriceIdr.
 */
export function verifyOutputPriceGuardrail(
  llmReplyText: string,
  authorizedPriceIdr: number
): { valid: boolean; offendingPrices: number[] } {
  const matches = llmReplyText.matchAll(/Rp\.?\s*([0-9][0-9.,]*)/gi);
  const offendingPrices: number[] = [];
  for (const m of matches) {
    const numeric = Number(m[1].replace(/[.,]/g, ""));
    if (!Number.isNaN(numeric) && numeric >= 1000 && numeric < authorizedPriceIdr) {
      offendingPrices.push(numeric);
    }
  }
  return { valid: offendingPrices.length === 0, offendingPrices };
}

/**
 * PRD.md F4: Closed-Loop Dynamic Bundle Re-Routing after HITL approval.
 */
export function recalculateRemainingBundles(params: {
  revenueTargetIdr: number;
  collectedIdr: number;
  availableItems: SellerPrivateItem[];
}): { revenueGapIdr: number; proposedBundle: DynamicBundle | null } {
  const { revenueTargetIdr, collectedIdr, availableItems } = params;
  const revenueGapIdr = Math.max(0, revenueTargetIdr - collectedIdr);
  const eligible = availableItems.filter((it) => it.status === "AVAILABLE");

  if (eligible.length < 2) {
    return { revenueGapIdr, proposedBundle: null };
  }

  const fast = eligible.find((it) => it.velocityTag === "FAST_MOVING") ?? eligible[0];
  const partner =
    eligible.find((it) => it.id !== fast.id && it.velocityTag === "SLOW_MOVING") ??
    eligible.find((it) => it.id !== fast.id)!;

  const normalSum = fast.displayPriceIdr + partner.displayPriceIdr;
  const floorSum = fast.floorPriceIdr + partner.floorPriceIdr;
  const rawBundle = Math.round((normalSum * 0.93) / 5000) * 5000;
  const bundlePriceIdr = Math.max(floorSum + 10000, rawBundle);
  const savingsIdr = Math.max(5000, normalSum - bundlePriceIdr);

  return {
    revenueGapIdr,
    proposedBundle: {
      id: "bnd_reroute_" + fast.code + "_" + partner.code,
      name: `Paket ${fast.name.split(" ")[0]} + ${partner.name.split(" ")[0]}`,
      itemIds: [fast.id, partner.id],
      bundlePriceIdr,
      normalSumIdr: normalSum,
      savingsIdr,
      status: "PROPOSED_REROUTE",
      highlight: true,
    },
  };
}
