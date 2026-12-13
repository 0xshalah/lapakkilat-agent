"use client";

import React, { useMemo, useState } from "react";
import type { DashboardNavSection, SellerSaasDashboardData } from "./dashboard.types";
import { computeBundleReRoute, formatIdr, rankAuctionQueue } from "./dashboardEngine";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardKpiRow } from "./DashboardKpiRow";
import { HitlApprovalCard } from "./HitlApprovalCard";
import { AuctionQueueTable } from "./AuctionQueueTable";
import { IntelligenceRail } from "./IntelligenceRail";

interface SellerSaasDashboardProps {
  data: SellerSaasDashboardData;
}

export function SellerSaasDashboard({ data }: SellerSaasDashboardProps) {
  const [activeSection, setActiveSection] = useState<DashboardNavSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [urgentDeadline, setUrgentDeadline] = useState(data.campaign.hoursRemaining <= 24);
  const [collectedIdr, setCollectedIdr] = useState(data.campaign.collectedIdr);
  const [items, setItems] = useState(data.items);
  const [deal, setDeal] = useState(data.pendingHitlDeal);
  const [rerouteApplied, setRerouteApplied] = useState(false);
  const [copiedPitchToast, setCopiedPitchToast] = useState(false);

  const rankedQueue = useMemo(
    () => rankAuctionQueue(data.auctionQueue, urgentDeadline),
    [data.auctionQueue, urgentDeadline]
  );

  const availableCount = items.filter((it) => it.status === "AVAILABLE").length;
  const pendingCount = deal.status === "PENDING_APPROVAL" ? 1 : 0;

  const recommendation = useMemo(
    () =>
      computeBundleReRoute(
        items,
        data.campaign.revenueTargetIdr,
        collectedIdr,
        pendingCount > 0 ? deal.agreedPriceIdr : 0
      ),
    [items, data.campaign.revenueTargetIdr, collectedIdr, pendingCount, deal.agreedPriceIdr]
  );

  const handleApproveDeal = () => {
    if (deal.status !== "PENDING_APPROVAL") return;
    setDeal({ ...deal, status: "APPROVED" });
    setCollectedIdr((prev) => prev + deal.agreedPriceIdr);
    setItems((prev) =>
      prev.map((it) =>
        deal.itemIds.includes(it.id)
          ? { ...it, status: "SOLD", version: it.version + 1 }
          : it
      )
    );
  };

  const handleRejectDeal = () => {
    if (deal.status !== "PENDING_APPROVAL") return;
    setDeal({ ...deal, status: "REJECTED" });
    setItems((prev) =>
      prev.map((it) =>
        deal.itemIds.includes(it.id)
          ? { ...it, status: "AVAILABLE", version: it.version + 1 }
          : it
      )
    );
  };

  const handleQuickSharePitch = async () => {
    const wa = data.autoPitches.wa_group;
    try {
      await navigator.clipboard.writeText(`${wa.copy}
${wa.deepLink}`);
    } catch {
      // Safe fallback
    }
    setCopiedPitchToast(true);
    setTimeout(() => setCopiedPitchToast(false), 2000);
  };

  return (
    <div className="flex min-h-screen bg-[#0C0E10] text-[#F5F4EE] font-sans">
      {/* Slim Left SaaS Sidebar */}
      <DashboardSidebar
        campaignName={data.campaign.name}
        slug={data.campaign.slug}
        authBadge={data.campaign.authBadge}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        pendingHitlCount={pendingCount}
        activeQueueCount={rankedQueue.length}
        inventoryCount={items.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Clean Top Utility Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#24282E] px-5 py-3.5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="border border-[#24282E] px-2.5 py-1.5 font-mono text-xs text-[#F5F4EE] lg:hidden"
            >
              MENU
            </button>
            <div>
              <p className="font-mono text-[11px] text-[#8B929A]">{data.campaign.breadcrumb}</p>
              <h1 className="text-xl font-bold tracking-[-0.02em] text-[#F5F4EE]">
                {data.campaign.name}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 border border-[#24282E] bg-[#121519] px-3 py-1.5 font-mono text-xs text-[#10B981] rounded-[2px]">
              <span className="h-2 w-2 bg-[#10B981]" aria-hidden="true" />
              {data.campaign.sseStatus}
            </span>

            <button
              type="button"
              onClick={() => setUrgentDeadline((v) => !v)}
              className="lk-saas-focus border border-[#F59E0B]/50 bg-[#1B1710] px-3 py-1.5 font-mono text-xs text-[#F59E0B] rounded-[2px]"
            >
              {data.campaign.countdownLabel} ({urgentDeadline ? "Urgent <=24j" : "Normal >24j"})
            </button>

            <button
              type="button"
              onClick={handleQuickSharePitch}
              className="lk-saas-focus border border-[#363C44] hover:border-[#F5F4EE] bg-[#121519] px-3.5 py-1.5 text-xs font-medium text-[#F5F4EE] rounded-[2px]"
            >
              {copiedPitchToast ? "Auto-Pitch Tersalin [OK]" : "Sebar Auto-Pitch"}
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-5 lg:p-8 space-y-6 max-w-[1440px] w-full">
          {/* 4-Card KPI Summary Row */}
          <DashboardKpiRow
            collectedIdr={collectedIdr}
            revenueTargetIdr={data.campaign.revenueTargetIdr}
            pendingDealsCount={pendingCount}
            pendingDealValueIdr={deal.agreedPriceIdr}
            pendingMarginAboveFloorIdr={deal.marginAboveFloorIdr}
            activeBiddersCount={rankedQueue.length}
            urgentDeadline={urgentDeadline}
            availableItemsCount={availableCount}
            totalItemsCount={items.length}
            blockedInjectionCount={1}
          />

          {/* Focused Sub-View: Inventory & Private Floor Table when selected */}
          {activeSection === "inventory" ? (
            <section className="border border-[#24282E] bg-[#121519] p-5 rounded-[2px] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#F5F4EE]">
                  Inventaris &amp; Floor Price Rahasia (Seller Only)
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveSection("overview")}
                  className="font-mono text-xs text-[#CCFF00] hover:underline"
                >
                  &lt;- Kembali ke Overview
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm lk-tabular">
                  <thead>
                    <tr className="border-b border-[#24282E] text-xs text-[#8B929A]">
                      <th className="py-2.5 pr-4">Item</th>
                      <th className="py-2.5 pr-4">Velocity</th>
                      <th className="py-2.5 pr-4">Kondisi</th>
                      <th className="py-2.5 pr-4">Harga Pajang</th>
                      <th className="py-2.5 pr-4 text-[#F59E0B]">Floor Price (DB Private)</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#24282E]">
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-4 font-medium text-[#F5F4EE] flex items-center gap-3">
                          <img
                            src={item.imageSrc}
                            alt={item.name}
                            className="h-10 w-10 border border-[#24282E] bg-[#ECEAE2] object-cover"
                          />
                          <span>{item.name}</span>
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-[#8B929A]">
                          {item.velocityTag}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-[#8B929A]">
                          {item.conditionScore}%
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-[#F5F4EE]">
                          {formatIdr(item.displayPriceIdr)}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#F59E0B]">
                          [LOCKED] {formatIdr(item.floorPriceIdr)}
                        </td>
                        <td className="py-3 text-right font-mono text-xs text-[#CCFF00]">
                          {item.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            /* Default 65 / 35 Scannable SaaS Grid */
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-8 flex flex-col gap-6">
                <HitlApprovalCard
                  deal={deal}
                  onApprove={handleApproveDeal}
                  onReject={handleRejectDeal}
                />
                <AuctionQueueTable
                  rows={rankedQueue}
                  urgentDeadline={urgentDeadline}
                  onToggleUrgent={() => setUrgentDeadline((v) => !v)}
                />
              </div>

              <div className="xl:col-span-4">
                <IntelligenceRail
                  recommendation={recommendation}
                  rerouteApplied={rerouteApplied}
                  onApplyReRoute={() => setRerouteApplied(true)}
                  autoPitches={data.autoPitches}
                  securityLogs={data.securityLogs}
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default SellerSaasDashboard;
