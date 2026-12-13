import type { NextRequest } from "next/server";

import { recalculateRemainingBundles } from "@/domain/negotiation";
import type { ApprovedDealHandoff } from "@/domain/types";
import { getSellerItems, getSellerSeed, getStorefront } from "@/server/data";
import { approveDeal, attachHandoff } from "@/server/store";
import { errorResponse, jsonResponse, readJsonObject } from "../../../../_lib/http";
import { asInteger } from "../../../../_lib/parse";
import { ensureSeedDeal } from "../../../../_lib/seed";
import { requireSeller } from "../../../../_lib/seller";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HANDOFF_TTL_MS = 30 * 60 * 1000;

interface ApproveRouteContext {
  params: Promise<{ dealId: string }>;
}

/**
 * The only place a deal can become APPROVED. Optimistic lock first, then the
 * closed loop: rebuild remaining bundles from the revenue gap after this sale.
 */
export async function POST(request: NextRequest, context: ApproveRouteContext) {
  const unauthorized = await requireSeller();
  if (unauthorized) return unauthorized;

  const { dealId } = await context.params;

  const body = await readJsonObject(request);
  if (!body) {
    return errorResponse(400, "BAD_REQUEST", "Body JSON tidak valid.");
  }

  const expectedVersion = asInteger(body.expectedVersion);
  if (expectedVersion === undefined) {
    return errorResponse(400, "MISSING_VERSION", "expectedVersion wajib diisi.");
  }

  const record = ensureSeedDeal(dealId);
  if (!record) {
    return errorResponse(404, "DEAL_NOT_FOUND", "Deal tidak ditemukan.");
  }

  const result = approveDeal(dealId, expectedVersion);
  if (!result.ok) {
    if (result.reason === "NOT_FOUND") {
      return errorResponse(404, "DEAL_NOT_FOUND", "Deal tidak ditemukan.");
    }
    return jsonResponse({ conflict: { currentVersion: result.currentVersion } }, 409);
  }

  const seed = getSellerSeed();
  const items = getSellerItems();
  const storefront = getStorefront(seed.campaign.slug).storefront;
  const deal = result.record.deal;
  const approvedAt = result.record.approvedAt ?? new Date().toISOString();

  const itemThumbnails = deal.itemIds.map((itemId) => {
    const item = items.find((candidate) => candidate.id === itemId);
    return {
      id: itemId,
      name: item?.name ?? itemId,
      imageSrc: item?.imageSrc ?? "",
    };
  });

  const handoff: ApprovedDealHandoff = {
    dealId: deal.dealId,
    bookingCode: deal.bookingCode,
    storefrontSlug: seed.campaign.slug,
    storefrontTitle: storefront.title,
    targetLabel: deal.targetLabel,
    bundleId: deal.bundleId,
    itemThumbnails,
    agreedPriceIdr: deal.agreedPriceIdr,
    savingsIdr: Math.max(0, deal.displaySumIdr - deal.agreedPriceIdr),
    buyerName: deal.buyerName,
    buyerPhoneMasked: deal.buyerPhoneMasked,
    pickupScheduleLabel: deal.pickupLabel,
    codLocation: seed.campaign.codLocation,
    sellerWhatsappHref: "https://wa.me/6281100009021",
    lockVersion: expectedVersion + 1,
    approvedAt,
    expiresAt: new Date(new Date(approvedAt).getTime() + HANDOFF_TTL_MS).toISOString(),
  };

  attachHandoff(dealId, handoff);

  const soldItemIds = new Set(deal.itemIds);
  const recalculated = recalculateRemainingBundles({
    items: items.filter((item) => !soldItemIds.has(item.id)),
    revenueTargetIdr: seed.campaign.revenueTargetIdr,
    collectedIdr: seed.campaign.collectedIdr + deal.agreedPriceIdr,
    maxBundles: 2,
  });

  return jsonResponse({ handoff, recalculated });
}
