import type { NextResponse } from "next/server";

import { isSellerAuthorized } from "@/server/auth";
import { errorResponse } from "./http";

/**
 * Guard for every /api/seller route. One 401 for both "no cookie" and "bad
 * cookie": the dashboard only needs to know the gate is closed.
 */
export async function requireSeller(): Promise<NextResponse | null> {
  const authorized = await isSellerAuthorized();
  if (authorized) return null;
  return errorResponse(
    401,
    "UNAUTHORIZED",
    "Sesi penjual tidak valid. Masukkan token akses penjual.",
  );
}
