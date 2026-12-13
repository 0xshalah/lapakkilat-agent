import type { Metadata } from "next";

import { SellerAccessGate } from "@/components/app/security/SecurityConcurrencyStates";
import { SellerHitlDashboard } from "@/components/app/seller/SellerHitlDashboard";
import { formatHoursLabel } from "@/components/app/seller/sellerHelpers";
import { formatIdr } from "@/domain/format";
import { isSellerAuthorized } from "@/server/auth";
import { getCampaign, getSellerItems, getSellerSeed } from "@/server/data";

export const metadata: Metadata = {
  title: "Seller HITL Command Center",
  description:
    "Revenue target, antrean persetujuan HITL, monitor tawar paralel, dan re-routing bundel dinamis.",
};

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
        <SellerAccessGate slug={id} action="/api/seller/session" />
      </main>
    );
  }

  const campaign = getCampaign();
  const items = getSellerItems();
  const seed = getSellerSeed();
  const pendingDeal = seed.pendingHitlDeals[0];

  if (!pendingDeal) {
    return (
      <main
        id="main-content"
        className="min-h-screen bg-[#0C0E10] text-[#F5F4EE] flex flex-col"
      >
        <header className="border-b border-[#24282E] px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#8B929A] break-all">
            / SELLER HITL COMMAND CENTER // {id}
          </span>
          <a
            href={`/s/${id}`}
            className="inline-flex items-center border border-[#24282E] hover:border-[#F5F4EE] min-h-[44px] px-3 py-1.5 font-mono text-xs text-[#F5F4EE] lk-focus-dark"
          >
            Buka Etalase /s/{id}
          </a>
        </header>
        <section className="flex-1 p-4 lg:p-6">
          <div className="border border-[#24282E] bg-[#121519] p-5 font-mono text-xs space-y-3">
            <h1 className="text-[#F5F4EE] uppercase tracking-[0.12em]">
              ANTREAN HITL KOSONG
            </h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#8B929A] lk-tabular">
              <span>
                TARGET{" "}
                <strong className="text-[#F5F4EE]">{formatIdr(campaign.revenueTargetIdr)}</strong>
              </span>
              <span>
                SISA{" "}
                <strong className="text-[#F5F4EE]">
                  {formatHoursLabel(campaign.hoursRemaining)}
                </strong>
              </span>
            </div>
            <p className="text-[#8B929A]">ETALASE PUBLIK TETAP BERJALAN</p>
            <a
              href={`/s/${id}`}
              className="inline-flex items-center bg-[#CCFF00] text-[#0C0E10] font-bold uppercase tracking-[0.08em] min-h-[44px] px-4 py-2 lk-focus-dark"
            >
              Lihat Etalase Publik
            </a>
          </div>
        </section>
      </main>
    );
  }

  // Price normalisation benchmark for the buyer ranking: the server-side
  // display sum of the pending deal, never a hardcoded constant.
  const benchmarkIdr =
    pendingDeal.displaySumIdr > 0
      ? pendingDeal.displaySumIdr
      : seed.competingBids.reduce((max, bid) => Math.max(max, bid.offerIdr), 0);

  return (
    <main id="main-content" className="min-h-screen bg-[#0C0E10] text-[#F5F4EE]">
      <SellerHitlDashboard
        slug={campaign.slug}
        revenueTargetIdr={campaign.revenueTargetIdr}
        initialCollectedIdr={campaign.collectedIdr}
        initialHoursRemaining={campaign.hoursRemaining}
        initialItems={items}
        initialPendingDeal={pendingDeal}
        initialCompetingBids={seed.competingBids}
        initialBidsBenchmarkIdr={benchmarkIdr}
        autoPitches={seed.autoPitches}
        securityAuditLogs={seed.securityAuditLogs}
        hitlApiBasePath="/api/seller/hitl"
      />
    </main>
  );
}
