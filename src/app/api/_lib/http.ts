import { NextResponse } from "next/server";

/**
 * Every demo API reply is cacheable for zero seconds. Buyers poll deal status
 * and the seller panel polls the queue, so any cached 200 would lie.
 */
export const NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store",
};

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: { ...NO_STORE_HEADERS, ...extraHeaders },
  });
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  extraHeaders?: Record<string, string>,
): NextResponse {
  return jsonResponse({ error: code, message }, status, extraHeaders);
}

/** Reads a JSON object body. Arrays, scalars, and malformed JSON return null. */
export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Appends no-store to a redirect response used by the seller session form. */
export function markNoStore<T extends { headers: Headers }>(response: T): T {
  response.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
  return response;
}
