import type { NextRequest } from "next/server";

import { SESSION_COOKIE } from "./auth";

/**
 * Sliding window rate limiter for the demo. One Map per server process, no Redis.
 * Holds the accepted timestamps of a key and prunes anything older than the window
 * on every check, so the limit is exact rather than bucketed per minute.
 */

const buckets = new Map<string, number[]>();
const SWEEP_THRESHOLD = 2048;
const SWEEP_AGE_MS = 10 * 60 * 1000;

export interface RateLimitResult {
  ok: boolean;
  retryAfterSeconds: number;
}

function sweep(now: number): void {
  if (buckets.size < SWEEP_THRESHOLD) return;
  for (const [key, hits] of buckets) {
    const last = hits[hits.length - 1];
    if (last === undefined || last <= now - SWEEP_AGE_MS) buckets.delete(key);
  }
}

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeWindow = Math.max(1, Math.floor(windowMs));
  const cutoff = now - safeWindow;

  const hits = (buckets.get(key) ?? []).filter((timestamp) => timestamp > cutoff);

  if (hits.length >= safeLimit) {
    const oldest = hits[0] ?? now;
    const retryAfterMs = oldest + safeWindow - now;
    buckets.set(key, hits);
    sweep(now);
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
    };
  }

  hits.push(now);
  buckets.set(key, hits);
  sweep(now);
  return { ok: true, retryAfterSeconds: 0 };
}

/**
 * Buyer session key: signed anonymous id cookie when present, otherwise the
 * first forwarded IP. Prefixes keep the two namespaces from colliding.
 */
export function sessionKey(request: NextRequest): string {
  const sid = request.cookies.get(SESSION_COOKIE)?.value;
  if (sid) return `sid:${sid}`;

  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    "unknown";

  return `ip:${ip}`;
}

/** Test and demo helper: forget every window. */
export function resetRateLimits(): void {
  buckets.clear();
}
