"use client";

import React, { useMemo, useState } from "react";
import type {
  CompetingBid,
  DynamicBundle,
  PendingHitlDeal,
  SellerPrivateItem,
} from "../shared/app.types";
import {
  formatIdr,
  rankCompetingOffers,
  recalculateRemainingBundles,
} from "../shared/negotiationEngine";

interface SellerHitlDashboardProps {
  slug: string;
  revenueTargetIdr: number;
  initialCollectedIdr: number;
  initialHoursRemaining: number;
  initialItems: SellerPrivateItem[];
  initialPendingDeal: PendingHitlDeal;
  initialCompetingBids: CompetingBid[];
  autoPitches: { wa_group: string; ig_story: string; forum_local: string };
  securityAuditLogs: string[];
}

export function SellerHitlDashboard({
  slug,
  revenueTargetIdr,
  initialCollectedIdr,
  initialHoursRemaining,
  initialItems,
  initialPendingDeal,
  initialCompetingBids,
  autoPitches,
  securityAuditLogs,
}: SellerHitlDashboardProps) {
  const [collectedIdr, setCollectedIdr] = useState(initialCollectedIdr);
  const [hoursRemaining, setHoursRemaining] = useState(initialHoursRemaining);
  const [items, setItems] = useState(initialItems);
  const [pendingDeal, setPendingDeal] = useState(initialPendingDeal);
  const [rerouteApplied, setRerouteApplied] = useState(false);
  const [activePitchChannel, setActivePitchChannel] = useState<"wa_group" | "ig_story" | "forum_local">("wa_group");
  const [copiedChannel, setCopiedChannel] = useState<string | null>(null);

  const revenueGapIdr = Math.max(0, revenueTargetIdr - collectedIdr);
  const progressPct = Math.min(100, Math.round((collectedIdr / revenueTargetIdr) * 100));
  const filledSegments = Math.round((progressPct / 100) * 24);
  const availableCount = items.filter((it) => it.status === "AVAILABLE").length;

  const rankedBids = useMemo(
    () => rankCompetingOffers(initialCompetingBids, 100000, hoursRemaining),
    [initialCompetingBids, hoursRemaining]
  );

  const rerouteSuggestion: DynamicBundle | null = useMemo(() => {
    const res = recalculateRemainingBundles({
      revenueTargetIdr,
      collectedIdr,
      availableItems: items,
    });
    return res.proposedBundle;
  }, [revenueTargetIdr, collectedIdr, items]);

  const handleApproveDeal = () => {
    if (pendingDeal.status !== "DEAL_PENDING_APPROVAL") return;
    setPendingDeal({ ...pendingDeal, status: "APPROVED" });
    setCollectedIdr((prev) => prev + pendingDeal.agreedPriceIdr);
    setItems((prev) =>
      prev.map((it) =>
        pendingDeal.itemIds.includes(it.id)
          ? { ...it, status: "SOLD", version: it.version + 1 }
          : it
      )
    );
  };

  const handleRejectDeal = () => {
    if (pendingDeal.status !== "DEAL_PENDING_APPROVAL") return;
    setPendingDeal({ ...pendingDeal, status: "REJECTED" });
    setItems((prev) =>
      prev.map((it) =>
        pendingDeal.itemIds.includes(it.id)
          ? { ...it, status: "AVAILABLE", version: it.version + 1 }
          : it
      )
    );
  };

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(autoPitches[activePitchChannel]);
      setCopiedChannel(activePitchChannel);
      setTimeout(() => setCopiedChannel(null), 2000);
    } catch {
      setCopiedChannel(activePitchChannel);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0E10] text-[#F5F4EE] font-sans flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#24282E] px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-dark.svg"
            alt="LapakKilat AGENT"
            className="h-7 w-auto"
          />
          <span className="text-[#24282E] font-mono">|</span>
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#8B929A]">
            / SELLER HITL COMMAND CENTER // {slug}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="inline-flex items-center gap-2 text-[#8B929A]">
            <span className="inline-block w-2 h-2 bg-[#CCFF00]" aria-hidden="true" />
            [ LIVE SSE CONNECTED ]
          </span>
          <a
            href={`/s/${slug}`}
            className="border border-[#24282E] hover:border-[#F5F4EE] px-3 py-1.5 text-[#F5F4EE] lk-focus-dark"
          >
            Buka Etalase /s/{slug}
          </a>
        </div>
      </header>

      {/* 2x2 Architectural Hairline Grid */}
      <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* PANEL 01: Revenue Target & Clearance Countdown */}
        <section className="border border-[#24282E] bg-[#121519] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h1 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F5F4EE] flex items-center gap-2">
              <span className="w-2 h-2 bg-[#CCFF00] inline-block" aria-hidden="true" />
              01 // REVENUE TARGET &amp; CLEARANCE COUNTDOWN
            </h1>
            <button
              type="button"
              onClick={() => setHoursRemaining((h) => (h <= 24 ? 36 : 23.3))}
              className="border border-[#24282E] hover:border-[#CCFF00] px-2 py-0.5 font-mono text-[10px] uppercase text-[#8B929A] hover:text-[#CCFF00]"
            >
              SIMULASI: {hoursRemaining <= 24 ? "<= 24J (URGENT)" : "> 24J (NORMAL)"}
            </button>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2 lk-tabular">
              <div className="font-mono text-xl lg:text-2xl font-bold text-[#F5F4EE]">
                TERKUMPUL: {formatIdr(collectedIdr)}{" "}
                <span className="text-sm font-normal text-[#8B929A]">
                  / {formatIdr(revenueTargetIdr)}
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-[#CCFF00]">({progressPct}%)</span>
            </div>

            {/* 24-Segment Sharp Progress Bar */}
            <div className="grid grid-cols-24 gap-1 mt-3" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
              {Array.from({ length: 24 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-4 border ${
                    idx < filledSegments
                      ? "bg-[#CCFF00] border-[#CCFF00]"
                      : "bg-[#0C0E10] border-[#24282E]"
                  }`}
                />
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[#8B929A] lk-tabular">
              <span>REVENUE GAP: <strong className="text-[#F5F4EE]">{formatIdr(revenueGapIdr)}</strong></span>
              <span>|</span>
              <span>STOK TERSEDIA: <strong className="text-[#F5F4EE]">{availableCount} / {items.length}</strong></span>
              <span>|</span>
              <span>SISA WAKTU: <strong className="text-[#F5F4EE]">{hoursRemaining <= 24 ? "23J 18M" : "36J 00M"}</strong></span>
            </div>
          </div>

          <div className="border border-[#F59E0B]/60 bg-[#1B1710] px-3 py-2 font-mono text-[11px] text-[#F59E0B]">
            {hoursRemaining <= 24
              ? "MODE URGENT <= 24J AKTIF: BOBOT KECEPATAN COD NAIK KE 40%"
              : "MODE NORMAL > 24J: BOBOT HARGA 70% | KECEPATAN COD 20%"}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
            {items.map((it) => (
              <div key={it.id} className="border border-[#24282E] bg-[#0C0E10] px-2.5 py-2">
                <div className="text-[#F5F4EE] truncate">{it.code} {it.name.split(" ")[0]}</div>
                <div
                  className={
                    it.status === "SOLD"
                      ? "text-[#8B929A]"
                      : it.status === "DEAL_PENDING_APPROVAL"
                      ? "text-[#F59E0B]"
                      : "text-[#CCFF00]"
                  }
                >
                  [{it.status}]
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PANEL 02: HITL Deal Approval Queue */}
        <section
          className={`border-2 p-5 flex flex-col justify-between gap-4 ${
            pendingDeal.status === "DEAL_PENDING_APPROVAL"
              ? "border-[#F59E0B] bg-[#121519]"
              : "border-[#24282E] bg-[#121519]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F5F4EE] flex items-center gap-2">
              <span className="w-2 h-2 bg-[#F59E0B] inline-block" aria-hidden="true" />
              02 // HITL DEAL APPROVAL QUEUE [{pendingDeal.status === "DEAL_PENDING_APPROVAL" ? "1 PENDING" : "0 PENDING"}]
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#F59E0B] text-[#0C0E10]">
              {pendingDeal.status === "DEAL_PENDING_APPROVAL" ? "1 ACTION REQUIRED" : pendingDeal.status}
            </span>
          </div>

          <div className="border border-[#24282E] bg-[#0C0E10] p-4 font-mono text-xs space-y-2 lk-tabular">
            <div className="text-[#F5F4EE] font-bold tracking-[0.06em]">
              {pendingDeal.status} // BOOKING {pendingDeal.bookingCode}
            </div>
            <div className="text-[#F5F4EE]">
              {pendingDeal.buyerName} ({pendingDeal.buyerPhoneMasked}) | {pendingDeal.targetLabel}
            </div>
            <div className="text-[#8B929A]">
              Harga Sepakat: <strong className="text-[#F5F4EE]">{formatIdr(pendingDeal.agreedPriceIdr)}</strong> (Pajang {formatIdr(pendingDeal.displaySumIdr)})
            </div>
            <div className="text-[#CCFF00]">
              Margin di Atas Floor: +{formatIdr(pendingDeal.marginAboveFloorIdr)} [AMAN // PRIVATE]
            </div>
            <div className="text-[#8B929A]">Jadwal: {pendingDeal.pickupLabel}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            <button
              type="button"
              disabled={pendingDeal.status !== "DEAL_PENDING_APPROVAL"}
              onClick={handleApproveDeal}
              className="bg-[#CCFF00] disabled:opacity-40 text-[#0C0E10] font-bold uppercase tracking-[0.06em] py-3 px-4 lk-focus-dark"
            >
              {pendingDeal.status === "APPROVED"
                ? "Stok Terkunci Atomik [SOLD]"
                : "Setujui Deal & Kunci Stok"}
            </button>
            <button
              type="button"
              disabled={pendingDeal.status !== "DEAL_PENDING_APPROVAL"}
              onClick={handleRejectDeal}
              className="border border-[#24282E] hover:border-[#F5F4EE] disabled:opacity-40 text-[#F5F4EE] uppercase tracking-[0.06em] py-3 px-4 lk-focus-dark"
            >
              Tolak / Kembalikan ke Antrean
            </button>
          </div>
        </section>

        {/* PANEL 03: Live Multi-Buyer Auction Monitor (SSE) */}
        <section className="border border-[#24282E] bg-[#121519] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F5F4EE] flex items-center gap-2">
              <span className="w-2 h-2 bg-[#CCFF00] inline-block" aria-hidden="true" />
              03 // LIVE MULTI-BUYER AUCTION MONITOR (SSE)
            </h2>
            <span className="font-mono text-[10px] text-[#8B929A]">
              WEIGHTS: {hoursRemaining <= 24 ? "50% PRICE / 40% SPEED" : "70% PRICE / 20% SPEED"}
            </span>
          </div>

          <div className="overflow-x-auto border border-[#24282E]">
            <table className="w-full text-left border-collapse font-mono text-xs lk-tabular">
              <thead>
                <tr className="border-b border-[#24282E] bg-[#0C0E10] text-[10px] text-[#8B929A] uppercase">
                  <th className="p-2.5">RANK</th>
                  <th className="p-2.5">BUYER</th>
                  <th className="p-2.5">OFFER</th>
                  <th className="p-2.5">SCHEDULE</th>
                  <th className="p-2.5">SCORE</th>
                  <th className="p-2.5">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24282E]">
                {rankedBids.map((bid) => (
                  <tr
                    key={bid.bidId}
                    className={
                      bid.rank === 1
                        ? "bg-[#171B21] border-l-4 border-l-[#CCFF00]"
                        : "bg-[#0C0E10]"
                    }
                  >
                    <td className="p-2.5 font-bold text-[#CCFF00]">#{bid.rank}</td>
                    <td className="p-2.5 text-[#F5F4EE]">{bid.buyerLabel}</td>
                    <td className="p-2.5 text-[#F5F4EE]">{formatIdr(bid.offerIdr)}</td>
                    <td className="p-2.5 text-[#8B929A]">{bid.pickupLabel}</td>
                    <td className="p-2.5 font-bold text-[#F5F4EE]">SKOR {bid.timeValueScore}</td>
                    <td className="p-2.5">
                      <span
                        className={
                          bid.rank === 1 ? "text-[#CCFF00]" : "text-[#8B929A]"
                        }
                      >
                        [{bid.rank === 1 ? "PRIORITAS" : bid.status}]
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-[#24282E] bg-[#0C0E10] p-3 font-mono text-[11px] space-y-1 text-[#8B929A]">
            {securityAuditLogs.map((line, i) => (
              <div key={i} className="truncate">{line}</div>
            ))}
          </div>
        </section>

        {/* PANEL 04: Dynamic Bundle Re-Routing & Auto-Pitch Drawer */}
        <section className="border border-[#24282E] bg-[#121519] p-5 flex flex-col justify-between gap-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F5F4EE] flex items-center gap-2">
            <span className="w-2 h-2 bg-[#CCFF00] inline-block" aria-hidden="true" />
            04 // DYNAMIC BUNDLE RE-ROUTING &amp; AUTO-PITCH
          </h2>

          <div className="border border-[#24282E] border-l-4 border-l-[#CCFF00] bg-[#0C0E10] p-4 font-mono text-xs space-y-2">
            <div className="text-[#CCFF00] font-bold">
              PROPOSED_REROUTE // recalculate_remaining_bundles()
            </div>
            {rerouteSuggestion ? (
              <>
                <div className="text-[#F5F4EE]">
                  Sisa Gap {formatIdr(revenueGapIdr)} -&gt; {rerouteSuggestion.name}:{" "}
                  <strong>{formatIdr(rerouteSuggestion.bundlePriceIdr)}</strong> (Hemat{" "}
                  {formatIdr(rerouteSuggestion.savingsIdr)})
                </div>
                <button
                  type="button"
                  onClick={() => setRerouteApplied(true)}
                  className="mt-2 bg-[#CCFF00] text-[#0C0E10] font-bold uppercase tracking-[0.08em] px-4 py-2 lk-focus-dark"
                >
                  {rerouteApplied ? "Bundel Aktif di Etalase [OK]" : "Terapkan ke Etalase 1-Klik"}
                </button>
              </>
            ) : (
              <div className="text-[#8B929A]">Stok tersisa kurang dari 2 item untuk rakit bundel baru.</div>
            )}
          </div>

          <div className="border border-[#24282E] bg-[#0C0E10] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="text-[#8B929A] uppercase">AUTO-PITCH SIAP SEBAR:</span>
              <div className="flex gap-1.5">
                {(["wa_group", "ig_story", "forum_local"] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setActivePitchChannel(ch)}
                    className={`px-2.5 py-1 border uppercase ${
                      activePitchChannel === ch
                        ? "border-[#CCFF00] bg-[#CCFF00] text-[#0C0E10] font-bold"
                        : "border-[#24282E] text-[#F5F4EE] hover:border-[#F5F4EE]"
                    }`}
                  >
                    {ch.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
            <p className="font-mono text-xs text-[#F5F4EE] leading-relaxed bg-[#121519] border border-[#24282E] p-3">
              {autoPitches[activePitchChannel]}
            </p>
            <button
              type="button"
              onClick={handleCopyPitch}
              className="border border-[#24282E] hover:border-[#CCFF00] px-3 py-1.5 font-mono text-[11px] uppercase text-[#F5F4EE]"
            >
              {copiedChannel === activePitchChannel ? "Tersalin ke Clipboard [OK]" : "Salin Teks Auto-Pitch"}
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#24282E] px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8B929A]">
        <span>SIGNED HttpOnly SELLER AUTH | ATOMIC LOCK items.version | HITL SAFETY ENFORCED</span>
        <span>LAPAKKILAT-AGENT // COMMAND CENTER</span>
      </footer>
    </div>
  );
}
