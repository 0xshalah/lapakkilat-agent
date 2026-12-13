"use client";

import React, { useState } from "react";
import type { HeroContentData } from "./hero.types";

interface LiveBargainingProofPanelsProps {
  data: HeroContentData["liveProof"];
  hitlApproved: boolean;
  onToggleApprove: () => void;
}

export function LiveBargainingProofPanels({
  data,
  hitlApproved,
  onToggleApprove,
}: LiveBargainingProofPanelsProps) {
  // Interactive toggle so judges can see Time-Value Score weights shift when deadline <= 24h
  const [urgentDeadline, setUrgentDeadline] = useState<boolean>(true);

  const rankedOffers = [...data.offers]
    .map((offer) => ({
      ...offer,
      activeScore: urgentDeadline ? offer.urgentScore : offer.normalScore,
    }))
    .sort((a, b) => b.activeScore - a.activeScore);

  return (
    <div className="grid grid-cols-1 border-t border-[#24282E] md:grid-cols-2">
      {/* Lower-Left Proof Panel: Multi-Buyer Priority Queue */}
      <section
        aria-label="Antrean Prioritas Multi-Pembeli"
        className="border-b border-[#24282E] bg-[#0C0E10] p-5 md:border-r md:border-b-0"
      >
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <h2 className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#F5F4EE]">
            {data.queueTitle}
          </h2>
          <button
            type="button"
            onClick={() => setUrgentDeadline((prev) => !prev)}
            className="lk-focus-ring border border-[#363C44] px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#A3AAB2] transition-colors hover:border-[#CCFF00] hover:text-[#CCFF00]"
          >
            {urgentDeadline ? "TENGGAT <= 24J" : "TENGGAT > 24J"}
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {rankedOffers.map((offer, idx) => {
            const isLeader = idx === 0;
            return (
              <div
                key={offer.id}
                className={`border px-3 py-2.5 font-mono text-[11.5px] leading-relaxed ${
                  isLeader
                    ? "border-[#24282E] border-l-[3px] border-l-[#CCFF00] bg-[#14181D] text-[#F5F4EE]"
                    : "border-[#1D2127] bg-[#101317] text-[#767E87]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={isLeader ? "font-bold text-[#F5F4EE]" : "text-[#767E87]"}>
                      #{idx + 1} {offer.buyerLabel}
                    </span>{" "}
                    | {offer.offerShort} | {offer.fulfillment}
                  </div>
                  <span
                    className={`shrink-0 text-[10.5px] font-semibold ${
                      isLeader ? "text-[#CCFF00]" : "text-[#767E87]"
                    }`}
                  >
                    {isLeader ? "[PRIORITAS]" : "[OUTBID]"}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px]">
                  SKOR TIME-VALUE:{" "}
                  <span className={isLeader ? "font-bold text-[#F5F4EE]" : "text-[#767E87]"}>
                    {offer.activeScore.toFixed(1)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lower-Right Proof Panel: Counter-Bundle & HITL Gate */}
      <section
        aria-label="Counter-Bundle dan Gerbang Persetujuan HITL"
        className="flex flex-col justify-between bg-[#0C0E10] p-5"
      >
        <div>
          <h2 className="mb-3.5 font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#F5F4EE]">
            {data.bundleTitle}
          </h2>
          <p className="font-mono text-[12px] leading-relaxed text-[#E2E5E9]">
            {data.bundleFormula}
          </p>
          {hitlApproved && (
            <p className="mt-2 border-l-2 border-[#CCFF00] pl-2.5 font-mono text-[11px] text-[#CCFF00]">
              recalculate_remaining_bundles() aktif: 2 bundel sisa dirakit ulang menutup Revenue Gap.
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <span
            role="status"
            aria-live="polite"
            className={`border px-2.5 py-2 font-mono text-[11px] tracking-[0.05em] ${
              hitlApproved
                ? "border-[#CCFF00] bg-[#14181D] text-[#CCFF00]"
                : "border-[#363C44] bg-[#121519] text-[#E2E5E9]"
            }`}
          >
            {hitlApproved ? data.approvedStatus : data.initialStatus}
          </span>

          <button
            type="button"
            onClick={onToggleApprove}
            className={`lk-focus-ring min-h-[40px] cursor-pointer px-3.5 font-display text-[12px] font-bold transition-colors ${
              hitlApproved
                ? "border border-[#363C44] bg-transparent text-[#F5F4EE] hover:border-[#F5F4EE]"
                : "bg-[#CCFF00] text-[#0C0E10] hover:bg-[#D9FF3D]"
            }`}
          >
            {hitlApproved ? data.resetCta : data.approveCta}
          </button>
        </div>
      </section>
    </div>
  );
}
