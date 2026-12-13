import type { PendingHitlDeal } from "@/domain/types";
import { getSellerItems, getSellerSeed } from "@/server/data";
import { getDeal, putDealIfAbsent, type DealRecord } from "@/server/store";

/**
 * The seed deals live in a read only JSON import. They enter the mutable store
 * only when someone acts on them, cloned so the imported object is untouched.
 */

export function seedItemVersions(itemIds: string[]): Record<string, number> {
  const items = getSellerItems();
  const versions: Record<string, number> = {};
  for (const itemId of itemIds) {
    versions[itemId] = items.find((item) => item.id === itemId)?.version ?? 1;
  }
  return versions;
}

export function seedDealVersion(deal: PendingHitlDeal): number {
  const versions = Object.values(seedItemVersions(deal.itemIds));
  if (versions.length === 0) return 1;
  return Math.max(...versions);
}

/** Returns the live record if it exists, otherwise materialises the seeded deal. */
export function ensureSeedDeal(dealId: string): DealRecord | undefined {
  const existing = getDeal(dealId);
  if (existing) return existing;

  const seeded = getSellerSeed().pendingHitlDeals.find((deal) => deal.dealId === dealId);
  if (!seeded) return undefined;

  return putDealIfAbsent({
    deal: { ...seeded },
    itemVersions: seedItemVersions(seeded.itemIds),
  });
}
