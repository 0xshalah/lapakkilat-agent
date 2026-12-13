import type { NextRequest } from "next/server";

import type { PendingHitlDeal } from "@/domain/types";
import { getSellerSeed } from "@/server/data";
import { currentDealVersion, getDeal, listPendingRecords } from "@/server/store";
import { jsonResponse } from "../../_lib/http";
import { seedDealVersion } from "../../_lib/seed";
import { requireSeller } from "../../_lib/seller";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Pending deal plus the optimistic lock version the seller must echo back. */
interface PendingDealView extends PendingHitlDeal {
  currentVersion: number;
}

/**
 * Seller HITL queue. Seed deals come first so the demo always opens on the
 * narrative deal_8842, then live deals created by buyer turns. A seed deal that
 * the seller already acted on is skipped because the store record wins.
 */
export async function GET(_request: NextRequest) {
  const unauthorized = await requireSeller();
  if (unauthorized) return unauthorized;

  const seed = getSellerSeed();
  const seededIds = new Set(seed.pendingHitlDeals.map((deal) => deal.dealId));
  const pending: PendingDealView[] = [];

  for (const seededDeal of seed.pendingHitlDeals) {
    if (seededDeal.status !== "DEAL_PENDING_APPROVAL") continue;
    const record = getDeal(seededDeal.dealId);
    if (record) {
      if (record.deal.status !== "DEAL_PENDING_APPROVAL") continue;
      pending.push({ ...record.deal, currentVersion: currentDealVersion(record) });
      continue;
    }
    pending.push({ ...seededDeal, currentVersion: seedDealVersion(seededDeal) });
  }

  for (const record of listPendingRecords()) {
    if (seededIds.has(record.deal.dealId)) continue;
    pending.push({ ...record.deal, currentVersion: currentDealVersion(record) });
  }

  return jsonResponse({
    pendingDeals: pending,
    campaign: seed.campaign,
    competingBids: seed.competingBids,
    generatedAt: new Date().toISOString(),
  });
}
