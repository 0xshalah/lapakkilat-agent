"use client";

import React, { useEffect, useState } from "react";

import { formatIdr, maskPhone, minutesToClock } from "@/domain/format";
import type {
  ApprovedDealHandoff,
  ConcessionEvaluation,
  DealStatus,
  DynamicBundle,
  PaymentMethod,
  PickupSpeed,
  PublicStorefrontItem,
} from "@/domain/types";
import { PostApprovalHandoffReceipt } from "./PostApprovalHandoffReceipt";

/**
 * Thrown by the transport layer when the API answers HTTP 429.
 * The stage renders the remaining seconds from the Retry-After header.
 */
export class RateLimitError extends Error {
  retryAfterSeconds: number;

  constructor(retryAfterSeconds: number) {
    super(`RATE_LIMITED_${retryAfterSeconds}`);
    this.name = "RateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export interface BargainTurnPayload {
  itemId: string;
  round: number;
  buyerOfferIdr: number;
  userMessage?: string;
  buyerName: string;
  buyerPhone: string;
  pickupSpeed: PickupSpeed;
  paymentMethod: PaymentMethod;
}

export interface EvaluateTurnInput {
  round: number;
  buyerOfferIdr: number;
  userMessage?: string;
  itemId?: string;
  buyerName?: string;
  buyerPhone?: string;
  pickupSpeed?: PickupSpeed;
  paymentMethod?: PaymentMethod;
}

interface ChatTurn {
  id: string;
  sender: "BUYER" | "AGENT";
  text: string;
  counterBundle?: DynamicBundle;
  authorizedPriceIdr?: number;
  lockedFinal?: boolean;
}

interface LiveBargainingStageProps {
  storefrontSlug: string;
  storefrontTitle: string;
  codLocation: string;
  item: PublicStorefrontItem;
  partnerItem?: PublicStorefrontItem;
  activeBundle?: DynamicBundle;
  onSubmitDeal?: (
    payload: BargainTurnPayload,
  ) => Promise<{ evaluation?: ConcessionEvaluation; dealId?: string } | void>;
  evaluateTurn?: (
    input: EvaluateTurnInput,
  ) => Promise<{ evaluation: ConcessionEvaluation; dealId?: string }>;
  onPollDeal?: () => Promise<{ status: DealStatus; handoff?: ApprovedDealHandoff }>;
  onBackToStorefront?: () => void;
  /** Absolute ISO timestamp for the locked offer. Survives a page refresh. */
  lockExpiresAt?: string | null;
}

const PICKUP_OPTIONS: { value: PickupSpeed; label: string }[] = [
  { value: "COD_1_HOUR", label: "COD 1 Jam" },
  { value: "TODAY", label: "Hari Ini" },
  { value: "NEXT_WEEK", label: "Minggu Depan" },
];

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: "COD_CASH", label: "COD Tunai" },
  { value: "QRIS_NOW", label: "QRIS Sekarang" },
];

const PICKUP_LABEL: Record<PickupSpeed, string> = {
  COD_1_HOUR: "COD 1 JAM",
  TODAY: "HARI INI",
  NEXT_WEEK: "MINGGU DEPAN",
};

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  COD_CASH: "COD TUNAI",
  QRIS_NOW: "QRIS SEKARANG",
  TRANSFER: "TRANSFER",
};

const LOCK_STORAGE_PREFIX = "lapakkilat.lock-offer";

function itemLockLabel(item: PublicStorefrontItem): string {
  switch (item.status) {
    case "DEAL_PENDING_APPROVAL":
      return "SEDANG DITINJAU DEAL";
    case "SOLD":
      return "TERJUAL [LOCKED]";
    case "NEGOTIATING":
      return "NEGOSIASI BERJALAN";
    case "DRAFT":
      return "BELUM DIPUBLIKASIKAN";
    case "AVAILABLE":
    default:
      return "TERSEDIA";
  }
}

export function LiveBargainingStage({
  storefrontSlug,
  storefrontTitle,
  codLocation,
  item,
  partnerItem,
  activeBundle,
  onSubmitDeal,
  evaluateTurn,
  onPollDeal,
  onBackToStorefront,
  lockExpiresAt = null,
}: LiveBargainingStageProps) {
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [round, setRound] = useState<1 | 2 | 3>(1);
  const [offerIdr, setOfferIdr] = useState<number>(() =>
    Math.max(1000, Math.round((item.displayPriceIdr * 0.85) / 1000) * 1000),
  );
  const [pickupSpeed, setPickupSpeed] = useState<PickupSpeed>("COD_1_HOUR");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD_CASH");
  const [turns, setTurns] = useState<ChatTurn[]>(() => [
    {
      id: "intro",
      sender: "AGENT",
      text: `${item.name} dipajang ${formatIdr(item.displayPriceIdr)}. Ajukan tawaran, agen mengevaluasi lewat mesin backend. Deal baru final setelah penjual menyetujui di dashboard.`,
    },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);
  const [dealId, setDealId] = useState<string | null>(null);
  const [dealStatus, setDealStatus] = useState<DealStatus | null>(null);
  const [handoff, setHandoff] = useState<ApprovedDealHandoff | null>(null);
  const [lockDeadline, setLockDeadline] = useState<number | null>(() => {
    if (!lockExpiresAt) return null;
    const parsed = Date.parse(lockExpiresAt);
    return Number.isFinite(parsed) ? parsed : null;
  });
  const [rateLimitUntil, setRateLimitUntil] = useState<number | null>(null);
  const [clockNow, setClockNow] = useState<number>(() => Date.now());

  const isItemLocked = item.status !== "AVAILABLE";
  const isDealPending =
    dealStatus === "DEAL_PENDING_APPROVAL" || dealStatus === "APPROVED";
  const remainingLockSeconds =
    lockDeadline === null ? null : Math.max(0, Math.ceil((lockDeadline - clockNow) / 1000));
  const rateLimitSecondsLeft =
    rateLimitUntil === null ? 0 : Math.max(0, Math.ceil((rateLimitUntil - clockNow) / 1000));
  const isRateLimited = rateLimitSecondsLeft > 0;
  const phoneDigits = buyerPhone.replace(/\D/g, "");
  const lockStorageKey = `${LOCK_STORAGE_PREFIX}:${storefrontSlug}:${item.id}`;

  useEffect(() => {
    if (lockDeadline === null && rateLimitUntil === null) return;
    const timer = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [lockDeadline, rateLimitUntil]);

  useEffect(() => {
    if (!lockExpiresAt) return;
    const parsed = Date.parse(lockExpiresAt);
    if (Number.isFinite(parsed)) {
      setLockDeadline(parsed);
      setClockNow(Date.now());
    }
  }, [lockExpiresAt]);

  /**
   * The lock deadline is an absolute epoch timestamp, never a decrementing
   * counter. Restoring it from sessionStorage keeps the remaining time honest
   * across a refresh instead of restarting the 15 minute window.
   */
  useEffect(() => {
    if (lockExpiresAt) return;
    try {
      const stored = window.sessionStorage.getItem(lockStorageKey);
      if (!stored) return;
      const parsed = Number(stored);
      if (Number.isFinite(parsed) && parsed > Date.now()) {
        setLockDeadline(parsed);
        setClockNow(Date.now());
      } else {
        window.sessionStorage.removeItem(lockStorageKey);
      }
    } catch {
      // Storage can be blocked; the timer still works for this page view.
    }
  }, [lockExpiresAt, lockStorageKey]);

  /**
   * Poll the server for the real deal status. The receipt is never built
   * locally: it can only render from an APPROVED response with a handoff.
   */
  useEffect(() => {
    if (!dealId || !onPollDeal || handoff) return;
    if (dealStatus !== "DEAL_PENDING_APPROVAL" && dealStatus !== "APPROVED") return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const run = async () => {
      try {
        const result = await onPollDeal();
        if (cancelled) return;
        setPollError(null);
        setDealStatus(result.status);
        if (result.status === "APPROVED") {
          if (result.handoff) {
            setHandoff(result.handoff);
            return;
          }
        }
        if (result.status === "REJECTED" || result.status === "EXPIRED") return;
        timer = setTimeout(run, 3000);
      } catch (error) {
        if (cancelled) return;
        if (error instanceof RateLimitError) {
          const seconds = Math.max(1, error.retryAfterSeconds);
          setRateLimitUntil(Date.now() + seconds * 1000);
          setClockNow(Date.now());
          timer = setTimeout(run, Math.max(3000, seconds * 1000));
          return;
        }
        setPollError("Gagal memeriksa status deal. Mencoba lagi tiap 3 detik.");
        timer = setTimeout(run, 3000);
      }
    };

    timer = setTimeout(run, 3000);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [dealId, dealStatus, handoff, onPollDeal]);

  const submitOffer = async (amount: number, note?: string) => {
    if (isItemLocked || isRateLimited || isSubmitting) return;

    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Masukkan nominal tawaran lebih dari 0.");
      return;
    }
    if (buyerName.trim().length < 2) {
      setFormError("Isi nama panggilan dulu. Pembeli tidak perlu membuat akun.");
      return;
    }
    if (phoneDigits.length < 8) {
      setFormError("Nomor WhatsApp minimal 8 digit.");
      return;
    }
    if (!evaluateTurn && !onSubmitDeal) {
      setFormError("Kanal evaluasi tawaran belum tersambung.");
      return;
    }

    const message = note ?? userMessage.trim();
    const payload: BargainTurnPayload = {
      itemId: item.id,
      round,
      buyerOfferIdr: amount,
      userMessage: message || undefined,
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      pickupSpeed,
      paymentMethod,
    };

    setIsSubmitting(true);
    setFormError(null);

    try {
      let evaluation: ConcessionEvaluation | null = null;
      let returnedDealId: string | undefined;

      if (evaluateTurn) {
        const result = await evaluateTurn({
          round,
          buyerOfferIdr: amount,
          userMessage: message || undefined,
          itemId: item.id,
          buyerName: payload.buyerName,
          buyerPhone: payload.buyerPhone,
          pickupSpeed,
          paymentMethod,
        });
        evaluation = result?.evaluation ?? null;
        returnedDealId = result?.dealId;
      } else if (onSubmitDeal) {
        const result = await onSubmitDeal(payload);
        if (result && typeof result === "object") {
          evaluation = result.evaluation ?? null;
          returnedDealId = result.dealId;
        }
      }

      if (!evaluation) {
        throw new Error("Server tidak mengembalikan evaluasi tawaran.");
      }

      setTurns((previous) => [
        ...previous,
        {
          id: `buyer_${Date.now()}`,
          sender: "BUYER",
          text: `Tawaran ${formatIdr(amount)} // ${PICKUP_LABEL[pickupSpeed]} // ${PAYMENT_LABEL[paymentMethod]}${
            message ? ` // "${message}"` : ""
          }`,
        },
        {
          id: `agent_${Date.now()}`,
          sender: "AGENT",
          text: evaluation.message,
          counterBundle:
            evaluation.decision === "COUNTER_BUNDLE" ? evaluation.bundleProposal ?? activeBundle : undefined,
          authorizedPriceIdr: evaluation.authorizedPriceIdr,
          lockedFinal: evaluation.decision === "LOCKED_FINAL_OFFER",
        },
      ]);

      setRound(
        Math.min(3, Math.max(round + 1, evaluation.round + 1)) as 1 | 2 | 3,
      );

      if (evaluation.lockExpiresMinutes) {
        const deadline = Date.now() + evaluation.lockExpiresMinutes * 60 * 1000;
        setLockDeadline(deadline);
        setClockNow(Date.now());
        try {
          window.sessionStorage.setItem(lockStorageKey, String(deadline));
        } catch {
          // Non fatal: the countdown still runs from the absolute deadline.
        }
      }

      if (evaluation.decision === "ACCEPT_TO_HITL") {
        setDealId(returnedDealId ?? null);
        setDealStatus("DEAL_PENDING_APPROVAL");
        setUserMessage("");
      }

      if (returnedDealId && evaluation.decision !== "ACCEPT_TO_HITL") {
        setDealId(returnedDealId);
      }
    } catch (error) {
      if (error instanceof RateLimitError) {
        const seconds = Math.max(1, error.retryAfterSeconds);
        setRateLimitUntil(Date.now() + seconds * 1000);
        setClockNow(Date.now());
      } else {
        setFormError(
          error instanceof Error
            ? error.message
            : "Tawaran gagal dikirim. Periksa koneksi lalu coba lagi.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitOffer(offerIdr);
  };

  const resetDeal = () => {
    setDealId(null);
    setDealStatus(null);
    setPollError(null);
    setRound(1);
  };

  if (dealStatus === "APPROVED" && handoff) {
    return (
      <PostApprovalHandoffReceipt
        handoff={handoff}
        onBackToStorefront={onBackToStorefront}
      />
    );
  }

  const isFormDisabled = isSubmitting || isItemLocked || isDealPending || isRateLimited;

  return (
    <div
      data-polarity="light"
      className="min-h-screen bg-[#F5F4EE] text-[#0C0E10] font-sans flex flex-col"
    >
      <header className="border-b border-[#DCDAD0] px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="min-h-[44px] font-mono text-xs font-semibold text-[#0C0E10] hover:text-[#087A42] lk-focus-light"
          >
            &lt;- Kembali ke /s/{storefrontSlug}
          </button>
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-light.svg"
            alt="LapakKilat AGENT"
            width={120}
            height={24}
            className="h-6 w-auto"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#5A626B]">
          <span>
            SESI TAMU:{" "}
            <strong className="text-[#0C0E10]">
              {buyerName.trim() ? buyerName.trim().toUpperCase() : "TAMU"} (
              {phoneDigits.length >= 8 ? maskPhone(buyerPhone) : "WA BELUM DIISI"})
            </strong>{" "}
            | ZERO LOGIN
          </span>
          <span className="border border-[#DCDAD0] bg-[#FFFFFF] px-2.5 py-1 text-[#0C0E10]">
            COD: {codLocation}
          </span>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#DCDAD0]">
        <aside className="lg:col-span-5 p-5 lg:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="aspect-square w-full max-w-md mx-auto bg-[#ECEAE2] border border-[#DCDAD0] overflow-hidden">
              <img
                src={item.imageSrc}
                alt={item.name}
                width={640}
                height={640}
                className="w-full h-full object-cover"
              />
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
              <div className="font-mono text-[11px] uppercase text-[#5A626B]">
                STATUS UNIT: {itemLockLabel(item)}
              </div>
            </div>
          </div>

          {activeBundle && partnerItem && (
            <div className="border border-[#DCDAD0] border-t-4 border-t-[#087A42] bg-[#FFFFFF] p-4 space-y-3">
              <div className="font-mono text-xs uppercase text-[#087A42]">
                PAKET AKTIF // {activeBundle.id.toUpperCase()}
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={partnerItem.imageSrc}
                  alt={partnerItem.name}
                  width={640}
                  height={640}
                  loading="lazy"
                  className="w-16 h-16 object-cover border border-[#DCDAD0] bg-[#ECEAE2]"
                />
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[#0C0E10]">{activeBundle.name}</div>
                  <div className="font-mono text-xs font-bold text-[#0C0E10] lk-tabular">
                    {formatIdr(activeBundle.bundlePriceIdr)}
                  </div>
                </div>
              </div>
              <p className="font-mono text-[11px] text-[#5A626B]">
                Partner paket: {partnerItem.name}. Tawarkan paket ini lewat pesan untuk hemat{" "}
                {formatIdr(activeBundle.savingsIdr)}.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <div className="font-mono text-xs uppercase text-[#0C0E10]">
              [ {item.activeBiddersCount} PENAWAR AKTIF // ANTREAN TIME-VALUE ]
            </div>
            <div className="border border-[#C92A2A]/40 border-l-4 border-l-[#C92A2A] bg-[#FFFFFF] p-3.5 font-mono text-xs text-[#C92A2A]">
              <strong>UPDATE ANTREAN:</strong> Penawar lain siap COD hari ini. Pilih COD 1 Jam untuk
              naik peringkat #1.
            </div>
            <p className="font-mono text-[10px] text-[#5A626B] leading-relaxed">
              Nomor WhatsApp pembeli selalu dimask sebelum ditampilkan. Nomor lengkap hanya dikirim
              ke server untuk serah terima.
            </p>
          </div>
        </aside>

        <section className="lg:col-span-7 bg-[#FFFFFF] flex flex-col justify-between">
          <div className="p-5 border-b border-[#DCDAD0]">
            <div className="grid grid-cols-3 border border-[#DCDAD0] font-mono text-[11px] text-center uppercase">
              <div
                className={`p-2.5 ${
                  round === 1
                    ? "bg-[#087A42] text-[#FFFFFF] font-bold"
                    : "bg-[#F5F4EE] text-[#5A626B]"
                }`}
              >
                PUTARAN 1: HOLD
              </div>
              <div
                className={`p-2.5 border-x border-[#DCDAD0] ${
                  round === 2
                    ? "bg-[#087A42] text-[#FFFFFF] font-bold"
                    : "bg-[#F5F4EE] text-[#5A626B]"
                }`}
              >
                PUTARAN 2: COUNTER-BUNDLE
              </div>
              <div
                className={`p-2.5 ${
                  round === 3
                    ? "bg-[#087A42] text-[#FFFFFF] font-bold"
                    : "bg-[#F5F4EE] text-[#5A626B]"
                }`}
              >
                PUTARAN 3: FINAL LOCK
              </div>
            </div>
            {remainingLockSeconds !== null && (
              <div className="mt-2 border border-[#B45309]/40 border-l-4 border-l-[#B45309] bg-[#F5F4EE] px-3 py-2 font-mono text-[11px] text-[#B45309] lk-tabular">
                LOCKED FINAL OFFER //{" "}
                {remainingLockSeconds > 0
                  ? `SISA ${minutesToClock(remainingLockSeconds)}`
                  : "OFFER HANGUS // AJUKAN ULANG"}
              </div>
            )}
          </div>

          {isRateLimited && (
            <div
              role="alert"
              className="border-b border-[#C92A2A]/40 bg-[#FFFFFF] px-5 py-3 font-mono text-xs text-[#C92A2A] lk-tabular"
            >
              BATAS TAWAR TERCAPAI // COBA LAGI DALAM {minutesToClock(rateLimitSecondsLeft)}
            </div>
          )}

          {isItemLocked && (
            <div className="border-b border-[#DCDAD0] bg-[#F5F4EE] px-5 py-3 font-mono text-xs text-[#5A626B]">
              UNIT {itemLockLabel(item)} // FORM TAWAR DINONAKTIFKAN. Halaman ini tetap terbuka
              untuk memantau antrean.
            </div>
          )}

          {dealStatus === "DEAL_PENDING_APPROVAL" && (
            <div
              role="status"
              aria-live="polite"
              className="border-b border-[#B45309]/40 border-l-4 border-l-[#B45309] bg-[#F5F4EE] px-5 py-4 space-y-1.5"
            >
              <div className="font-mono text-xs font-bold uppercase text-[#B45309]">
                MENUNGGU PERSETUJUAN PENJUAL
              </div>
              <div className="font-mono text-[11px] text-[#0C0E10] lk-tabular">
                DEAL ID: {dealId ?? "BELUM DIBERIKAN SERVER"}
              </div>
              <p className="font-mono text-[11px] text-[#5A626B] leading-relaxed">
                Halaman ini memeriksa status deal tiap 3 detik. Deal belum final sampai penjual
                menekan Setujui di dashboard.
              </p>
            </div>
          )}

          {dealStatus === "APPROVED" && !handoff && (
            <div
              role="status"
              aria-live="polite"
              className="border-b border-[#087A42]/40 border-l-4 border-l-[#087A42] bg-[#F5F4EE] px-5 py-4 space-y-1.5"
            >
              <div className="font-mono text-xs font-bold uppercase text-[#087A42]">
                DEAL DISETUJUI // MENUNGGU DATA HANDOFF
              </div>
              <p className="font-mono text-[11px] text-[#5A626B] leading-relaxed">
                Struk belum ditampilkan karena server belum mengirim data handoff lengkap.
              </p>
            </div>
          )}

          {dealStatus === "REJECTED" && (
            <div
              role="status"
              className="border-b border-[#C92A2A]/40 border-l-4 border-l-[#C92A2A] bg-[#F5F4EE] px-5 py-4 space-y-2"
            >
              <div className="font-mono text-xs font-bold uppercase text-[#C92A2A]">
                DEAL DITOLAK PENJUAL
              </div>
              <button
                type="button"
                onClick={resetDeal}
                className="min-h-[44px] border border-[#0C0E10] px-4 py-2 font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#0C0E10] hover:text-[#FFFFFF] lk-focus-light"
              >
                Ajukan Tawaran Baru
              </button>
            </div>
          )}

          {dealStatus === "EXPIRED" && (
            <div
              role="status"
              className="border-b border-[#DCDAD0] border-l-4 border-l-[#5A626B] bg-[#F5F4EE] px-5 py-4 space-y-2"
            >
              <div className="font-mono text-xs font-bold uppercase text-[#5A626B]">
                DEAL KEDALUWARSA
              </div>
              <button
                type="button"
                onClick={resetDeal}
                className="min-h-[44px] border border-[#0C0E10] px-4 py-2 font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#0C0E10] hover:text-[#FFFFFF] lk-focus-light"
              >
                Mulai Negosiasi Lagi
              </button>
            </div>
          )}

          {pollError && (
            <div
              role="alert"
              className="border-b border-[#C92A2A]/40 bg-[#FFFFFF] px-5 py-2 font-mono text-[11px] text-[#C92A2A]"
            >
              {pollError}
            </div>
          )}

          <div
            aria-live="polite"
            className="flex-1 p-5 lg:p-6 space-y-4 overflow-y-auto"
          >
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
                  {turn.sender === "BUYER"
                    ? `${buyerName.trim() ? buyerName.trim().toUpperCase() : "PEMBELI"} (KAMU)`
                    : "LAPAKKILAT AGENT (BACKEND GUARD)"}
                </div>
                <p className="text-sm text-[#0C0E10] leading-relaxed">{turn.text}</p>

                {(turn.counterBundle || turn.lockedFinal) && (
                  <div className="border border-[#DCDAD0] border-t-4 border-t-[#087A42] bg-[#F5F4EE] p-4 space-y-3">
                    <div className="font-mono text-xs text-[#B45309] font-semibold">
                      {turn.lockedFinal
                        ? `PENAWARAN FINAL TERKUNCI${
                            remainingLockSeconds !== null
                              ? ` // SISA ${minutesToClock(remainingLockSeconds)}`
                              : ""
                          }`
                        : "USULAN PAKET HEMAT"}
                    </div>
                    {turn.counterBundle && (
                      <div className="font-bold text-sm text-[#0C0E10]">
                        {turn.counterBundle.name}: {formatIdr(turn.counterBundle.bundlePriceIdr)} (Hemat{" "}
                        {formatIdr(turn.counterBundle.savingsIdr)})
                      </div>
                    )}
                    {!turn.counterBundle && turn.lockedFinal && turn.authorizedPriceIdr !== undefined && (
                      <div className="font-bold text-sm text-[#0C0E10]">
                        Penawaran final: {formatIdr(turn.authorizedPriceIdr)}
                      </div>
                    )}
                    {turn.lockedFinal &&
                      turn.authorizedPriceIdr !== undefined &&
                      !isDealPending && (
                        <button
                          type="button"
                          onClick={() => void submitOffer(turn.authorizedPriceIdr as number)}
                          disabled={isFormDisabled}
                          className="w-full min-h-[44px] bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-bold uppercase tracking-[0.08em] px-3 py-3 hover:brightness-95 disabled:bg-[#DCDAD0] disabled:text-[#5A626B] lk-focus-light"
                        >
                          Ajukan {formatIdr(turn.authorizedPriceIdr)} ke Penjual -&gt;
                        </button>
                      )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-[#DCDAD0] bg-[#F5F4EE] p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
              <input
                type="text"
                value={buyerName}
                onChange={(event) => setBuyerName(event.target.value)}
                placeholder="Nama Panggilan (Zero Login)"
                aria-label="Nama Panggilan"
                autoComplete="nickname"
                className="min-h-[44px] bg-[#FFFFFF] border border-[#DCDAD0] px-2.5 py-1.5 text-[#0C0E10]"
              />
              <input
                type="tel"
                value={buyerPhone}
                onChange={(event) => setBuyerPhone(event.target.value)}
                placeholder="Nomor WhatsApp"
                aria-label="Nomor WhatsApp"
                autoComplete="tel"
                inputMode="tel"
                className="min-h-[44px] bg-[#FFFFFF] border border-[#DCDAD0] px-2.5 py-1.5 text-[#0C0E10] lk-tabular"
              />
            </div>

            <label className="flex flex-col gap-1 font-mono text-[10px] uppercase text-[#5A626B]">
              Pesan untuk Agen (Opsional)
              <input
                type="text"
                value={userMessage}
                onChange={(event) => setUserMessage(event.target.value)}
                placeholder="Contoh: bisa COD 1 jam lagi"
                className="min-h-[44px] bg-[#FFFFFF] border border-[#DCDAD0] px-2.5 py-1.5 text-[#0C0E10]"
              />
            </label>

            <div className="flex flex-wrap items-end gap-3 font-mono text-xs">
              <label className="flex flex-col gap-1 text-[10px] uppercase text-[#5A626B]">
                Nominal Tawaran (Rp)
                <input
                  type="number"
                  step={5000}
                  min={0}
                  value={offerIdr}
                  onChange={(event) => setOfferIdr(Number(event.target.value))}
                  className="w-36 min-h-[44px] bg-[#FFFFFF] border border-[#0C0E10] px-3 py-2 text-sm text-[#0C0E10] lk-tabular"
                />
              </label>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase text-[#5A626B]">Pickup Speed</span>
                <div className="flex flex-wrap gap-1">
                  {PICKUP_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPickupSpeed(option.value)}
                      aria-pressed={pickupSpeed === option.value}
                      className={`min-h-[44px] px-2.5 py-2 border text-[11px] ${
                        pickupSpeed === option.value
                          ? "bg-[#0C0E10] text-[#FFFFFF] border-[#0C0E10]"
                          : "bg-[#FFFFFF] text-[#0C0E10] border-[#DCDAD0]"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase text-[#5A626B]">Metode Bayar</span>
                <div className="flex flex-wrap gap-1">
                  {PAYMENT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPaymentMethod(option.value)}
                      aria-pressed={paymentMethod === option.value}
                      className={`min-h-[44px] px-2.5 py-2 border text-[11px] ${
                        paymentMethod === option.value
                          ? "bg-[#0C0E10] text-[#FFFFFF] border-[#0C0E10]"
                          : "bg-[#FFFFFF] text-[#0C0E10] border-[#DCDAD0]"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isFormDisabled}
                className="ml-auto min-h-[44px] bg-[#0C0E10] text-[#FFFFFF] font-bold uppercase tracking-[0.08em] px-5 py-2.5 hover:bg-[#087A42] disabled:bg-[#DCDAD0] disabled:text-[#5A626B] lk-focus-light"
              >
                {isSubmitting ? "Mengevaluasi..." : "Kirim Tawaran"}
              </button>
            </div>

            {formError && (
              <p role="alert" className="font-mono text-[11px] text-[#C92A2A]">
                {formError}
              </p>
            )}

            <p className="font-mono text-[10px] text-[#5A626B] leading-relaxed">
              Tawaran dievaluasi mesin backend. Tidak ada struk yang dibuat di browser: struk hanya
              muncul setelah status deal APPROVED dari server.
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
