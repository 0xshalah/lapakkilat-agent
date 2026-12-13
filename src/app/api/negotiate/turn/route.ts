import { randomInt, randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";

import { maskPhone } from "@/domain/format";
import { evaluateOfferConcessionLadder, toPickupSpeed } from "@/domain/negotiation";
import type { PaymentMethod, PendingHitlDeal, PickupSpeed } from "@/domain/types";
import { getCampaign, getSellerItems } from "@/server/data";
import { checkRateLimit, sessionKey } from "@/server/rate-limit";
import { putDeal } from "@/server/store";
import { errorResponse, jsonResponse, readJsonObject } from "../../_lib/http";
import { asFiniteNumber, asString, clamp, pickEnum } from "../../_lib/parse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT = 15;
const RATE_WINDOW_MS = 60 * 1000;
const DEAL_TTL_MS = 30 * 60 * 1000;

const PICKUP_SPEEDS: readonly PickupSpeed[] = ["COD_1_HOUR", "TODAY", "NEXT_WEEK"];
const PAYMENT_METHODS: readonly PaymentMethod[] = ["COD_CASH", "QRIS_NOW", "TRANSFER"];

const PICKUP_LABELS: Record<PickupSpeed, string> = {
  COD_1_HOUR: "COD 1 Jam Lagi",
  TODAY: "COD Hari Ini",
  NEXT_WEEK: "Kirim Minggu Depan",
};

const DEFAULT_BUYER_NAME = "Pembeli Baru";
const DEFAULT_MASKED_PHONE = "0812-****-0000";

/**
 * One negotiation turn. The engine runs here, on the server, with the private
 * floor as input and never as output. ACCEPT_TO_HITL only ever produces a
 * pending deal: the agent can not sell, the seller still has to approve.
 */
export async function POST(request: NextRequest) {
  const rate = checkRateLimit(sessionKey(request), RATE_LIMIT, RATE_WINDOW_MS);
  if (!rate.ok) {
    return errorResponse(
      429,
      "RATE_LIMITED",
      "Batas 15 tawaran per menit tercapai. Tunggu sebentar lalu coba lagi.",
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  const body = await readJsonObject(request);
  if (!body) {
    return errorResponse(400, "BAD_REQUEST", "Body JSON tidak valid.");
  }

  const itemId = asString(body.itemId);
  if (!itemId) {
    return errorResponse(400, "MISSING_ITEM_ID", "itemId wajib diisi.");
  }

  const item = getSellerItems().find((candidate) => candidate.id === itemId);
  if (!item) {
    return errorResponse(404, "ITEM_NOT_FOUND", "Item tidak ditemukan di kampanye ini.");
  }

  const buyerOfferIdr = asFiniteNumber(body.buyerOfferIdr);
  if (buyerOfferIdr === undefined || buyerOfferIdr < 1) {
    return errorResponse(400, "INVALID_OFFER", "buyerOfferIdr harus angka lebih dari 0.");
  }

  const round = clamp(Math.round(asFiniteNumber(body.round) ?? 1), 1, 3);
  const campaign = getCampaign();

  const evaluation = evaluateOfferConcessionLadder({
    round,
    buyerOfferIdr,
    displayPriceIdr: item.displayPriceIdr,
    floorPriceIdr: item.floorPriceIdr,
    userMessage: asString(body.userMessage),
    hoursRemaining: campaign.hoursRemaining,
  });

  if (evaluation.decision !== "ACCEPT_TO_HITL") {
    return jsonResponse({ evaluation });
  }

  const now = new Date();
  const pickupSpeed =
    pickEnum(body.pickupSpeed, PICKUP_SPEEDS) ?? toPickupSpeed(campaign.pickupPreference);
  const paymentMethod = pickEnum(body.paymentMethod, PAYMENT_METHODS) ?? "COD_CASH";
  const buyerName = asString(body.buyerName) ?? DEFAULT_BUYER_NAME;
  const buyerPhone = asString(body.buyerPhone);
  const agreedPriceIdr = Math.round(evaluation.authorizedPriceIdr);

  const dealId = `deal_live_${randomUUID()}`;
  const bookingCode = `LK-${randomInt(1000, 10000)}-KMG`;

  const deal: PendingHitlDeal = {
    dealId,
    bookingCode,
    buyerName,
    buyerPhoneMasked: buyerPhone ? maskPhone(buyerPhone) : DEFAULT_MASKED_PHONE,
    targetLabel: item.name,
    itemIds: [item.id],
    agreedPriceIdr,
    displaySumIdr: item.displayPriceIdr,
    combinedFloorIdr: item.floorPriceIdr,
    marginAboveFloorIdr: Math.max(0, agreedPriceIdr - item.floorPriceIdr),
    pickupSpeed,
    pickupLabel: `${PICKUP_LABELS[pickupSpeed]} (${campaign.codLocation})`,
    paymentMethod,
    status: "DEAL_PENDING_APPROVAL",
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + DEAL_TTL_MS).toISOString(),
  };

  putDeal({ deal, itemVersions: { [item.id]: item.version } });

  return jsonResponse({ evaluation, dealId });
}
