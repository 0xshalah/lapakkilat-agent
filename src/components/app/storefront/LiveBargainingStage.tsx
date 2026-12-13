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
    super(`Terlalu banyak tawaran. Coba lagi dalam ${retryAfterSeconds} detik.`);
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

const ROUND_STEPS: { round: 1 | 2 | 3; label: string }[] = [
  { round: 1, label: "R1 HOLD" },
  { round: 2, label: "R2 PAKET" },
  { round: 3, label: "R3 FINAL" },
];

const LOCK_STORAGE_PREFIX = "lapakkilat.lock-offer";

function itemLockLabel(item: PublicStorefrontItem): string {
  switch (item.status) {
    case "DEAL_PENDING_APPROVAL":
      return "DITINJAU";
    case "SOLD":
      return "TERJUAL";
    case "NEGOTIATING":
      return "DITAWAR";
    case "DRAFT":
      return "DRAF";
    case "AVAILABLE":
    default:
      return "TERSEDIA";
  }
}

const DISPLAY_LINE_MAX = 120;

/**
 * Splits agent copy into visible chunks of at most 120 characters so a long
 * reply can still be read in full without breaking the layout.
 */
function splitForDisplay(text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const safeWord =
      word.length > DISPLAY_LINE_MAX ? `${word.slice(0, DISPLAY_LINE_MAX - 3)}...` : word;
    if (!current) {
      current = safeWord;
      continue;
    }
    if (current.length + 1 + safeWord.length <= DISPLAY_LINE_MAX) {
      current = `${current} ${safeWord}`;
    } else {
      lines.push(current);
      current = safeWord;
    }
  }
  if (current) lines.push(current);

  if (lines.length === 0) return [text.slice(0, DISPLAY_LINE_MAX)];
  return lines;
}

function TurnText({ text }: { text: string }) {
  const paragraphs = splitForDisplay(text);
  const hasDetail = paragraphs.length > 1;

  return (
    <div className="space-y-1">
      <p className="line-clamp-3 text-sm leading-snug text-[#0C0E10] break-words">{text}</p>
      {hasDetail && (
        <details>
          <summary className="cursor-pointer list-none font-mono text-[10px] font-semibold uppercase text-[#087A42] underline underline-offset-2">
            Baca detail
          </summary>
          <div className="mt-1 space-y-1">
            {paragraphs.map((line, index) => (
              <p
                key={`${index}-${line.slice(0, 8)}`}
                className="text-sm leading-snug text-[#0C0E10] break-words"
              >
                {line}
              </p>
            ))}
          </div>
        </details>
      )}
    </div>
  );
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
      text: `Harga pajang ${formatIdr(item.displayPriceIdr)}. Ajukan tawaran; penjual yang menyetujui deal.`,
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
        setPollError("Gagal cek status. Mencoba lagi.");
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
      setFormError("Nominal harus lebih dari 0.");
      return;
    }
    if (buyerName.trim().length < 2) {
      setFormError("Isi nama dulu.");
      return;
    }
    if (phoneDigits.length < 8) {
      setFormError("Nomor WA minimal 8 digit.");
      return;
    }
    if (!evaluateTurn && !onSubmitDeal) {
      setFormError("Kanal evaluasi belum siap.");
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
        throw new Error("Server tidak mengembalikan evaluasi.");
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
          error instanceof Error ? error.message : "Tawaran gagal. Coba lagi.",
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
      <header className="border-b border-[#DCDAD0] px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="min-h-[44px] font-mono text-xs font-semibold text-[#0C0E10] hover:text-[#087A42] lk-focus-light"
          >
            &lt;- Etalase
          </button>
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-light.svg"
            alt="LapakKilat AGENT"
            width={120}
            height={24}
            className="h-6 w-auto shrink-0"
          />
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#5A626B]">
          <span className="min-w-0 break-words">
            TAMU:{" "}
            {buyerName.trim() ? buyerName.trim().toUpperCase() : "TANPA NAMA"}
          </span>
          <span className="lk-tabular">
            WA: {phoneDigits.length >= 8 ? maskPhone(buyerPhone) : "BELUM"}
          </span>
          <span className="min-w-0 border border-[#DCDAD0] bg-[#FFFFFF] px-2 py-0.5 text-[#0C0E10] break-words">
            COD: {codLocation}
          </span>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#DCDAD0]">
        <aside className="lg:col-span-5 p-4 lg:p-6 flex flex-col gap-4">
          <div className="space-y-3">
            <div className="aspect-square w-full max-w-md mx-auto overflow-hidden border border-[#DCDAD0] bg-[#ECEAE2]">
              <img
                src={item.imageSrc}
                alt={item.name}
                width={640}
                height={640}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10px] uppercase text-[#5A626B]">
                <span>UNIT #{item.code}</span>
                <span>{item.conditionScore}% MULUS</span>
                <span>{item.activeBiddersCount} PENAWAR</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold leading-tight tracking-[-0.02em] break-words">
                {item.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-lg font-bold text-[#0C0E10] lk-tabular">
                  {formatIdr(item.displayPriceIdr)}
                </span>
                <span className="inline-block border border-[#087A42] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#087A42]">
                  {itemLockLabel(item)}
                </span>
              </div>
              <p className="border border-[#DCDAD0] bg-[#FFFFFF] px-2.5 py-1.5 font-mono text-[11px] leading-snug text-[#5A626B] break-words">
                {item.conditionNotes}
              </p>
            </div>
          </div>

          {activeBundle && partnerItem && (
            <div className="border border-[#DCDAD0] border-t-4 border-t-[#087A42] bg-[#FFFFFF] p-3 space-y-2">
              <div className="font-mono text-[10px] uppercase text-[#087A42]">
                PAKET AKTIF // {activeBundle.id.toUpperCase()}
              </div>
              <div className="flex items-center gap-2.5">
                <img
                  src={partnerItem.imageSrc}
                  alt={partnerItem.name}
                  width={640}
                  height={640}
                  loading="lazy"
                  className="w-12 h-12 shrink-0 object-cover border border-[#DCDAD0] bg-[#ECEAE2]"
                />
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-semibold leading-snug break-words">
                    {activeBundle.name}
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2 font-mono text-xs lk-tabular">
                    <span className="font-bold">{formatIdr(activeBundle.bundlePriceIdr)}</span>
                    <span className="text-[#087A42]">HEMAT {formatIdr(activeBundle.savingsIdr)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <p className="font-mono text-[10px] text-[#5A626B]">COD 1 jam menaikkan prioritas.</p>
        </aside>

        <section className="lg:col-span-7 bg-[#FFFFFF] flex flex-col">
          <div className="border-b border-[#DCDAD0]">
            <div className="grid grid-cols-3 border-b border-[#DCDAD0] text-center font-mono text-[10px] uppercase">
              {ROUND_STEPS.map((step, index) => (
                <div
                  key={step.round}
                  aria-current={round === step.round ? "step" : undefined}
                  className={`px-1 py-2 leading-tight ${
                    round === step.round
                      ? "bg-[#087A42] font-bold text-[#FFFFFF]"
                      : "bg-[#F5F4EE] text-[#5A626B]"
                  } ${index === 1 ? "border-x border-[#DCDAD0]" : ""}`}
                >
                  {step.label}
                </div>
              ))}
            </div>
            {remainingLockSeconds !== null && (
              <div className="border-b border-[#B45309]/40 bg-[#F5F4EE] px-3 py-1.5 font-mono text-[10px] text-[#B45309] lk-tabular">
                {remainingLockSeconds > 0
                  ? `KUNCI FINAL // SISA ${minutesToClock(remainingLockSeconds)}`
                  : "KUNCI HANGUS // AJUKAN ULANG"}
              </div>
            )}
          </div>

          {isRateLimited && (
            <div
              role="alert"
              className="border-b border-[#C92A2A]/40 bg-[#FFFFFF] px-4 py-2 font-mono text-[11px] text-[#C92A2A] lk-tabular"
            >
              Terlalu banyak tawaran. Coba lagi dalam {rateLimitSecondsLeft} detik.
            </div>
          )}

          {isItemLocked && (
            <div className="border-b border-[#DCDAD0] bg-[#F5F4EE] px-4 py-2 font-mono text-[11px] text-[#5A626B]">
              Unit {itemLockLabel(item)}. Form tawaran nonaktif.
            </div>
          )}

          {dealStatus === "DEAL_PENDING_APPROVAL" && (
            <div
              role="status"
              aria-live="polite"
              className="border-b border-[#B45309]/40 border-l-4 border-l-[#B45309] bg-[#FFF7EA] px-4 py-3 space-y-1.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#B45309] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]">
                  MENUNGGU PENJUAL
                </span>
                <span className="font-mono text-[10px] uppercase text-[#B45309]">
                  HITL GATE
                </span>
              </div>
              <p className="font-mono text-[11px] leading-snug text-[#0C0E10]">
                Status dicek tiap 3 detik. Penjual yang menekan setujui.
              </p>
            </div>
          )}

          {dealStatus === "APPROVED" && !handoff && (
            <div
              role="status"
              aria-live="polite"
              className="border-b border-[#087A42]/40 border-l-4 border-l-[#087A42] bg-[#FFFFFF] px-4 py-3 space-y-1.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#087A42] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]">
                  DEAL DISETUJUI
                </span>
              </div>
              <p className="font-mono text-[11px] leading-snug text-[#5A626B]">
                Struk menunggu data handoff dari server.
              </p>
            </div>
          )}

          {dealStatus === "REJECTED" && (
            <div
              role="status"
              className="border-b border-[#C92A2A]/40 border-l-4 border-l-[#C92A2A] bg-[#FFFFFF] px-4 py-3 space-y-2"
            >
              <span className="inline-block bg-[#C92A2A] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]">
                DITOLAK PENJUAL
              </span>
              <button
                type="button"
                onClick={resetDeal}
                className="block w-full sm:w-auto min-h-[44px] border border-[#0C0E10] px-4 font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#0C0E10] hover:text-[#FFFFFF] lk-focus-light"
              >
                Tawar Ulang
              </button>
            </div>
          )}

          {dealStatus === "EXPIRED" && (
            <div
              role="status"
              className="border-b border-[#DCDAD0] border-l-4 border-l-[#5A626B] bg-[#F5F4EE] px-4 py-3 space-y-2"
            >
              <span className="inline-block bg-[#5A626B] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#FFFFFF]">
                KEDALUWARSA
              </span>
              <button
                type="button"
                onClick={resetDeal}
                className="block w-full sm:w-auto min-h-[44px] border border-[#0C0E10] px-4 font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#0C0E10] hover:text-[#FFFFFF] lk-focus-light"
              >
                Tawar Ulang
              </button>
            </div>
          )}

          {pollError && (
            <div
              role="alert"
              className="border-b border-[#C92A2A]/40 bg-[#FFFFFF] px-4 py-2 font-mono text-[11px] text-[#C92A2A]"
            >
              {pollError}
            </div>
          )}

          <div aria-live="polite" className="flex-1 p-4 lg:p-5 space-y-3 overflow-y-auto">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={
                  turn.sender === "BUYER"
                    ? "ml-auto w-fit max-w-[92%] border border-[#DCDAD0] bg-[#F5F4EE] p-3 space-y-1"
                    : "mr-auto w-fit max-w-[92%] border border-[#DCDAD0] border-l-4 border-l-[#087A42] bg-[#FFFFFF] p-3 space-y-2"
                }
              >
                <div className="font-mono text-[10px] uppercase text-[#5A626B]">
                  {turn.sender === "BUYER"
                    ? `${buyerName.trim() ? buyerName.trim().toUpperCase() : "PEMBELI"} (KAMU)`
                    : "AGEN"}
                </div>
                <TurnText text={turn.text} />

                {(turn.counterBundle || turn.lockedFinal) && (
                  <div className="border border-[#DCDAD0] border-t-4 border-t-[#087A42] bg-[#F5F4EE] p-3 space-y-2">
                    <div className="font-mono text-[10px] font-semibold uppercase text-[#B45309]">
                      {turn.lockedFinal
                        ? `PENAWARAN FINAL${
                            remainingLockSeconds !== null
                              ? ` // ${minutesToClock(remainingLockSeconds)}`
                              : ""
                          }`
                        : "USULAN PAKET"}
                    </div>
                    {turn.counterBundle && (
                      <div className="space-y-0.5">
                        <div className="text-sm font-semibold leading-snug break-words">
                          {turn.counterBundle.name}
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs lk-tabular">
                          <span className="font-bold">
                            {formatIdr(turn.counterBundle.bundlePriceIdr)}
                          </span>
                          <span className="text-[#087A42]">
                            HEMAT {formatIdr(turn.counterBundle.savingsIdr)}
                          </span>
                        </div>
                      </div>
                    )}
                    {!turn.counterBundle && turn.lockedFinal && turn.authorizedPriceIdr !== undefined && (
                      <div className="font-mono text-sm font-bold text-[#0C0E10] lk-tabular">
                        {formatIdr(turn.authorizedPriceIdr)}
                      </div>
                    )}
                    {turn.lockedFinal &&
                      turn.authorizedPriceIdr !== undefined &&
                      !isDealPending && (
                        <button
                          type="button"
                          onClick={() => void submitOffer(turn.authorizedPriceIdr as number)}
                          disabled={isFormDisabled}
                          className="w-full min-h-[44px] bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-bold uppercase tracking-[0.06em] px-3 hover:brightness-95 disabled:bg-[#DCDAD0] disabled:text-[#5A626B] lk-focus-light"
                        >
                          Ajukan {formatIdr(turn.authorizedPriceIdr)} ke Penjual
                        </button>
                      )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-[#DCDAD0] bg-[#F5F4EE] p-4 space-y-2.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={buyerName}
                onChange={(event) => setBuyerName(event.target.value)}
                placeholder="Nama"
                aria-label="Nama Panggilan"
                autoComplete="nickname"
                maxLength={40}
                className="min-h-[44px] w-full bg-[#FFFFFF] border border-[#DCDAD0] px-2.5 font-mono text-xs text-[#0C0E10]"
              />
              <input
                type="tel"
                value={buyerPhone}
                onChange={(event) => setBuyerPhone(event.target.value)}
                placeholder="Nomor WhatsApp"
                aria-label="Nomor WhatsApp"
                autoComplete="tel"
                inputMode="tel"
                maxLength={20}
                className="min-h-[44px] w-full bg-[#FFFFFF] border border-[#DCDAD0] px-2.5 font-mono text-xs text-[#0C0E10] lk-tabular"
              />
            </div>

            <input
              type="text"
              value={userMessage}
              onChange={(event) => setUserMessage(event.target.value)}
              placeholder="Pesan (opsional)"
              aria-label="Pesan untuk agen"
              maxLength={120}
              className="min-h-[44px] w-full bg-[#FFFFFF] border border-[#DCDAD0] px-2.5 font-mono text-xs text-[#0C0E10]"
            />

            <label className="flex flex-col gap-1 font-mono text-[10px] uppercase text-[#5A626B]">
              Tawaran (Rp)
              <input
                type="number"
                step={5000}
                min={0}
                value={offerIdr}
                onChange={(event) => setOfferIdr(Number(event.target.value))}
                className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#0C0E10] px-3 font-mono text-sm text-[#0C0E10] lk-tabular sm:max-w-[12rem]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] uppercase text-[#5A626B]">Waktu Ambil</span>
                <div className="flex flex-wrap gap-1.5">
                  {PICKUP_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPickupSpeed(option.value)}
                      aria-pressed={pickupSpeed === option.value}
                      className={`min-h-[44px] px-2.5 border font-mono text-[11px] ${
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
                <span className="font-mono text-[10px] uppercase text-[#5A626B]">Bayar</span>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPaymentMethod(option.value)}
                      aria-pressed={paymentMethod === option.value}
                      className={`min-h-[44px] px-2.5 border font-mono text-[11px] ${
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
            </div>

            <button
              type="submit"
              disabled={isFormDisabled}
              className="w-full min-h-[44px] bg-[#0C0E10] text-[#FFFFFF] font-mono text-xs font-bold uppercase tracking-[0.08em] px-4 hover:bg-[#087A42] disabled:bg-[#DCDAD0] disabled:text-[#5A626B] lk-focus-light"
            >
              {isSubmitting ? "Mengevaluasi..." : "Kirim Tawaran"}
            </button>

            {formError && (
              <p role="alert" className="font-mono text-[11px] text-[#C92A2A]">
                {formError}
              </p>
            )}

            <p className="font-mono text-[10px] text-[#5A626B]">
              Struk terbit hanya setelah penjual setuju.
            </p>
          </form>
        </section>
      </main>
    </div>
  );
}
