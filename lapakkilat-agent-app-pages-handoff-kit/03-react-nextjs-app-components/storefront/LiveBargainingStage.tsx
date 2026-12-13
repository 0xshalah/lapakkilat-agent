"use client";

import React, { useEffect, useState } from "react";
import type {
  ApprovedDealHandoff,
  DynamicBundle,
  PaymentMethod,
  PickupSpeed,
  PublicStorefrontItem,
} from "../shared/app.types";
import { formatIdr } from "../shared/negotiationEngine";
import { PostApprovalHandoffReceipt } from "./PostApprovalHandoffReceipt";

interface ChatTurn {
  id: string;
  sender: "BUYER" | "AGENT";
  timestamp: string;
  text: string;
  counterBundle?: DynamicBundle;
}

interface LiveBargainingStageProps {
  storefrontSlug: string;
  storefrontTitle: string;
  codLocation: string;
  item: PublicStorefrontItem;
  partnerItem?: PublicStorefrontItem;
  activeBundle?: DynamicBundle;
  onBackToStorefront?: () => void;
}

export function LiveBargainingStage({
  storefrontSlug,
  storefrontTitle,
  codLocation,
  item,
  partnerItem,
  activeBundle,
  onBackToStorefront,
}: LiveBargainingStageProps) {
  const [buyerName, setBuyerName] = useState("Rina");
  const [buyerPhone, setBuyerPhone] = useState("0812-****-4412");
  const [round, setRound] = useState<1 | 2 | 3>(2);
  const [offerIdr, setOfferIdr] = useState<number>(45000);
  const [pickupSpeed, setPickupSpeed] = useState<PickupSpeed>("COD_1_HOUR");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD_CASH");
  const [lockSeconds, setLockSeconds] = useState<number>(14 * 60 + 48);
  const [dealApproved, setDealApproved] = useState<boolean>(false);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: "t1",
      sender: "BUYER",
      timestamp: "14:45",
      text: "Kak, lampu mejanya boleh Rp 40.000? Saya bisa COD 1 jam lagi.",
    },
    {
      id: "t2",
      sender: "AGENT",
      timestamp: "14:46",
      text: "Satuan Rp 40.000 belum masuk ya, kondisi terdeteksi 90% mulus. Karena Kakak bisa COD 1 jam lagi, ambil paket hemat ini:",
      counterBundle: activeBundle,
    },
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setLockSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const mm = String(Math.floor(lockSeconds / 60)).padStart(2, "0");
  const ss = String(lockSeconds % 60).padStart(2, "0");

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const nextRound: 1 | 2 | 3 = round === 1 ? 2 : 3;
    setRound(nextRound);
    setTurns((prev) => [
      ...prev,
      {
        id: "b_" + Date.now(),
        sender: "BUYER",
        timestamp: "14:48",
        text: `Tawaran baru: ${formatIdr(offerIdr)} | ${pickupSpeed} | ${paymentMethod}`,
      },
      {
        id: "a_" + (Date.now() + 1),
        sender: "AGENT",
        timestamp: "14:48",
        text:
          nextRound === 3
            ? "Putaran 3 aktif: penawaran final terkunci selama 15 menit. Klik Terima Tawaran Final untuk masuk antrean persetujuan penjual."
            : "Tawaran diterima oleh mesin evaluasi backend. Pertimbangkan paket bundel untuk hemat lebih besar.",
        counterBundle: activeBundle,
      },
    ]);
  };

  if (dealApproved) {
    const handoff: ApprovedDealHandoff = {
      bookingCode: "LK-8842-KMG",
      storefrontSlug,
      storefrontTitle,
      targetLabel: activeBundle
        ? `${activeBundle.name} (${activeBundle.id})`
        : item.name,
      bundleId: activeBundle?.id,
      itemThumbnails: [
        { id: item.id, name: item.name, imageSrc: item.imageSrc },
        ...(partnerItem
          ? [{ id: partnerItem.id, name: partnerItem.name, imageSrc: partnerItem.imageSrc }]
          : []),
      ],
      agreedPriceIdr: activeBundle?.bundlePriceIdr ?? item.displayPriceIdr,
      savingsIdr: activeBundle?.savingsIdr ?? 0,
      buyerName,
      buyerPhoneMasked: buyerPhone,
      pickupScheduleLabel: "COD 1 Jam Lagi (15:30 WIB)",
      codLocation,
      sellerWhatsappHref: `https://wa.me/6281100009021?text=${encodeURIComponent(
        `Halo, saya ${buyerName} dengan Kode Booking LK-8842-KMG siap COD untuk ${activeBundle?.name ?? item.name}.`
      )}`,
      lockVersion: item.version + 1,
    };

    return (
      <PostApprovalHandoffReceipt
        handoff={handoff}
        onBackToStorefront={() => setDealApproved(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4EE] text-[#0C0E10] font-sans flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#DCDAD0] px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="font-mono text-xs font-semibold text-[#0C0E10] hover:underline"
          >
            &lt;- Kembali ke /s/{storefrontSlug}
          </button>
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-light.svg"
            alt="LapakKilat AGENT"
            className="h-6 w-auto"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#5A626B]">
          <span>SESI TAMU: <strong className="text-[#0C0E10]">{buyerName.toUpperCase()} ({buyerPhone})</strong> | ZERO LOGIN</span>
          <span className="border border-[#DCDAD0] bg-[#FFFFFF] px-2.5 py-1 text-[#0C0E10]">
            SISA WAKTU BAZAR: 23J 18M
          </span>
        </div>
      </header>

      {/* Main 42 / 58 Split Workspace */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#DCDAD0]">
        {/* Left Column (5/12): Studio Cutout + AI Condition + SSE Outbid Alert */}
        <aside className="lg:col-span-5 p-5 lg:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="aspect-square w-full max-w-md mx-auto bg-[#ECEAE2] border border-[#DCDAD0] overflow-hidden">
              <img src={item.imageSrc} alt={item.name} className="w-full h-full object-cover" />
            </div>

            <div className="space-y-1.5">
              <div className="font-mono text-[11px] text-[#5A626B] uppercase">
                BARANG #{item.code} // FOTO ASLI AI-VERIFIED
              </div>
              <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#0C0E10]">{item.name}</h1>
              <div className="font-mono text-lg font-bold text-[#0C0E10] lk-tabular">
                Harga Pajang: {formatIdr(item.displayPriceIdr)}
              </div>
              <div className="border border-[#DCDAD0] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#087A42]">
                {item.conditionNotes}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="font-mono text-xs uppercase text-[#0C0E10]">
              [ {item.activeBiddersCount} PENAWAR AKTIF // ANTREAN TIME-VALUE ]
            </div>
            <div className="border border-[#C92A2A]/40 border-l-4 border-l-[#C92A2A] bg-[#FFFFFF] p-3.5 font-mono text-xs text-[#C92A2A]">
              <strong>UPDATE ANTREAN:</strong> Penawar lain siap COD hari ini. Pilih COD 1 Jam untuk naik peringkat #1.
            </div>
          </div>
        </aside>

        {/* Right Column (7/12): Live-Bargaining Terminal */}
        <section className="lg:col-span-7 bg-[#FFFFFF] flex flex-col justify-between">
          {/* Concession Ladder Progress Bar */}
          <div className="p-5 border-b border-[#DCDAD0]">
            <div className="grid grid-cols-3 border border-[#DCDAD0] font-mono text-[11px] text-center uppercase">
              <div className={`p-2.5 ${round === 1 ? "bg-[#087A42] text-[#FFFFFF] font-bold" : "bg-[#F5F4EE] text-[#5A626B]"}`}>
                PUTARAN 1: HOLD
              </div>
              <div className={`p-2.5 border-x border-[#DCDAD0] ${round === 2 ? "bg-[#087A42] text-[#FFFFFF] font-bold" : "bg-[#F5F4EE] text-[#5A626B]"}`}>
                PUTARAN 2: COUNTER-BUNDLE {round === 2 ? "[AKTIF]" : ""}
              </div>
              <div className={`p-2.5 ${round === 3 ? "bg-[#087A42] text-[#FFFFFF] font-bold" : "bg-[#F5F4EE] text-[#5A626B]"}`}>
                PUTARAN 3: FINAL LOCK {mm}:{ss}
              </div>
            </div>
          </div>

          {/* Conversation Feed */}
          <div className="flex-1 p-5 lg:p-6 space-y-4 overflow-y-auto">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={
                  turn.sender === "BUYER"
                    ? "ml-auto max-w-xl bg-[#F5F4EE] border border-[#DCDAD0] p-4"
                    : "mr-auto max-w-xl bg-[#FFFFFF] border border-[#DCDAD0] border-l-4 border-l-[#087A42] p-4 space-y-3"
                }
              >
                <div className="font-mono text-[10px] uppercase text-[#5A626B]">
                  {turn.sender === "BUYER" ? `${buyerName.toUpperCase()} (KAMU)` : "LAPAKKILAT AGENT (BACKEND GUARD)"} | {turn.timestamp}
                </div>
                <p className="text-sm text-[#0C0E10] leading-relaxed">{turn.text}</p>

                {turn.counterBundle && (
                  <div className="border border-[#DCDAD0] border-t-4 border-t-[#087A42] bg-[#F5F4EE] p-4 space-y-3">
                    <div className="font-mono text-xs text-[#B45309] font-semibold lk-tabular">
                      LOCKED FINAL OFFER // TIMER HANGUS {mm}:{ss}
                    </div>
                    <div className="font-bold text-sm text-[#0C0E10]">
                      {turn.counterBundle.name}: {formatIdr(turn.counterBundle.bundlePriceIdr)} (Hemat {formatIdr(turn.counterBundle.savingsIdr)})
                    </div>
                    <button
                      type="button"
                      onClick={() => setDealApproved(true)}
                      className="w-full bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-bold uppercase tracking-[0.08em] py-3 hover:brightness-95 lk-focus-light"
                    >
                      Terima Tawaran Final {formatIdr(turn.counterBundle.bundlePriceIdr)} -&gt;
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Structured Offer Composer */}
          <form onSubmit={handleSubmitOffer} className="border-t border-[#DCDAD0] bg-[#F5F4EE] p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
              <input
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Nama Panggilan (Zero Login)"
                aria-label="Nama Panggilan"
                className="bg-[#FFFFFF] border border-[#DCDAD0] px-2.5 py-1.5 text-[#0C0E10]"
              />
              <input
                type="text"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="Nomor WhatsApp"
                aria-label="Nomor WhatsApp"
                className="bg-[#FFFFFF] border border-[#DCDAD0] px-2.5 py-1.5 text-[#0C0E10]"
              />
            </div>

            <div className="flex flex-wrap items-end gap-3 font-mono text-xs">
              <label className="flex flex-col gap-1 text-[10px] uppercase text-[#5A626B]">
                Nominal Tawaran (Rp)
                <input
                  type="number"
                  step={5000}
                  value={offerIdr}
                  onChange={(e) => setOfferIdr(Number(e.target.value))}
                  className="w-36 bg-[#FFFFFF] border border-[#0C0E10] px-3 py-2 text-sm text-[#0C0E10] lk-tabular"
                />
              </label>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase text-[#5A626B]">Pickup Speed</span>
                <div className="flex gap-1">
                  {([
                    ["COD_1_HOUR", "COD 1 Jam"],
                    ["TODAY", "Hari Ini"],
                    ["NEXT_WEEK", "Minggu Depan"],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPickupSpeed(val)}
                      className={`px-2.5 py-2 border text-[11px] ${
                        pickupSpeed === val
                          ? "bg-[#0C0E10] text-[#FFFFFF] border-[#0C0E10]"
                          : "bg-[#FFFFFF] text-[#0C0E10] border-[#DCDAD0]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase text-[#5A626B]">Metode Bayar</span>
                <div className="flex gap-1">
                  {([
                    ["COD_CASH", "COD Tunai"],
                    ["QRIS_NOW", "QRIS Sekarang"],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPaymentMethod(val)}
                      className={`px-2.5 py-2 border text-[11px] ${
                        paymentMethod === val
                          ? "bg-[#0C0E10] text-[#FFFFFF] border-[#0C0E10]"
                          : "bg-[#FFFFFF] text-[#0C0E10] border-[#DCDAD0]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="ml-auto bg-[#0C0E10] text-[#FFFFFF] font-bold uppercase tracking-[0.08em] px-5 py-2.5 hover:bg-[#087A42] lk-focus-light"
              >
                Kirim Tawaran
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
