import type { NextRequest } from "next/server";

import { getStorefront } from "@/server/data";
import { jsonResponse } from "../../_lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface StorefrontRouteContext {
  params: Promise<{ slug: string }>;
}

/**
 * Public storefront payload. `getStorefront` only reads the public JSON and
 * returns PublicStorefrontData, a type with no floor field at all.
 */
export async function GET(_request: NextRequest, context: StorefrontRouteContext) {
  const { slug } = await context.params;
  const storefront = getStorefront(slug);
  return jsonResponse(storefront);
}
