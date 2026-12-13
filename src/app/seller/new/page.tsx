import type { Metadata } from "next";

import { SellerAccessGate } from "@/components/app/security/SecurityConcurrencyStates";
import { PublishBridge } from "@/components/app/seller/PublishBridge";
import { isSellerAuthorized } from "@/server/auth";
import { getSellerItems } from "@/server/data";

export const metadata: Metadata = {
  title: "Scene Ingestion Studio",
  description:
    "Satu foto meja menjadi katalog studio: inspeksi bounding box, isolasi floor price, dan target cuci gudang.",
};

/**
 * The studio hands private items (including floor prices) to the client, so it
 * is gated exactly like the dashboard. Anonymous visitors get the 403 form and
 * never receive a single floor field.
 */
export default async function SellerNewPage() {
  let authorized = false;
  try {
    authorized = await isSellerAuthorized();
  } catch {
    authorized = false;
  }

  if (!authorized) {
    return (
      <main
        id="main-content"
        className="flex min-h-screen items-center justify-center bg-[#0C0E10] p-4 text-[#F5F4EE]"
      >
        <SellerAccessGate
          slug="bazar-kemang"
          action="/api/seller/session"
          nextPath="/seller/new"
        />
      </main>
    );
  }

  const items = getSellerItems();

  return (
    <main id="main-content" className="min-h-screen bg-[#0C0E10] text-[#F5F4EE]">
      <PublishBridge items={items} />
    </main>
  );
}
