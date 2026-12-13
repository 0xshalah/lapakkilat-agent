import "server-only";

import { DEMO_SLUG, SEED_SLUG, publicStorefront } from "@/content";
import type {
  PublicStorefrontData,
  SellerPrivateItem,
  SellerSeed,
} from "@/domain/types";
import rawSellerSeed from "@/server/seed/seller-private.id.json";

export const sellerSeed = rawSellerSeed as unknown as SellerSeed;

/**
 * Public storefront loader. The seed JSON is the only public source and it
 * never carries floor prices. Both the demo alias and the real slug resolve
 * to the same seeded bazaar so no CTA ever 404s.
 */
export function getStorefront(slug: string): PublicStorefrontData {
  const normalized = slug === DEMO_SLUG ? SEED_SLUG : slug;
  if (normalized !== publicStorefront.storefront.slug) {
    return publicStorefront;
  }
  return publicStorefront;
}

/**
 * Joins the public items with the private floor map. Server only: the caller
 * must be behind the seller HMAC gate before this data reaches a client tree.
 */
export function getSellerItems(): SellerPrivateItem[] {
  return publicStorefront.items.map((item) => ({
    ...item,
    floorPriceIdr: sellerSeed.privateFloorPricesIdr[item.id] ?? 0,
  }));
}

export function getCampaign() {
  return sellerSeed.campaign;
}

export function getSellerSeed(): SellerSeed {
  return sellerSeed;
}
