import { NextResponse, type NextRequest } from "next/server";

import {
  SELLER_COOKIE,
  createSellerSessionValue,
  sellerCookieOptions,
  verifySellerToken,
} from "@/server/auth";
import { markNoStore } from "../../_lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_DESTINATION = "/seller/dashboard/bazar-kemang";

/** Only same origin absolute paths. Protocol relative and backslash tricks bail out. */
function normaliseNext(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return DEFAULT_DESTINATION;
  const raw = value.trim();
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return DEFAULT_DESTINATION;
  }
  return raw;
}

/**
 * Seller gate form target. Success sets the signed HttpOnly cookie and bounces
 * to the dashboard with 303 so the browser re-issues a GET. Failure bounces back
 * with ?error=1 and no cookie.
 */
export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    const url = new URL(DEFAULT_DESTINATION, request.url);
    url.searchParams.set("error", "1");
    return markNoStore(NextResponse.redirect(url, 303));
  }

  const destination = normaliseNext(form.get("next"));
  const token = form.get("token");
  const url = new URL(destination, request.url);

  if (typeof token !== "string" || !verifySellerToken(token)) {
    url.searchParams.set("error", "1");
    return markNoStore(NextResponse.redirect(url, 303));
  }

  const response = NextResponse.redirect(url, 303);
  response.cookies.set(SELLER_COOKIE, createSellerSessionValue(), sellerCookieOptions);
  return markNoStore(response);
}
