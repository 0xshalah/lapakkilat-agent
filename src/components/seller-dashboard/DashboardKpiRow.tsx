"use client";

import React from "react";
import { formatIdr } from "./dashboardEngine";

interface DashboardKpiRowProps {
  collectedIdr: number;
  revenueTargetIdr: number;
  pendingDealsCount: number;
  pendingDealValueIdr: number;
  pendingMarginAboveFloorIdr: number;
  activeBiddersCount: number;
  urgentDeadline: boolean;
  availableItemsCount: number;
  totalItemsCount: number;
  blockedInjectionCount: number;
}

export function DashboardKpiRow({
  collectedIdr,
  revenueTargetIdr,
  pendingDealsCount,
  pendingDealValueIdr,
  pendingMarginAboveFloorIdr,
  activeBiddersCount,
  urgentDeadline,
  availableItemsCount,
  totalItemsCount,
  blockedInjectionCount,
}: DashboardKpiRowProps) {
  const pct = Math.min(100, Math.round((collectedIdr / Math.max(1, revenueTargetIdr)) * 100));
  const gapIdr = Math.max(0, revenueTargetIdr - collectedIdr);

  return (
    <section
      aria-label="Ringkasan KPI Kampanye"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Card 1: Dana Terkumpul */}
      <article className="border border-[#24282E] bg-[#121519] p-5 rounded-[2px] flex flex-col justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#8B929A]">Dana Terkumpul</p>
          <p className="mt-2 text-2xl font-sans font-bold tracking-[-0.02em] text-[#F5F4EE] lk-tabular">
            {formatIdr(collectedIdr)}
          </p>
          <p className="mt-1 font-mono text-xs text-[#8B929A] lk-tabular">
            / {formatIdr(revenueTargetIdr)} ({pct}%)
          </p>
        </div>
        <div className="space-y-2">
          <div
            className="h-1.5 w-full bg-[#24282E]"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progres dana terkumpul"
          >
            <div className="h-full bg-[#CCFF00] transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="font-mono text-xs text-[#8B929A] lk-tabular">Gap: {formatIdr(gapIdr)}</p>
        </div>
      </article>

      {/* Card 2: Menunggu Persetujuan (HITL) */}
      <article className="border border-[#24282E] bg-[#121519] p-5 rounded-[2px] flex flex-col justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#8B929A]">Menunggu Persetujuan</p>
          <p
            className={`mt-2 text-2xl font-sans font-bold tracking-[-0.02em] lk-tabular ${
              pendingDealsCount > 0 ? "text-[#F59E0B]" : "text-[#CCFF00]"
            }`}
          >
            {pendingDealsCount} Deal
          </p>
        </div>
        <p className="font-mono text-xs text-[#8B929A] lk-tabular">
          {pendingDealsCount > 0
            ? `${formatIdr(pendingDealValueIdr)} (+${formatIdr(pendingMarginAboveFloorIdr)} di atas floor)`
            : "Semua tiket HITL sudah diproses"}
        </p>
      </article>

      {/* Card 3: Penawar Aktif */}
      <article className="border border-[#24282E] bg-[#121519] p-5 rounded-[2px] flex flex-col justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#8B929A]">Penawar Aktif</p>
          <p className="mt-2 text-2xl font-sans font-bold tracking-[-0.02em] text-[#F5F4EE] lk-tabular">
            {activeBiddersCount} Pembeli
          </p>
        </div>
        <p className="font-mono text-xs text-[#8B929A] lk-tabular">
          {urgentDeadline ? "Bobot COD Urgent: 40%" : "Bobot COD Normal: 20%"}
        </p>
      </article>

      {/* Card 4: Stok & Guardrail */}
      <article className="border border-[#24282E] bg-[#121519] p-5 rounded-[2px] flex flex-col justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#8B929A]">Stok &amp; Guardrail</p>
          <p className="mt-2 text-2xl font-sans font-bold tracking-[-0.02em] text-[#F5F4EE] lk-tabular">
            {availableItemsCount} / {totalItemsCount} Tersedia
          </p>
        </div>
        {/* Honest guardrail label: we do not claim a verified zero leak count. */}
        <p className="font-mono text-xs text-[#8B929A] lk-tabular">
          FLOOR PRIVAT | {blockedInjectionCount} Blocked
        </p>
      </article>
    </section>
  );
}
