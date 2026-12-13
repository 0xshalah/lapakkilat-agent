"use client";

import React from "react";
import type { HitlDealTicket } from "./dashboard.types";
import { formatIdr } from "./dashboardEngine";

interface HitlApprovalCardProps {
  deal: HitlDealTicket;
  onApprove: () => void;
  onReject: () => void;
}

export function HitlApprovalCard({ deal, onApprove, onReject }: HitlApprovalCardProps) {
  const isPending = deal.status === "PENDING_APPROVAL";

  return (
    <section
      aria-label="Persetujuan Deal HITL Gate"
      className={`border border-[#24282E] border-l-[3px] bg-[#121519] p-5 rounded-[2px] ${
        isPending ? "border-l-[#F59E0B]" : "border-l-[#CCFF00]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#24282E]">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-[#F5F4EE]">
          Persetujuan Deal (HITL Gate)
        </h2>
        <span
          className={`px-2.5 py-1 font-mono text-[11px] font-medium border rounded-[2px] ${
            isPending
              ? "border-[#F59E0B]/60 bg-[#1B1710] text-[#F59E0B]"
              : deal.status === "APPROVED"
              ? "border-[#CCFF00]/60 bg-[#151D0E] text-[#CCFF00]"
              : "border-[#E5484D]/60 bg-[#1E1214] text-[#E5484D]"
          }`}
        >
          {isPending
            ? "Pending Approval"
            : deal.status === "APPROVED"
            ? `Approved (${deal.bookingCode})`
            : "Rejected - Returned to Queue"}
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {/* Left: Thumbnails + Deal Metadata */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex shrink-0 gap-2">
            {deal.thumbnails.map((src, idx) => (
              <img
                key={idx}
                src={src}
                alt={`Foto produk bundel ${idx + 1}`}
                className="h-16 w-16 border border-[#24282E] bg-[#ECEAE2] object-cover rounded-[2px]"
              />
            ))}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#F5F4EE]">{deal.title}</h3>
            <p className="text-xs text-[#8B929A]">
              {deal.buyerDisplay} | {deal.pickupDisplay}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-0.5 font-mono lk-tabular">
              <span className="text-base font-bold text-[#F5F4EE]">
                {formatIdr(deal.agreedPriceIdr)}
              </span>
              <span className="text-xs text-[#666E77] line-through">
                {formatIdr(deal.normalPriceIdr)}
              </span>
              <span className="border border-[#CCFF00]/40 bg-[#151D0E] px-2 py-0.5 text-[11px] font-semibold text-[#CCFF00]">
                +{formatIdr(deal.marginAboveFloorIdr)} di atas Floor
              </span>
            </div>
          </div>
        </div>

        {/* Right: Primary & Secondary Actions */}
        <div className="flex flex-col gap-2 sm:flex-row md:flex-col md:w-48 shrink-0">
          <button
            type="button"
            disabled={!isPending}
            onClick={onApprove}
            className="lk-saas-focus w-full bg-[#CCFF00] hover:bg-[#D9FF3D] disabled:opacity-40 px-4 py-2.5 text-xs font-bold text-[#0C0E10] transition-colors rounded-[2px]"
          >
            {deal.status === "APPROVED" ? "Stok Terkunci [OK]" : "Setujui & Kunci Stok"}
          </button>
          <button
            type="button"
            disabled={!isPending}
            onClick={onReject}
            className="lk-saas-focus w-full border border-[#363C44] hover:border-[#F5F4EE] disabled:opacity-40 bg-transparent px-4 py-2 text-xs font-medium text-[#F5F4EE] transition-colors rounded-[2px]"
          >
            Tolak
          </button>
        </div>
      </div>
    </section>
  );
}
