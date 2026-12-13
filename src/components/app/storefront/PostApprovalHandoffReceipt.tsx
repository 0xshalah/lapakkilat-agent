"use client";

import React, { useEffect, useRef, useState } from "react";

import { formatIdr } from "@/domain/format";
import type { ApprovedDealHandoff } from "@/domain/types";

interface PostApprovalHandoffReceiptProps {
  handoff: ApprovedDealHandoff;
  qrisSvgSrc?: string;
  onBackToStorefront?: () => void;
}

const MAX_PROOF_BYTES = 5 * 1024 * 1024;
const ACCEPTED_PROOF_TYPES = ["image/jpeg", "image/png", "image/webp"];

function formatDateTime(value: string): string {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return value;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(parsed));
}

export function PostApprovalHandoffReceipt({
  handoff,
  qrisSvgSrc = "/assets/svg/simulated-qris-bazar-kemang.svg",
  onBackToStorefront,
}: PostApprovalHandoffReceiptProps) {
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const proofPreviewRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (proofPreviewRef.current) {
        URL.revokeObjectURL(proofPreviewRef.current);
        proofPreviewRef.current = null;
      }
    };
  }, []);

  const clearProofPreview = () => {
    if (proofPreviewRef.current) {
      URL.revokeObjectURL(proofPreviewRef.current);
      proofPreviewRef.current = null;
    }
    setProofPreviewUrl(null);
  };

  const rejectProofFile = (message: string, input: HTMLInputElement) => {
    setProofError(message);
    setProofFileName(null);
    clearProofPreview();
    input.value = "";
  };

  const handleProofChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    if (!ACCEPTED_PROOF_TYPES.includes(file.type)) {
      rejectProofFile("Format harus JPG, PNG, atau WebP.", input);
      return;
    }

    if (file.size > MAX_PROOF_BYTES) {
      rejectProofFile("Ukuran file maksimum 5 MB.", input);
      return;
    }

    setProofError(null);
    setProofFileName(file.name);
    clearProofPreview();
    const objectUrl = URL.createObjectURL(file);
    proofPreviewRef.current = objectUrl;
    setProofPreviewUrl(objectUrl);
    // Reset the input so picking the same file again still fires onChange.
    input.value = "";
  };

  return (
    <div
      data-polarity="light"
      className="min-h-screen bg-[#F5F4EE] text-[#0C0E10] font-sans flex flex-col"
    >
      <header className="border-b border-[#DCDAD0] px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-light.svg"
            alt="LapakKilat AGENT"
            width={120}
            height={24}
            className="h-6 w-auto shrink-0"
          />
          <span className="min-w-0 font-mono text-[10px] uppercase tracking-[0.08em] text-[#5A626B] break-words">
            STRUK // {handoff.storefrontTitle}
          </span>
        </div>

        <span
          role="status"
          className="bg-[#087A42] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FFFFFF]"
        >
          DISETUJUI PENJUAL
        </span>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto p-4 lg:p-8">
        <article className="bg-[#FFFFFF] border border-[#DCDAD0] border-t-4 border-t-[#087A42]">
          <div className="border-b border-[#DCDAD0] p-4 lg:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#5A626B]">
                STRUK DEAL // STOK TERKUNCI
              </div>
              <h1 className="text-xl lg:text-2xl font-bold tracking-[-0.02em] break-words">
                DEAL DISETUJUI
              </h1>
            </div>

            <div className="shrink-0 bg-[#0C0E10] px-4 py-2.5 text-center text-[#FFFFFF]">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A3AAB2]">
                KODE BOOKING
              </div>
              <div className="mt-0.5 font-mono text-lg lg:text-xl font-bold tracking-[0.08em] lk-tabular">
                {handoff.bookingCode}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#DCDAD0]">
            <section className="p-4 lg:p-6 space-y-4">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0C0E10]">
                01 // RINCIAN
              </h2>

              <div className="flex flex-wrap gap-2">
                {handoff.itemThumbnails.map((thumb) => (
                  <img
                    key={thumb.id}
                    src={thumb.imageSrc}
                    alt={thumb.name}
                    width={640}
                    height={640}
                    loading="lazy"
                    className="w-16 h-16 object-cover border border-[#DCDAD0] bg-[#ECEAE2]"
                  />
                ))}
              </div>

              <dl className="divide-y divide-[#DCDAD0] font-mono text-[11px] lk-tabular">
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[#5A626B]">ITEM</dt>
                  <dd className="min-w-0 text-right font-semibold text-[#0C0E10] break-words">
                    {handoff.targetLabel}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[#5A626B]">HARGA</dt>
                  <dd className="min-w-0 text-right font-bold text-[#0C0E10]">
                    {formatIdr(handoff.agreedPriceIdr)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[#5A626B]">HEMAT</dt>
                  <dd className="min-w-0 text-right font-semibold text-[#087A42]">
                    {formatIdr(handoff.savingsIdr)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[#5A626B]">PEMBELI</dt>
                  <dd className="min-w-0 text-right text-[#0C0E10] break-words">
                    {handoff.buyerName} ({handoff.buyerPhoneMasked})
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[#5A626B]">AMBIL</dt>
                  <dd className="min-w-0 text-right text-[#0C0E10] break-words">
                    {handoff.pickupScheduleLabel}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[#5A626B]">LOKASI</dt>
                  <dd className="min-w-0 text-right text-[#0C0E10] break-words">
                    {handoff.codLocation}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[#5A626B]">DISETUJUI</dt>
                  <dd className="min-w-0 text-right text-[#0C0E10]">
                    {formatDateTime(handoff.approvedAt)}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[#5A626B]">BERLAKU</dt>
                  <dd className="min-w-0 text-right text-[#0C0E10]">
                    {formatDateTime(handoff.expiresAt)}
                  </dd>
                </div>
              </dl>

              <div className="font-mono text-[10px] text-[#5A626B]">
                STOK TERKUNCI // V{handoff.lockVersion}
              </div>
            </section>

            <section className="p-4 lg:p-6 flex flex-col gap-4">
              <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#0C0E10]">
                02 // BAYAR &amp; AMBIL
              </h2>

              <div className="border border-[#DCDAD0] bg-[#F5F4EE] p-4 flex flex-col items-center gap-2 text-center">
                <img
                  src={qrisSvgSrc}
                  alt="Simulasi QRIS Penjual"
                  width={160}
                  height={160}
                  className="w-36 h-36 border border-[#DCDAD0] bg-[#FFFFFF]"
                />
                <div className="font-mono text-[10px] uppercase text-[#5A626B]">
                  SIMULASI QRIS // DEMO
                </div>
                <div className="font-mono text-base font-bold text-[#0C0E10] lk-tabular">
                  TOTAL {formatIdr(handoff.agreedPriceIdr)}
                </div>
              </div>

              <div className="space-y-0.5 font-mono text-[11px] leading-snug text-[#0C0E10]">
                <p>Scan QRIS atau bayar tunai.</p>
                <p>Tunjukkan kode booking.</p>
              </div>

              <div className="space-y-2">
                <label className="flex min-h-[44px] w-full cursor-pointer items-center justify-center border border-[#0C0E10] px-3 font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#F5F4EE] lk-focus-light">
                  <span className="min-w-0 truncate">
                    {proofFileName ? `Bukti: ${proofFileName}` : "Pilih Bukti Transfer"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={handleProofChange}
                  />
                </label>

                {proofError && (
                  <p role="alert" className="font-mono text-[11px] text-[#C92A2A]">
                    {proofError}
                  </p>
                )}

                {proofPreviewUrl && (
                  <div className="flex items-center gap-2.5 border border-[#DCDAD0] bg-[#F5F4EE] p-2.5">
                    <img
                      src={proofPreviewUrl}
                      alt="Pratinjau bukti transfer"
                      width={160}
                      height={160}
                      className="w-16 h-16 shrink-0 object-cover border border-[#DCDAD0] bg-[#FFFFFF]"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-mono text-[10px] font-semibold uppercase text-[#0C0E10]">
                        TIDAK DIUNGGAH
                      </div>
                      <p className="font-mono text-[10px] text-[#5A626B]">
                        Pratinjau di browser saja.
                      </p>
                    </div>
                  </div>
                )}

                <a
                  href={handoff.sellerWhatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[44px] w-full items-center justify-center bg-[#087A42] px-3 text-center font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#FFFFFF] hover:brightness-95 lk-focus-light"
                >
                  Konfirmasi via WhatsApp
                </a>

                {onBackToStorefront && (
                  <button
                    type="button"
                    onClick={onBackToStorefront}
                    className="min-h-[44px] w-full border border-[#DCDAD0] bg-[#F5F4EE] px-3 font-mono text-xs font-semibold text-[#5A626B] hover:text-[#0C0E10] lk-focus-light"
                  >
                    &lt;- Etalase
                  </button>
                )}
              </div>
            </section>
          </div>
        </article>
      </main>

      <footer className="border-t border-[#DCDAD0] px-4 lg:px-8 py-3 font-mono text-[10px] text-[#5A626B] flex flex-wrap justify-between gap-2">
        <span>LAPAKKILAT // {handoff.storefrontSlug}</span>
        <span>ZERO LOGIN // COD</span>
      </footer>
    </div>
  );
}
