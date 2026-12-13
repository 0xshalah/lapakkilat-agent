"use client";

import { useState } from "react";
import { formatIdr, type LandingContentData } from "./landing.types";

interface LiveBargainingProofPanelsProps {
  priorityQueue: LandingContentData["hero"]["priorityQueue"];
  hitlGate: LandingContentData["hero"]["hitlGate"];
  dealApproved: boolean;
  onApproveDeal: () => void;
}

export function LiveBargainingProofPanels({
  priorityQueue,
  hitlGate,
  dealApproved,
  onApproveDeal,
}: LiveBargainingProofPanelsProps) {
  const [isUrgentDeadline, setIsUrgentDeadline] = useState<boolean>(true);

  const rankedOffers = [...priorityQueue.offers].sort((a, b) => {
    const scoreA = isUrgentDeadline ? a.scoreUrgent : a.scoreRelaxed;
    const scoreB = isUrgentDeadline ? b.scoreUrgent : b.scoreRelaxed;
    return scoreB - scoreA;
  });

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Left: Multi-Buyer Priority Queue */}
      <div className="flex flex-col justify-between border border-[#24282E] bg-[#121519] p-3.5">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-[#24282E] pb-2">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#F5F4EE]">
              {priorityQueue.title}
            </h2>
            <button
              type="button"
              onClick={() => setIsUrgentDeadline((prev) => !prev)}
              className="lk-focus-ring border border-[#363C44] bg-[#0C0E10] px-2 py-1 font-mono text-[10px] font-semibold text-[#CCFF00] transition-colors hover:border-[#CCFF00]"
            >
              {isUrgentDeadline ? "TENGGAT <= 24J" : "TENGGAT > 24J"}
            </button>
          </div>

          <div className="mt-2.5 space-y-2">
            {rankedOffers.map((offer, idx) => {
              const score = isUrgentDeadline ? offer.scoreUrgent : offer.scoreRelaxed;
              const isLeader = idx === 0;
              return (
                <div
                  key={offer.id}
                  className={`border px-2.5 py-2 ${
                    isLeader
                      ? "border-[#CCFF00] bg-[#CCFF00]/5"
                      : "border-[#24282E] bg-[#0C0E10]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#F5F4EE]">
                      #{idx + 1} {offer.buyerLabel} | {formatIdr(offer.amountIdr)}
                    </span>
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        isLeader ? "text-[#CCFF00]" : "text-[#8B929A]"
                      }`}
                    >
                      SKOR {score.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-[#A3AAB2]">
                    {offer.fulfillment} ({offer.bundleLabel})
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-2.5 border-t border-[#24282E] pt-2 font-mono text-[10px] text-[#8B929A]">
          Bobot COD naik saat sisa waktu &lt;= 24 jam (rank_competing_offers).
        </p>
      </div>

      {/* Right: Counter-Bundle & HITL Approval Gate */}
      <div className="flex flex-col justify-between border border-[#24282E] bg-[#121519] p-3.5">
        <div>
          <div className="flex items-center justify-between gap-2 border-b border-[#24282E] pb-2">
            <h2 className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#F5F4EE]">
              {hitlGate.title}
            </h2>
            <span
              className={`border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                dealApproved
                  ? "border-[#CCFF00] bg-[#CCFF00] text-[#0C0E10]"
                  : "border-[#F59E0B] text-[#F59E0B]"
              }`}
            >
              {dealApproved ? hitlGate.statusApproved : hitlGate.statusPending}
            </span>
          </div>

          <p className="mt-2.5 font-sans text-[13px] font-semibold text-[#F5F4EE]">
            {hitlGate.bundleName}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#A3AAB2]">
            Tawaran Terkunci: {formatIdr(hitlGate.approvedAmountIdr)} (Hemat{" "}
            {formatIdr(hitlGate.savingsIdr)})
          </p>

          {dealApproved && (
            <div className="mt-2 border-l-2 border-[#CCFF00] bg-[#0C0E10] px-2.5 py-1.5 font-mono text-[10px] text-[#CCFF00]">
              {hitlGate.reRoutedSummary}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#24282E] pt-2.5">
          <span className="font-mono text-[10px] text-[#8B929A]">
            {dealApproved ? "STOK TERKUNCI (v2)" : "MENUNGGU KONFIRMASI"}
          </span>
          <button
            type="button"
            onClick={onApproveDeal}
            disabled={dealApproved}
            className={`lk-focus-ring min-h-[36px] px-3 font-mono text-[11px] font-bold transition-colors rounded-[2px] ${
              dealApproved
                ? "cursor-default border border-[#363C44] bg-[#181C21] text-[#8B929A]"
                : "bg-[#CCFF00] text-[#0C0E10] hover:bg-[#D9FF3D]"
            }`}
          >
            {dealApproved ? "Disetujui [OK]" : "Setujui 1-Klik"}
          </button>
        </div>
      </div>
    </div>
  );
}
