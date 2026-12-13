import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Seller auth for the demo. The gate is a single shared magic token, signed with
 * HMAC-SHA256 so the cookie value cannot be guessed even if the token leaks into
 * a screen recording. No user table, no session store, no database.
 */

export const SELLER_COOKIE = "lk_seller";
export const SESSION_COOKIE = "lk_sid";

const SELLER_SECRET = process.env.SELLER_SECRET ?? "lapakkilat-dev-secret";
export const SELLER_MAGIC_TOKEN = process.env.SELLER_MAGIC_TOKEN ?? "lapakkilat-demo";

const EIGHT_HOURS_SECONDS = 8 * 60 * 60;

/** Signed cookie payload. Deterministic for a given token and secret. */
export function signToken(token: string): string {
  return createHmac("sha256", SELLER_SECRET).update(token).digest("hex");
}

/** Constants are compared in constant time to avoid length and prefix oracles. */
function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, "utf8");
  const bufferB = Buffer.from(b, "utf8");
  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

/** Value the seller session route writes into the HttpOnly cookie. */
export function createSellerSessionValue(): string {
  return signToken(SELLER_MAGIC_TOKEN);
}

/** Verifies the plaintext gate token typed by the seller. */
export function verifySellerToken(token: string | null | undefined): boolean {
  if (!token) return false;
  return safeEqual(token, SELLER_MAGIC_TOKEN);
}

/** Reads the signed seller cookie. Missing or tampered values fail closed. */
export async function isSellerAuthorized(): Promise<boolean> {
  const jar = await cookies();
  const value = jar.get(SELLER_COOKIE)?.value;
  if (!value) return false;
  return safeEqual(value, createSellerSessionValue());
}

export const sellerCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: EIGHT_HOURS_SECONDS,
} as const;
