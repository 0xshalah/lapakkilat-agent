import type { NextRequest } from "next/server";

import type { ApprovedDealHandoff, DealStatus } from "@/domain/types";
import { getSellerSeed } from "@/server/data";
import { getDeal } from "@/server/store";
import { jsonResponse } from "../../_lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface DealRouteContext {
  params: Promise<{ dealId: string }>;
}

interface DealStatusPayload {
  status: DealStatus;
  handoff?: ApprovedDealHandoff;
}

/**
 * Buyer polling endpoint. The receipt only exists after the seller approved:
 * status APPROVED is set by the seller route, never by the buyer UI.
 */
export async function GET(_request: NextRequest, context: DealRouteContext) {
  const { dealId } = await context.params;
  const record = getDeal(dealId);
  const deal =
    record?.deal ?? getSellerSeed().pendingHitlDeals.find((candidate) => candidate.dealId === dealId);

  if (!deal) {
    return jsonResponse({ error: "DEAL_NOT_FOUND", message: "Deal tidak ditemukan." }, 404);
  }

  const payload: DealStatusPayload = { status: deal.status };
  if (deal.status === "APPROVED" && record?.handoff) {
    payload.handoff = record.handoff;
  }

  return jsonResponse(payload);
}
