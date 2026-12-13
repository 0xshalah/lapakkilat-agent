"use client";

import { useCallback } from "react";

import { SellerSaasDashboard } from "@/components/seller-dashboard/SellerSaasDashboard";
import type { SellerSaasDashboardData } from "@/components/seller-dashboard/dashboard.types";

export interface DashboardClientProps {
  data: SellerSaasDashboardData;
}

export interface ApproveDealResult {
  ok: boolean;
  conflict?: { currentVersion: number };
}

export interface RejectDealResult {
  ok: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Parses a response body without throwing on a non-JSON error page. */
async function readJsonBody(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await response.json();
    return isRecord(body) ? body : null;
  } catch {
    return null;
  }
}

function readConflict(body: Record<string, unknown> | null): { currentVersion: number } | undefined {
  if (!body || !isRecord(body.conflict)) return undefined;
  const currentVersion = body.conflict.currentVersion;
  if (typeof currentVersion !== "number" || !Number.isFinite(currentVersion)) return undefined;
  return { currentVersion };
}

/**
 * HTTP bridge for the SaaS dashboard. Approval keeps the optimistic lock: the
 * server compares `expectedVersion` and answers 409 with the live version.
 * Every failure path resolves to `{ ok: false }` so the client UI never throws.
 */
export function DashboardClient({ data }: DashboardClientProps) {
  const onApproveDeal = useCallback(
    async (dealId: string, expectedVersion: number): Promise<ApproveDealResult> => {
      try {
        const response = await fetch(
          `/api/seller/hitl/${encodeURIComponent(dealId)}/approve`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ expectedVersion }),
          },
        );

        const body = await readJsonBody(response);

        if (response.status === 409) {
          return { ok: false, conflict: readConflict(body) };
        }

        if (!response.ok) return { ok: false };
        return { ok: body?.ok !== false };
      } catch {
        return { ok: false };
      }
    },
    [],
  );

  const onRejectDeal = useCallback(async (dealId: string): Promise<RejectDealResult> => {
    try {
      const response = await fetch(`/api/seller/hitl/${encodeURIComponent(dealId)}/reject`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      const body = await readJsonBody(response);
      if (!response.ok) return { ok: false };
      return { ok: body?.ok !== false };
    } catch {
      return { ok: false };
    }
  }, []);

  return (
    <SellerSaasDashboard
      data={data}
      onApproveDeal={onApproveDeal}
      onRejectDeal={onRejectDeal}
    />
  );
}

export default DashboardClient;
