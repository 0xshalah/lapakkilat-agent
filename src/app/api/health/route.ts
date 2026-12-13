import { jsonResponse } from "../_lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Liveness probe for the demo environment. */
export async function GET() {
  return jsonResponse({ ok: true, mode: "in-memory-demo" });
}
