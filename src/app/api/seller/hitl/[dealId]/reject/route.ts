import type { NextRequest } from "next/server";

import { rejectDeal } from "@/server/store";
import { errorResponse, jsonResponse } from "../../../../_lib/http";
import { ensureSeedDeal } from "../../../../_lib/seed";
import { requireSeller } from "../../../../_lib/seller";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RejectRouteContext {
  params: Promise<{ dealId: string }>;
}

/** Return to queue: the deal leaves PENDING_HITL, the item stays in the seed. */
export async function POST(_request: NextRequest, context: RejectRouteContext) {
  const unauthorized = await requireSeller();
  if (unauthorized) return unauthorized;

  const { dealId } = await context.params;
  const record = ensureSeedDeal(dealId);
  if (!record) {
    return errorResponse(404, "DEAL_NOT_FOUND", "Deal tidak ditemukan.");
  }

  rejectDeal(dealId);
  return jsonResponse({ ok: true });
}
