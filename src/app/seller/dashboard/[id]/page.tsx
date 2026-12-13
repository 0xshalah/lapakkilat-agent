import type { Metadata } from "next";

import { SellerAccessGate } from "@/components/app/security/SecurityConcurrencyStates";
import { DashboardClient } from "@/components/seller-dashboard/DashboardClient";
import { isSellerAuthorized } from "@/server/auth";
import { getSellerDashboardData } from "@/server/dashboard";

export const metadata: Metadata = {
  title: "Seller SaaS Dashboard",
  description:
    "Command center penjual: KPI revenue target, persetujuan deal HITL, antrean lelang multi-pembeli, bundle re-routing, auto-pitch, dan log keamanan.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface SellerDashboardPageProps {
  params: Promise<{ id: string }>;
}

export default async function SellerDashboardPage({ params }: SellerDashboardPageProps) {
  const { id } = await params;

  let authorized = false;
  try {
    authorized = await isSellerAuthorized();
  } catch {
    // Fail closed: any auth error renders the gate, never the private data.
    authorized = false;
  }

  if (!authorized) {
    return (
      <main
        id="main-content"
        className="min-h-screen bg-[#0C0E10] text-[#F5F4EE] flex items-center justify-center p-4"
      >
        <SellerAccessGate
          slug={id}
          action="/api/seller/session"
          nextPath={`/seller/dashboard/${id}`}
        />
      </main>
    );
  }

  // Private projection: includes floorPriceIdr, so it never leaves this
  // authorized server render.
  const data = getSellerDashboardData();

  return (
    <div id="main-content">
      <DashboardClient data={data} />
    </div>
  );
}
