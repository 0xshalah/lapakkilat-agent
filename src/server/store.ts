import "server-only";

import type { ApprovedDealHandoff, PendingHitlDeal } from "@/domain/types";

/**
 * In-memory deal store for the demo. Backed by a Map pinned to globalThis so
 * hot reloads and route module re-evaluation do not drop a pending deal mid
 * demo. This is not durable: a server restart returns the seeded state only.
 */

export interface DealRecord {
  deal: PendingHitlDeal;
  /** Snapshot of items.version at deal creation, used for the optimistic lock. */
  itemVersions: Record<string, number>;
  approvedAt?: string;
  handoff?: ApprovedDealHandoff;
}

interface DealStoreGlobal {
  __lapakkilatDealStore?: Map<string, DealRecord>;
}

const scope = globalThis as unknown as DealStoreGlobal;

function dealStore(): Map<string, DealRecord> {
  if (!scope.__lapakkilatDealStore) {
    scope.__lapakkilatDealStore = new Map<string, DealRecord>();
  }
  return scope.__lapakkilatDealStore;
}

/** Highest item version in the record. Mirrors a single row lock version. */
export function currentDealVersion(record: DealRecord): number {
  const versions = Object.values(record.itemVersions);
  if (versions.length === 0) return 1;
  return Math.max(...versions);
}

export function putDeal(record: DealRecord): DealRecord {
  dealStore().set(record.deal.dealId, record);
  return record;
}

/** Inserts only when the id is unknown. Returns the record now stored. */
export function putDealIfAbsent(record: DealRecord): DealRecord {
  const existing = dealStore().get(record.deal.dealId);
  if (existing) return existing;
  return putDeal(record);
}

export function getDeal(dealId: string): DealRecord | undefined {
  return dealStore().get(dealId);
}

export function getDealVersion(dealId: string): number | undefined {
  const record = dealStore().get(dealId);
  return record ? currentDealVersion(record) : undefined;
}

export function listPendingRecords(): DealRecord[] {
  return [...dealStore().values()]
    .filter((record) => record.deal.status === "DEAL_PENDING_APPROVAL")
    .sort((a, b) => {
      const left = a.deal.createdAt ?? "";
      const right = b.deal.createdAt ?? "";
      return left.localeCompare(right);
    });
}

export function listPendingDeals(): PendingHitlDeal[] {
  return listPendingRecords().map((record) => record.deal);
}

export type ApproveDealResult =
  | { ok: true; record: DealRecord; currentVersion: number }
  | {
      ok: false;
      reason: "NOT_FOUND" | "VERSION_CONFLICT" | "NOT_PENDING";
      currentVersion: number;
    };

/**
 * Optimistic lock, the in-memory analogue of
 * `UPDATE ... WHERE id = ? AND version = ?`.
 * A stale expectedVersion never mutates state and reports the live version.
 */
export function approveDeal(dealId: string, expectedVersion: number): ApproveDealResult {
  const record = dealStore().get(dealId);
  if (!record) {
    return { ok: false, reason: "NOT_FOUND", currentVersion: 0 };
  }

  const version = currentDealVersion(record);

  if (!Number.isFinite(expectedVersion) || Math.trunc(expectedVersion) !== version) {
    return { ok: false, reason: "VERSION_CONFLICT", currentVersion: version };
  }

  if (record.deal.status !== "DEAL_PENDING_APPROVAL") {
    return { ok: false, reason: "NOT_PENDING", currentVersion: version };
  }

  const nextVersion = version + 1;
  record.deal.status = "APPROVED";
  record.approvedAt = new Date().toISOString();
  for (const itemId of Object.keys(record.itemVersions)) {
    record.itemVersions[itemId] = nextVersion;
  }

  return { ok: true, record, currentVersion: nextVersion };
}

export function attachHandoff(dealId: string, handoff: ApprovedDealHandoff): DealRecord | undefined {
  const record = dealStore().get(dealId);
  if (!record) return undefined;
  record.handoff = handoff;
  return record;
}

/**
 * Reject / return to queue. The deal leaves PENDING_HITL so it stops appearing
 * in the seller panel; the seeded storefront itself stays immutable.
 */
export function rejectDeal(dealId: string): DealRecord | undefined {
  const record = dealStore().get(dealId);
  if (!record) return undefined;
  if (record.deal.status === "DEAL_PENDING_APPROVAL") {
    record.deal.status = "REJECTED";
  }
  return record;
}

/** Test helper: drop every live deal. */
export function resetDealStore(): void {
  dealStore().clear();
}
