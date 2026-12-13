"use client";

import { useMemo, useState } from "react";
import { formatScore } from "@/domain/format";
import type { HeroContentData } from "@/domain/types";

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
  // Judges can flip the deadline so the Time-Value weights visibly re-rank the queue.
  const [urgentDeadline, setUrgentDeadline] = useState<boolean>(true);

  const rankedOffers = useMemo(
    () =>
      [...data.offers]
        .map((offer) => ({
          ...offer,
          activeScore: urgentDeadline ? offer.urgentScore : offer.normalScore,
        }))
        .sort((a, b) => b.activeScore - a.activeScore),
    [data.offers, urgentDeadline],
  );

  const deadlineLabel = urgentDeadline ? "TENGGAT <= 24J" : "TENGGAT > 24J";

  return (
    <div className="grid min-w-0 grid-cols-1 border-t border-lk-hairline md:grid-cols-2">
      {/* Multi-buyer priority queue */}
      <section
        aria-label="Antrean prioritas multi-pembeli"
        className="flex min-w-0 flex-col border-b border-lk-hairline bg-lk-carbon p-4 sm:p-5 md:border-b-0 md:border-r"
      >
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-lk-chalk">
            {data.queueTitle}
          </h2>
          <button
            type="button"
            onClick={() => setUrgentDeadline((prev) => !prev)}
            aria-pressed={urgentDeadline}
            aria-label={`Urutkan antrean untuk tenggat ${
              urgentDeadline ? "24 jam atau kurang" : "lebih dari 24 jam"
            }, klik untuk membalik prioritas`}
            className="lk-focus-ring inline-flex min-h-[44px] cursor-pointer items-center border border-lk-hairline-strong bg-lk-carbon px-2.5 font-mono text-[10px] tracking-[0.06em] text-lk-slate-light transition-colors hover:border-lk-volt hover:text-lk-volt"
          >
            {deadlineLabel}
          </button>
        </div>

        {/* Announce the re-rank for screen readers without moving focus. */}
        <p className="sr-only" role="status" aria-live="polite">
          Urutan antrean memakai bobot tenggat {urgentDeadline ? "24 jam atau kurang" : "lebih dari 24 jam"}.
        </p>

        <div className="flex flex-col gap-2.5">
          {rankedOffers.map((offer, idx) => {
            const isLeader = idx === 0;

            return (
              <div
                key={offer.id}
                className={`border px-3 py-2.5 font-mono text-[11.5px] leading-relaxed ${
                  isLeader
                    ? "border-lk-hairline border-l-[3px] border-l-lk-volt bg-lk-panel text-lk-chalk"
                    : "border-lk-hairline bg-lk-surface text-lk-slate"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className={isLeader ? "font-bold text-lk-chalk" : "text-lk-slate"}>
                      #{idx + 1} {offer.buyerLabel}
                    </span>{" "}
                    <span aria-hidden="true">|</span> {offer.offerShort}{" "}
                    <span aria-hidden="true">|</span> {offer.fulfillment}
                  </div>
                  <span
                    className={`shrink-0 text-[10.5px] font-semibold ${
                      isLeader ? "text-lk-volt" : "text-lk-slate"
                    }`}
                  >
                    {isLeader ? "[PRIORITAS]" : "[OUTBID]"}
                  </span>
                </div>
                <div className="mt-0.5 tabular-nums text-[11px]">
                  SKOR TIME-VALUE:{" "}
                  <span className={isLeader ? "font-bold text-lk-chalk" : "text-lk-slate"}>
                    {formatScore(offer.activeScore)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-3.5 border-t border-lk-hairline pt-2.5 font-mono text-[10.5px] leading-relaxed text-lk-slate">
          Bobot COD naik saat sisa waktu &lt;= 24 jam (rank_competing_offers).
        </p>
      </section>

      {/* Counter-bundle and the human-in-the-loop gate */}
      <section
        aria-label="Counter-bundle dan gerbang persetujuan HITL"
        className="flex min-w-0 flex-col justify-between bg-lk-carbon p-4 sm:p-5"
      >
        <div>
          <h2 className="mb-3.5 font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-lk-chalk">
            {data.bundleTitle}
          </h2>
          <p className="font-mono text-[12px] leading-relaxed text-lk-chalk-muted">
            {data.bundleFormula}
          </p>
          {hitlApproved && (
            <p className="mt-2 border-l-2 border-lk-volt pl-2.5 font-mono text-[11px] leading-relaxed text-lk-volt">
              recalculate_remaining_bundles() aktif: bundel terdampak dirakit ulang untuk menutup
              Revenue Gap.
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <span
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className={`border px-2.5 py-2 font-mono text-[11px] tracking-[0.05em] ${
              hitlApproved
                ? "border-lk-volt bg-lk-panel text-lk-volt"
                : "border-lk-hairline-strong bg-lk-surface text-lk-chalk-muted"
            }`}
          >
            {hitlApproved ? data.approvedStatus : data.initialStatus}
          </span>

          <button
            type="button"
            onClick={onToggleApprove}
            className={`lk-focus-ring inline-flex min-h-[44px] cursor-pointer items-center justify-center px-3.5 font-display text-[12px] font-bold transition-colors ${
              hitlApproved
                ? "border border-lk-hairline-strong bg-transparent text-lk-chalk hover:border-lk-chalk"
                : "bg-lk-volt text-lk-carbon hover:bg-lk-volt-hover"
            }`}
          >
            {hitlApproved ? data.resetCta : data.approveCta}
          </button>
        </div>
      </section>
    </div>
  );
}

export default LiveBargainingProofPanels;
