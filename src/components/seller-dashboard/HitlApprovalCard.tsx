"use client";

import React from "react";
import type { HitlDealTicket, HitlLockConflict } from "./dashboard.types";
import { formatIdr } from "./dashboardEngine";

interface HitlApprovalCardProps {
  deal: HitlDealTicket;
  onApprove: () => void;
  onReject: () => void;
  /** In-flight action, used to block double submits. */
  pendingAction?: "approve" | "reject" | null;
  /** Optimistic lock conflict from the backend, rendered as LOCK vX -> vY. */
  conflict?: HitlLockConflict | null;
  /** Non-conflict backend failure. Status and stock stay untouched. */
  errorMessage?: string | null;
  /** True when no backend callback is wired and the gate mutates local state. */
  demoMode?: boolean;
}

export function HitlApprovalCard({
  deal,
  onApprove,
  onReject,
  pendingAction = null,
  conflict = null,
  errorMessage = null,
  demoMode = false,
}: HitlApprovalCardProps) {
  const isPending = deal.status === "PENDING_APPROVAL";
  const isBusy = pendingAction !== null;

  return (
    <section
      aria-label="Persetujuan Deal HITL Gate"
      className={`border border-[#24282E] border-l-[3px] bg-[#121519] p-4 rounded-[2px] ${
        isPending ? "border-l-[#F59E0B]" : "border-l-[#CCFF00]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#24282E]">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold tracking-[-0.01em] text-[#F5F4EE]">
            Persetujuan Deal (HITL Gate)
          </h2>
          {demoMode && (
            <span className="border border-[#363C44] bg-[#0C0E10] px-2 py-0.5 font-mono text-[10px] font-medium text-[#8B929A] rounded-[2px] lk-tabular">
              MODE DEMO LOKAL
            </span>
          )}
        </div>
        <span
          className={`px-2.5 py-1 font-mono text-[11px] font-medium border rounded-[2px] lk-tabular ${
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

      <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Left: Thumbnails + Deal Metadata */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex shrink-0 gap-2">
            {deal.thumbnails.map((src, idx) => (
              <img
                key={idx}
                src={src}
                alt={`Foto produk bundel ${idx + 1}`}
                width={640}
                height={640}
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
            disabled={!isPending || isBusy}
            onClick={onApprove}
            className="lk-saas-focus inline-flex min-h-[44px] w-full items-center justify-center bg-[#CCFF00] hover:bg-[#D9FF3D] disabled:opacity-40 px-4 py-2.5 text-xs font-bold text-[#0C0E10] transition-colors rounded-[2px]"
          >
            {pendingAction === "approve"
              ? "Mengunci Stok..."
              : deal.status === "APPROVED"
              ? "Stok Terkunci [OK]"
              : "Setujui & Kunci Stok"}
          </button>
          <button
            type="button"
            disabled={!isPending || isBusy}
            onClick={onReject}
            className="lk-saas-focus inline-flex min-h-[44px] w-full items-center justify-center border border-[#363C44] hover:border-[#F5F4EE] disabled:opacity-40 bg-transparent px-4 py-2 text-xs font-medium text-[#F5F4EE] transition-colors rounded-[2px]"
          >
            {pendingAction === "reject" ? "Menolak..." : "Tolak"}
          </button>
        </div>
      </div>

      {/* Optimistic lock conflict: status and stock are NOT mutated. */}
      {conflict && (
        <div
          role="alert"
          className="mt-4 border border-[#E5484D]/60 bg-[#1E1214] px-3 py-2.5 space-y-1 rounded-[2px]"
        >
          <p className="font-mono text-xs font-semibold text-[#E5484D] lk-tabular">
            LOCK v{conflict.attemptedVersion} -&gt; v{conflict.currentVersion}
          </p>
          <p className="text-xs text-[#8B929A]">
            Versi stok sudah berubah di server. Muat ulang data lalu setujui lagi. Stok belum
            dikunci dan dana belum ditambahkan.
          </p>
        </div>
      )}

      {errorMessage && !conflict && (
        <div
          role="alert"
          className="mt-4 border border-[#F59E0B]/60 bg-[#1B1710] px-3 py-2.5 rounded-[2px]"
        >
          <p className="font-mono text-xs text-[#F59E0B]">{errorMessage}</p>
        </div>
      )}
    </section>
  );
}
