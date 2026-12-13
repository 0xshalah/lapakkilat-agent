"use client";

import React, { useState } from "react";
import type { ApprovedDealHandoff } from "../shared/app.types";
import { formatIdr } from "../shared/negotiationEngine";

interface PostApprovalHandoffReceiptProps {
  handoff: ApprovedDealHandoff;
  qrisSvgSrc?: string;
  onBackToStorefront?: () => void;
}

export function PostApprovalHandoffReceipt({
  handoff,
  qrisSvgSrc = "/assets/svg/simulated-qris-bazar-kemang.svg",
  onBackToStorefront,
}: PostApprovalHandoffReceiptProps) {
  const [proofUploadedName, setProofUploadedName] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#F5F4EE] text-[#0C0E10] font-sans flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#DCDAD0] px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-light.svg"
            alt="LapakKilat AGENT"
            className="h-7 w-auto"
          />
          <span className="text-[#DCDAD0] font-mono">|</span>
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#5A626B]">
            / KONFIRMASI TRANSAKSI // {handoff.storefrontTitle}
          </span>
        </div>

        <span className="bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-semibold uppercase tracking-[0.08em] px-3 py-1.5">
          STATUS: APPROVED BY SELLER (HITL)
        </span>
      </header>

      {/* Centered Archival Receipt Card */}
      <main className="flex-1 flex items-center justify-center p-4 lg:p-10">
        <article className="w-full max-w-5xl bg-[#FFFFFF] border border-[#DCDAD0] border-t-4 border-t-[#087A42]">
          {/* Receipt Header Band */}
          <div className="p-6 lg:p-8 border-b border-[#DCDAD0] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="font-mono text-xs text-[#5A626B] uppercase tracking-[0.08em]">
                [ DEAL DISETUJUI PENJUAL // STOK TERKUNCI ATOMIK ]
              </div>
              <h1 className="text-2xl lg:text-3xl font-bold tracking-[-0.02em] text-[#0C0E10]">
                Deal Disetujui. Stok Dikunci untuk Anda.
              </h1>
            </div>

            <div className="bg-[#0C0E10] text-[#FFFFFF] px-5 py-3.5 text-center shrink-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B929A]">
                KODE BOOKING
              </div>
              <div className="font-mono text-xl lg:text-2xl font-bold tracking-[0.08em] mt-0.5 lk-tabular">
                {handoff.bookingCode}
              </div>
            </div>
          </div>

          {/* 50/50 Receipt Body */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#DCDAD0]">
            {/* Left: Deal Summary & COD Schedule */}
            <section className="p-6 lg:p-8 space-y-5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0C0E10]">
                01 // RINGKASAN KESEPAKATAN &amp; JADWAL COD
              </h2>

              <div className="flex gap-3">
                {handoff.itemThumbnails.map((thumb) => (
                  <img
                    key={thumb.id}
                    src={thumb.imageSrc}
                    alt={thumb.name}
                    className="w-20 h-20 object-cover border border-[#DCDAD0] bg-[#ECEAE2]"
                  />
                ))}
              </div>

              <dl className="divide-y divide-[#DCDAD0] font-mono text-xs lk-tabular">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A626B]">ITEM:</dt>
                  <dd className="text-right font-semibold text-[#0C0E10]">{handoff.targetLabel}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A626B]">HARGA SEPAKAT FINAL:</dt>
                  <dd className="text-right font-bold text-[#0C0E10]">{formatIdr(handoff.agreedPriceIdr)}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A626B]">PENGHEMATAN BUNDEL:</dt>
                  <dd className="text-right font-semibold text-[#087A42]">{formatIdr(handoff.savingsIdr)}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A626B]">PEMBELI:</dt>
                  <dd className="text-right text-[#0C0E10]">
                    {handoff.buyerName} ({handoff.buyerPhoneMasked})
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A626B]">JADWAL SERAH TERIMA:</dt>
                  <dd className="text-right text-[#0C0E10]">{handoff.pickupScheduleLabel}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A626B]">TITIK COD:</dt>
                  <dd className="text-right text-[#0C0E10]">{handoff.codLocation}</dd>
                </div>
              </dl>

              <div className="font-mono text-[11px] text-[#5A626B]">
                [ STATUS STOK: LOCKED ATOMICALLY // VERSION v{handoff.lockVersion} ]
              </div>
            </section>

            {/* Right: QRIS Simulation & WhatsApp Handoff */}
            <section className="p-6 lg:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#0C0E10]">
                  02 // INSTRUKSI PEMBAYARAN &amp; HANDOFF
                </h2>

                <div className="border border-[#DCDAD0] bg-[#F5F4EE] p-5 flex flex-col items-center text-center gap-3">
                  <img
                    src={qrisSvgSrc}
                    alt="Simulasi QRIS Penjual"
                    className="w-40 h-40 border border-[#DCDAD0] bg-[#FFFFFF]"
                  />
                  <div className="font-mono text-xs text-[#5A626B]">
                    SIMULASI QRIS PENJUAL (MVP DEMO)
                  </div>
                  <div className="font-mono text-base font-bold text-[#0C0E10] lk-tabular">
                    TOTAL: {formatIdr(handoff.agreedPriceIdr)}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block w-full text-center cursor-pointer border border-[#0C0E10] py-2.5 font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#F5F4EE]">
                  {proofUploadedName
                    ? `Bukti Terlampir: ${proofUploadedName}`
                    : "Upload Bukti Transfer (Opsional)"}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setProofUploadedName(e.target.files?.[0]?.name ?? null)}
                  />
                </label>

                <a
                  href={handoff.sellerWhatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full text-center bg-[#087A42] text-[#FFFFFF] py-3 font-mono text-xs font-bold uppercase tracking-[0.08em] hover:brightness-95 lk-focus-light"
                >
                  Konfirmasi ke WhatsApp Penjual -&gt;
                </a>

                <p className="font-mono text-[11px] text-[#5A626B]">
                  * Tunjukkan Kode Booking {handoff.bookingCode} saat serah terima barang di lokasi.
                </p>

                {onBackToStorefront && (
                  <button
                    type="button"
                    onClick={onBackToStorefront}
                    className="font-mono text-xs underline text-[#5A626B] hover:text-[#0C0E10]"
                  >
                    &lt;- Kembali ke Etalase /s/{handoff.storefrontSlug}
                  </button>
                )}
              </div>
            </section>
          </div>
        </article>
      </main>

      <footer className="border-t border-[#DCDAD0] px-4 lg:px-8 py-3 font-mono text-[11px] text-[#5A626B] flex flex-wrap justify-between gap-2">
        <span>SIMULATED QRIS &amp; COD HANDOFF // ATOMIC STOCK LOCK v{handoff.lockVersion} // ZERO LOGIN BUYER</span>
        <span>LAPAKKILAT AGENT // {handoff.storefrontTitle}</span>
      </footer>
    </div>
  );
}
