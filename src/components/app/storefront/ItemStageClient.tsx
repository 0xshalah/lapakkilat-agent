"use client";

import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";

import type {
  ApprovedDealHandoff,
  ConcessionEvaluation,
  DealStatus,
  DynamicBundle,
  PublicStorefrontItem,
} from "@/domain/types";
import {
  LiveBargainingStage,
  RateLimitError,
  type EvaluateTurnInput,
} from "./LiveBargainingStage";

interface ItemStageClientProps {
  storefrontSlug: string;
  storefrontTitle: string;
  codLocation: string;
  item: PublicStorefrontItem;
  partnerItem?: PublicStorefrontItem;
  activeBundle?: DynamicBundle;
}

interface NegotiateTurnResponse {
  evaluation: ConcessionEvaluation;
  dealId?: string;
}

interface DealStatusResponse {
  status: DealStatus;
  handoff?: ApprovedDealHandoff;
}

async function readRetryAfterSeconds(response: Response): Promise<number> {
  const header = response.headers.get("Retry-After");
  if (!header) return 15;

  const numeric = Number(header);
  if (Number.isFinite(numeric) && numeric >= 0) {
    return Math.max(1, Math.ceil(numeric));
  }

  const retryAt = Date.parse(header);
  if (Number.isFinite(retryAt)) {
    return Math.max(1, Math.ceil((retryAt - Date.now()) / 1000));
  }

  return 15;
}

const ERROR_LINE_MAX = 80;

/** Keeps every surfaced error to one short action line. */
function shortErrorMessage(message: string | undefined, fallback: string): string {
  const firstLine = message?.split(/\r?\n/)[0]?.trim();
  if (!firstLine) return fallback;
  if (firstLine.length <= ERROR_LINE_MAX) return firstLine;
  return `${firstLine.slice(0, ERROR_LINE_MAX - 3).trimEnd()}...`;
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string; error?: string };
    return shortErrorMessage(body.message ?? body.error, fallback);
  } catch {
    return fallback;
  }
}

/**
 * Client transport for the bargaining stage.
 *
 * POST /api/negotiate/turn
 *   body: { itemId, round, buyerOfferIdr, userMessage, buyerName, buyerPhone,
 *           pickupSpeed, paymentMethod }
 *   response: { evaluation, dealId? }
 *
 * GET /api/deals/{dealId}
 *   response: { status, handoff? }
 */
export function ItemStageClient({
  storefrontSlug,
  storefrontTitle,
  codLocation,
  item,
  partnerItem,
  activeBundle,
}: ItemStageClientProps) {
  const router = useRouter();
  const dealIdRef = useRef<string | null>(null);

  const evaluateTurn = useCallback(
    async (input: EvaluateTurnInput): Promise<NegotiateTurnResponse> => {
      const response = await fetch("/api/negotiate/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: item.id,
          round: input.round,
          buyerOfferIdr: input.buyerOfferIdr,
          userMessage: input.userMessage,
          buyerName: input.buyerName,
          buyerPhone: input.buyerPhone,
          pickupSpeed: input.pickupSpeed ?? "COD_1_HOUR",
          paymentMethod: input.paymentMethod ?? "COD_CASH",
        }),
      });

      if (response.status === 429) {
        throw new RateLimitError(await readRetryAfterSeconds(response));
      }
      if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Tawaran gagal. Coba lagi."));
      }

      const payload = (await response.json()) as Partial<NegotiateTurnResponse>;
      if (!payload.evaluation) {
        throw new Error("Server tidak mengembalikan evaluasi tawaran.");
      }

      if (payload.dealId) {
        dealIdRef.current = payload.dealId;
      }

      return { evaluation: payload.evaluation, dealId: payload.dealId };
    },
    [item.id],
  );

  const pollDeal = useCallback(async (): Promise<DealStatusResponse> => {
    const dealId = dealIdRef.current;
    if (!dealId) {
      return { status: "DEAL_PENDING_APPROVAL" };
    }

    const response = await fetch(`/api/deals/${encodeURIComponent(dealId)}`, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (response.status === 429) {
      throw new RateLimitError(await readRetryAfterSeconds(response));
    }
    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Status gagal dimuat."));
    }

    const payload = (await response.json()) as DealStatusResponse;
    return payload;
  }, []);

  return (
    <LiveBargainingStage
      storefrontSlug={storefrontSlug}
      storefrontTitle={storefrontTitle}
      codLocation={codLocation}
      item={item}
      partnerItem={partnerItem}
      activeBundle={activeBundle}
      evaluateTurn={evaluateTurn}
      onPollDeal={pollDeal}
      onBackToStorefront={() => router.push(`/s/${storefrontSlug}`)}
    />
  );
}
