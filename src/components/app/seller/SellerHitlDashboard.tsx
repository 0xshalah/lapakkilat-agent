"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatIdr, formatScore } from "@/domain/format";
import type {
  CompetingBid,
  PendingHitlDeal,
  SellerPrivateItem,
} from "@/domain/types";
import { AtomicConcurrencyLockNotice } from "../security/SecurityConcurrencyStates";
import {
  dealLockVersion,
  formatHoursLabel,
  isRecord,
  pickRerouteBundle,
  rankBids,
  readJsonBody,
} from "./sellerHelpers";

type ChannelId = "wa_group" | "ig_story" | "forum_local";
type CopyState = "idle" | "copied" | "error";

interface ApproveDealResult {
  ok: boolean;
  handoff?: unknown;
  conflict?: { currentVersion: number };
}

export interface SellerHitlDashboardProps {
  slug: string;
  revenueTargetIdr: number;
  initialCollectedIdr: number;
  initialHoursRemaining: number;
  initialItems: SellerPrivateItem[];
  initialPendingDeal: PendingHitlDeal;
  initialCompetingBids: CompetingBid[];
  initialBidsBenchmarkIdr: number;
  autoPitches: { wa_group: string; ig_story: string; forum_local: string };
  securityAuditLogs: string[];
  /**
   * Optional REST base (`/api/seller/hitl`). Only used when `onApproveDeal`
   * is not supplied, so a server page can wire the atomic approval endpoint
   * without passing a function across the RSC boundary.
   */
  hitlApiBasePath?: string;
  onApproveDeal?: (dealId: string, expectedVersion: number) => Promise<ApproveDealResult>;
  onRejectDeal?: (dealId: string) => Promise<{ ok: boolean }>;
  onApplyReroute?: (bundleId: string) => Promise<{ ok: boolean }>;
}

interface HandoffSummary {
  bookingCode?: string;
  storefrontSlug?: string;
  lockVersion?: number;
  approvedAt?: string;
  expiresAt?: string;
  pickupScheduleLabel?: string;
}

function toHandoffSummary(value: unknown): HandoffSummary | null {
  if (!isRecord(value)) return null;
  const summary: HandoffSummary = {};
  if (typeof value.bookingCode === "string") summary.bookingCode = value.bookingCode;
  if (typeof value.storefrontSlug === "string") summary.storefrontSlug = value.storefrontSlug;
  if (typeof value.lockVersion === "number" && Number.isFinite(value.lockVersion)) {
    summary.lockVersion = value.lockVersion;
  }
  if (typeof value.approvedAt === "string") summary.approvedAt = value.approvedAt;
  if (typeof value.expiresAt === "string") summary.expiresAt = value.expiresAt;
  if (typeof value.pickupScheduleLabel === "string") {
    summary.pickupScheduleLabel = value.pickupScheduleLabel;
  }
  return summary;
}

export function SellerHitlDashboard({
  slug,
  revenueTargetIdr,
  initialCollectedIdr,
  initialHoursRemaining,
  initialItems,
  initialPendingDeal,
  initialCompetingBids,
  initialBidsBenchmarkIdr,
  autoPitches,
  securityAuditLogs,
  hitlApiBasePath,
  onApproveDeal,
  onRejectDeal,
  onApplyReroute,
}: SellerHitlDashboardProps) {
  const [collectedIdr, setCollectedIdr] = useState(initialCollectedIdr);
  const [hoursRemaining, setHoursRemaining] = useState(initialHoursRemaining);
  const [items, setItems] = useState(initialItems);
  const [pendingDeal, setPendingDeal] = useState(initialPendingDeal);
  const [handoff, setHandoff] = useState<unknown>(null);
  const [conflict, setConflict] = useState<{
    currentVersion: number;
    attemptedVersion: number;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [rerouteApplied, setRerouteApplied] = useState(false);
  const [applyingReroute, setApplyingReroute] = useState(false);
  const [activePitchChannel, setActivePitchChannel] = useState<ChannelId>("wa_group");
  const [copyState, setCopyState] = useState<CopyState>("idle");

  const mountedRef = useRef(true);
  const actionInFlightRef = useRef(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  const apiApprove = useMemo(() => {
    if (onApproveDeal || !hitlApiBasePath) return undefined;
    return async (dealId: string, expectedVersion: number): Promise<ApproveDealResult> => {
      const response = await fetch(
        `${hitlApiBasePath}/${encodeURIComponent(dealId)}/approve`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ expectedVersion }),
        },
      );
      const body = await readJsonBody(response);

      const conflictRecord = body && isRecord(body.conflict) ? body.conflict : null;
      const currentVersion = conflictRecord?.currentVersion;
      const topLevelVersion = body?.currentVersion;

      if (response.status === 409) {
        const version =
          typeof currentVersion === "number" && Number.isFinite(currentVersion)
            ? currentVersion
            : typeof topLevelVersion === "number" && Number.isFinite(topLevelVersion)
              ? topLevelVersion
              : expectedVersion + 1;
        return { ok: false, conflict: { currentVersion: version } };
      }

      if (body && body.ok === false) {
        if (typeof currentVersion === "number" && Number.isFinite(currentVersion)) {
          return { ok: false, conflict: { currentVersion } };
        }
        return { ok: false };
      }

      if (!response.ok) return { ok: false };
      return { ok: true, handoff: body?.handoff };
    };
  }, [hitlApiBasePath, onApproveDeal]);

  const approveRunner = onApproveDeal ?? apiApprove;

  const apiReject = useMemo(() => {
    if (onRejectDeal || !hitlApiBasePath) return undefined;
    return async (dealId: string): Promise<{ ok: boolean }> => {
      const response = await fetch(`${hitlApiBasePath}/${encodeURIComponent(dealId)}/reject`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      const body = await readJsonBody(response);
      if (!response.ok) return { ok: false };
      return { ok: body ? body.ok !== false : true };
    };
  }, [hitlApiBasePath, onRejectDeal]);

  const rejectRunner = onRejectDeal ?? apiReject;
  const isDemoMode = !approveRunner && !rejectRunner && !onApplyReroute;

  const revenueGapIdr = Math.max(0, revenueTargetIdr - collectedIdr);
  const progressPct =
    revenueTargetIdr > 0 ? Math.min(100, Math.round((collectedIdr / revenueTargetIdr) * 100)) : 0;
  const filledSegments = Math.round((progressPct / 100) * 24);
  const availableCount = items.filter((item) => item.status === "AVAILABLE").length;

  // Server benchmark (pending deal display sum) wins; never a hardcoded 100000.
  const bidsBenchmarkIdr = useMemo(
    () =>
      Math.max(
        initialBidsBenchmarkIdr,
        initialPendingDeal.displaySumIdr,
        ...initialCompetingBids.map((bid) => bid.offerIdr),
        1,
      ),
    [initialBidsBenchmarkIdr, initialPendingDeal.displaySumIdr, initialCompetingBids],
  );

  const rankedBids = useMemo(
    () => rankBids(initialCompetingBids, bidsBenchmarkIdr, hoursRemaining),
    [initialCompetingBids, bidsBenchmarkIdr, hoursRemaining],
  );

  const rerouteSuggestion = useMemo(
    () => pickRerouteBundle(items, revenueTargetIdr, collectedIdr),
    [items, revenueTargetIdr, collectedIdr],
  );

  const handoffSummary = toHandoffSummary(handoff);
  const canAct = pendingDeal.status === "DEAL_PENDING_APPROVAL";

  const applyLocalApproval = useCallback(
    (handoffValue: unknown) => {
      setPendingDeal((prev) => (prev.status === "DEAL_PENDING_APPROVAL" ? { ...prev, status: "APPROVED" } : prev));
      setCollectedIdr((prev) => prev + initialPendingDeal.agreedPriceIdr);
      setItems((prev) =>
        prev.map((item) =>
          initialPendingDeal.itemIds.includes(item.id)
            ? { ...item, status: "SOLD", version: item.version + 1 }
            : item,
        ),
      );
      setHandoff(handoffValue);
      setConflict(null);
    },
    [initialPendingDeal.agreedPriceIdr, initialPendingDeal.itemIds],
  );

  const applyLocalRejection = useCallback(() => {
    setPendingDeal((prev) => (prev.status === "DEAL_PENDING_APPROVAL" ? { ...prev, status: "REJECTED" } : prev));
    setItems((prev) =>
      prev.map((item) =>
        initialPendingDeal.itemIds.includes(item.id)
          ? { ...item, status: "AVAILABLE", version: item.version + 1 }
          : item,
      ),
    );
    setHandoff(null);
    setConflict(null);
  }, [initialPendingDeal.itemIds]);

  const handleApproveDeal = async () => {
    if (!canAct || actionInFlightRef.current) return;
    setActionError(null);
    setConflict(null);

    if (!approveRunner) {
      actionInFlightRef.current = true;
      applyLocalApproval(null);
      actionInFlightRef.current = false;
      return;
    }

    const expectedVersion = dealLockVersion(items, pendingDeal.itemIds);
    actionInFlightRef.current = true;
    setApproving(true);
    try {
      const result = await approveRunner(pendingDeal.dealId, expectedVersion);
      if (!mountedRef.current) return;

      if (!result || typeof result.ok !== "boolean") {
        setActionError("RESPONS BACKEND TIDAK VALID. STATUS DEAL TIDAK DIUBAH.");
        return;
      }

      if (!result.ok) {
        if (result.conflict && Number.isFinite(result.conflict.currentVersion)) {
          setConflict({
            currentVersion: result.conflict.currentVersion,
            attemptedVersion: expectedVersion,
          });
        } else {
          setActionError("BACKEND MENOLAK PERSETUJUAN. STATUS DEAL DAN STOK TIDAK DIUBAH.");
        }
        return;
      }

      applyLocalApproval(result.handoff ?? null);
    } catch (error) {
      if (!mountedRef.current) return;
      setActionError(
        error instanceof Error && error.message
          ? `GAGAL MENGHUBUNGI BACKEND: ${error.message}`
          : "GAGAL MENGHUBUNGI BACKEND. STATUS DEAL TIDAK DIUBAH.",
      );
    } finally {
      actionInFlightRef.current = false;
      if (mountedRef.current) setApproving(false);
    }
  };

  const handleRejectDeal = async () => {
    if (!canAct || actionInFlightRef.current) return;
    setActionError(null);
    setConflict(null);

    if (!rejectRunner) {
      actionInFlightRef.current = true;
      applyLocalRejection();
      actionInFlightRef.current = false;
      return;
    }

    actionInFlightRef.current = true;
    setRejecting(true);
    try {
      const result = await rejectRunner(pendingDeal.dealId);
      if (!mountedRef.current) return;
      if (!result || !result.ok) {
        setActionError("BACKEND MENOLAK PERMINTAAN. STATUS DEAL DAN STOK TIDAK DIUBAH.");
        return;
      }
      applyLocalRejection();
    } catch (error) {
      if (!mountedRef.current) return;
      setActionError(
        error instanceof Error && error.message
          ? `GAGAL MENGHUBUNGI BACKEND: ${error.message}`
          : "GAGAL MENGHUBUNGI BACKEND. STATUS DEAL TIDAK DIUBAH.",
      );
    } finally {
      actionInFlightRef.current = false;
      if (mountedRef.current) setRejecting(false);
    }
  };

  const handleApplyReroute = async () => {
    if (!rerouteSuggestion || applyingReroute) return;
    setActionError(null);

    if (!onApplyReroute) {
      setRerouteApplied(true);
      return;
    }

    setApplyingReroute(true);
    try {
      const result = await onApplyReroute(rerouteSuggestion.id);
      if (!mountedRef.current) return;
      if (!result || !result.ok) {
        setActionError("BACKEND MENOLAK PENERAPAN BUNDEL. TIDAK ADA BUNDEL YANG DIUBAH.");
        return;
      }
      setRerouteApplied(true);
    } catch (error) {
      if (!mountedRef.current) return;
      setActionError(
        error instanceof Error && error.message
          ? `GAGAL MENGHUBUNGI BACKEND: ${error.message}`
          : "GAGAL MENGHUBUNGI BACKEND. BUNDEL TIDAK DIUBAH.",
      );
    } finally {
      if (mountedRef.current) setApplyingReroute(false);
    }
  };

  const scheduleCopyReset = (delayMs: number) => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      copyTimerRef.current = null;
      if (mountedRef.current) setCopyState("idle");
    }, delayMs);
  };

  const handleCopyPitch = async () => {
    const text = autoPitches[activePitchChannel];
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        throw new Error("Clipboard API tidak tersedia.");
      }
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
      scheduleCopyReset(2000);
    } catch {
      // Honest failure: no fake success, the text stays selectable above.
      setCopyState("error");
      scheduleCopyReset(4000);
    }
  };

  const changePitchChannel = (channel: ChannelId) => {
    setActivePitchChannel(channel);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setCopyState("idle");
  };

  const approveLabel = approving
    ? "MENGUNCI STOK..."
    : pendingDeal.status === "APPROVED"
      ? "Stok Terkunci [SOLD]"
      : isDemoMode
        ? "Setujui Deal (Simulasi Demo)"
        : "Setujui Deal & Kunci Stok";

  return (
    <div className="min-h-screen bg-[#0C0E10] text-[#F5F4EE] font-sans flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#24282E] px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-dark.svg" width={600} height={120}
            alt="LapakKilat AGENT"
            className="h-7 w-auto"
          />
          <span className="text-[#24282E] font-mono" aria-hidden="true">
            |
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#8B929A] break-all">
            / SELLER HITL COMMAND CENTER // {slug}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="inline-flex items-center gap-2 text-[#8B929A]">
            <span className="inline-block w-2 h-2 bg-[#CCFF00]" aria-hidden="true" />
            {isDemoMode ? "[ SSE // MODE DEMO ]" : "[ SSE // MENUNGGU EVENT ]"}
          </span>
          <a
            href={`/s/${slug}`}
            className="inline-flex items-center border border-[#24282E] hover:border-[#F5F4EE] min-h-[44px] px-3 py-1.5 text-[#F5F4EE] lk-focus-dark"
          >
            Buka Etalase /s/{slug}
          </a>
        </div>
      </header>

      {isDemoMode && (
        <div
          role="status"
          className="border-b border-[#F59E0B] bg-[#1B1710] px-4 lg:px-8 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F59E0B]"
        >
          MODE DEMO LOKAL (tanpa backend) // PERSETUJUAN DAN PENERAPAN BUNDEL HANYA SIMULASI UI, TIDAK ADA STOK YANG TERKUNCI DI SERVER
        </div>
      )}

      {/* 2x2 Architectural Hairline Grid */}
      <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* PANEL 01: Revenue Target & Clearance Countdown */}
        <section className="border border-[#24282E] bg-[#121519] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F5F4EE] flex items-center gap-2">
              <span className="w-2 h-2 bg-[#CCFF00] inline-block" aria-hidden="true" />
              01 // REVENUE TARGET &amp; CLEARANCE COUNTDOWN
            </h1>
            <button
              type="button"
              onClick={() => setHoursRemaining((current) => (current <= 24 ? initialHoursRemaining : 23.3))}
              className="border border-[#24282E] hover:border-[#CCFF00] min-h-[44px] px-2 py-0.5 font-mono text-[10px] uppercase text-[#8B929A] hover:text-[#CCFF00] lk-focus-dark"
            >
              SIMULASI: {hoursRemaining <= 24 ? "<= 24J (URGENT)" : "> 24J (NORMAL)"}
            </button>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 lk-tabular">
              <div className="font-mono text-xl lg:text-2xl font-bold text-[#F5F4EE]">
                TERKUMPUL: {formatIdr(collectedIdr)}{" "}
                <span className="text-sm font-normal text-[#8B929A]">
                  / {formatIdr(revenueTargetIdr)}
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-[#CCFF00]">({progressPct}%)</span>
            </div>

            {/* 24-Segment Sharp Progress Bar */}
            <div
              className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1 mt-3"
              role="progressbar"
              aria-label="Progres dana terkumpul terhadap target"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              {Array.from({ length: 24 }).map((_, index) => (
                <span
                  key={index}
                  className={`h-4 border ${
                    index < filledSegments
                      ? "bg-[#CCFF00] border-[#CCFF00]"
                      : "bg-[#0C0E10] border-[#24282E]"
                  }`}
                />
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[#8B929A] lk-tabular">
              <span>
                REVENUE GAP:{" "}
                <strong className="text-[#F5F4EE]">{formatIdr(revenueGapIdr)}</strong>
              </span>
              <span aria-hidden="true">|</span>
              <span>
                STOK TERSEDIA:{" "}
                <strong className="text-[#F5F4EE]">
                  {availableCount} / {items.length}
                </strong>
              </span>
              <span aria-hidden="true">|</span>
              <span>
                SISA WAKTU:{" "}
                <strong className="text-[#F5F4EE]">{formatHoursLabel(hoursRemaining)}</strong>
              </span>
            </div>
          </div>

          <div className="border border-[#F59E0B]/60 bg-[#1B1710] px-3 py-2 font-mono text-[11px] text-[#F59E0B]">
            {hoursRemaining <= 24
              ? "MODE URGENT <= 24J AKTIF: BOBOT KECEPATAN COD NAIK KE 40%"
              : "MODE NORMAL > 24J: BOBOT HARGA 55% | KECEPATAN COD 20%"}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
            {items.map((item) => (
              <div key={item.id} className="border border-[#24282E] bg-[#0C0E10] px-2.5 py-2 min-w-0">
                <div className="text-[#F5F4EE] truncate">
                  {item.code} {item.name.split(" ")[0]}
                </div>
                <div
                  className={
                    (item.status === "SOLD"
                      ? "text-[#8B929A]"
                      : item.status === "DEAL_PENDING_APPROVAL"
                        ? "text-[#F59E0B]"
                        : "text-[#CCFF00]") + " break-all"
                  }
                >
                  [{item.status}
                  {isDemoMode && item.status === "SOLD" ? " // SIMULASI DEMO" : ""}]
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PANEL 02: HITL Deal Approval Queue */}
        <section
          className={`border-2 p-5 flex flex-col justify-between gap-4 ${
            canAct ? "border-[#F59E0B] bg-[#121519]" : "border-[#24282E] bg-[#121519]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F5F4EE] flex items-center gap-2">
              <span className="w-2 h-2 bg-[#F59E0B] inline-block" aria-hidden="true" />
              02 // HITL DEAL APPROVAL QUEUE [{canAct ? "1 PENDING" : "0 PENDING"}]
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#F59E0B] text-[#0C0E10]">
              {canAct ? "1 ACTION REQUIRED" : pendingDeal.status}
            </span>
          </div>

          <div className="border border-[#24282E] bg-[#0C0E10] p-4 font-mono text-xs space-y-2 lk-tabular">
            <div className="text-[#F5F4EE] font-bold tracking-[0.06em] break-all">
              {pendingDeal.status} // BOOKING {pendingDeal.bookingCode}
            </div>
            <div className="text-[#F5F4EE]">
              {pendingDeal.buyerName} ({pendingDeal.buyerPhoneMasked}) | {pendingDeal.targetLabel}
            </div>
            <div className="text-[#8B929A]">
              Harga Sepakat:{" "}
              <strong className="text-[#F5F4EE]">{formatIdr(pendingDeal.agreedPriceIdr)}</strong>{" "}
              (Pajang {formatIdr(pendingDeal.displaySumIdr)})
            </div>
            <div className="text-[#CCFF00]">
              Margin di Atas Floor: +{formatIdr(pendingDeal.marginAboveFloorIdr)} [AMAN // PRIVATE]
            </div>
            <div className="text-[#8B929A]">Jadwal: {pendingDeal.pickupLabel}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            <button
              type="button"
              disabled={!canAct || approving}
              onClick={handleApproveDeal}
              className="bg-[#CCFF00] disabled:opacity-40 disabled:cursor-not-allowed text-[#0C0E10] font-bold uppercase tracking-[0.06em] min-h-[44px] py-3 px-4 lk-focus-dark"
            >
              {approveLabel}
            </button>
            <button
              type="button"
              disabled={!canAct || rejecting}
              onClick={handleRejectDeal}
              className="border border-[#24282E] hover:border-[#F5F4EE] disabled:opacity-40 disabled:cursor-not-allowed text-[#F5F4EE] uppercase tracking-[0.06em] min-h-[44px] py-3 px-4 lk-focus-dark"
            >
              {rejecting ? "MENOLAK..." : "Tolak / Kembalikan ke Antrean"}
            </button>
          </div>

          {conflict && (
            <AtomicConcurrencyLockNotice
              currentVersion={conflict.currentVersion}
              lockedVersion={conflict.attemptedVersion}
            />
          )}

          {actionError && (
            <p role="alert" className="border border-[#E5484D] bg-[#121519] p-3 font-mono text-[11px] text-[#E5484D]">
              [AKSI DITOLAK] {actionError}
            </p>
          )}

          {pendingDeal.status === "APPROVED" && (
            <div
              role="status"
              aria-live="polite"
              className="border border-[#CCFF00] bg-[#0C0E10] p-3 font-mono text-[11px] space-y-1"
            >
              <div className="text-[#CCFF00] font-bold break-all">
                {isDemoMode ? "SIMULASI HANDOFF // " : "HANDOFF ACCEPTED // "}
                BOOKING {handoffSummary?.bookingCode ?? pendingDeal.bookingCode}
              </div>
              <div className="text-[#F5F4EE]">
                DEAL {pendingDeal.dealId} TERKUNCI ATOMIK // LOCK VERSION{" "}
                {handoffSummary?.lockVersion ?? "TIDAK ADA DATA BACKEND"}
              </div>
              <div className="text-[#8B929A]">
                ETALASE /s/{handoffSummary?.storefrontSlug ?? slug} | PICKUP{" "}
                {handoffSummary?.pickupScheduleLabel ?? pendingDeal.pickupLabel}
              </div>
              <div className="text-[#8B929A]">
                WAKTU PERSETUJUAN: {handoffSummary?.approvedAt ?? "TIDAK ADA DATA BACKEND"}
              </div>
              {isDemoMode && (
                <div className="text-[#F59E0B]">
                  MODE DEMO LOKAL: HANDOFF DI ATAS TIDAK BERASAL DARI SERVER.
                </div>
              )}
            </div>
          )}
        </section>

        {/* PANEL 03: Live Multi-Buyer Auction Monitor (SSE) */}
        <section className="border border-[#24282E] bg-[#121519] p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F5F4EE] flex items-center gap-2">
              <span className="w-2 h-2 bg-[#CCFF00] inline-block" aria-hidden="true" />
              03 // LIVE MULTI-BUYER AUCTION MONITOR
            </h2>
            <span className="font-mono text-[10px] text-[#8B929A]">
              WEIGHTS:{" "}
              {hoursRemaining <= 24
                ? "35% PRICE / 40% SPEED / 15% METHOD / 10% BUNDLE"
                : "55% PRICE / 20% SPEED / 15% METHOD / 10% BUNDLE"}
            </span>
          </div>

          <div className="overflow-x-auto border border-[#24282E]">
            <table className="w-full text-left border-collapse font-mono text-xs lk-tabular">
              <caption className="sr-only">
                Peringkat pembeli berdasarkan Time-Value Score dengan benchmark{" "}
                {formatIdr(bidsBenchmarkIdr)}
              </caption>
              <thead>
                <tr className="border-b border-[#24282E] bg-[#0C0E10] text-[10px] text-[#8B929A] uppercase">
                  <th scope="col" className="p-2.5">RANK</th>
                  <th scope="col" className="p-2.5">BUYER</th>
                  <th scope="col" className="p-2.5">OFFER</th>
                  <th scope="col" className="p-2.5">SCHEDULE</th>
                  <th scope="col" className="p-2.5">SCORE</th>
                  <th scope="col" className="p-2.5">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24282E]">
                {rankedBids.map((bid) => (
                  <tr
                    key={bid.bidId}
                    className={
                      bid.rank === 1 ? "bg-[#171B21] border-l-4 border-l-[#CCFF00]" : "bg-[#0C0E10]"
                    }
                  >
                    <td className="p-2.5 font-bold text-[#CCFF00]">#{bid.rank}</td>
                    <td className="p-2.5 text-[#F5F4EE]">{bid.buyerLabel}</td>
                    <td className="p-2.5 text-[#F5F4EE]">{formatIdr(bid.offerIdr)}</td>
                    <td className="p-2.5 text-[#8B929A]">{bid.pickupLabel}</td>
                    <td className="p-2.5 font-bold text-[#F5F4EE]">
                      SKOR {formatScore(bid.timeValueScore)}
                    </td>
                    <td className="p-2.5">
                      <span className={bid.rank === 1 ? "text-[#CCFF00]" : "text-[#8B929A]"}>
                        [{bid.rank === 1 ? "PRIORITAS" : bid.status}]
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-[#24282E] bg-[#0C0E10] p-3 font-mono text-[11px] space-y-1 text-[#8B929A]">
            {securityAuditLogs.map((line, index) => (
              <div key={index} className="truncate" title={line}>
                {line}
              </div>
            ))}
          </div>
        </section>

        {/* PANEL 04: Dynamic Bundle Re-Routing & Auto-Pitch Drawer */}
        <section className="border border-[#24282E] bg-[#121519] p-5 flex flex-col justify-between gap-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#F5F4EE] flex items-center gap-2">
            <span className="w-2 h-2 bg-[#CCFF00] inline-block" aria-hidden="true" />
            04 // DYNAMIC BUNDLE RE-ROUTING &amp; AUTO-PITCH
          </h2>

          <div className="border border-[#24282E] border-l-4 border-l-[#CCFF00] bg-[#0C0E10] p-4 font-mono text-xs space-y-2">
            <div className="text-[#CCFF00] font-bold break-all">
              PROPOSED_REROUTE // recalculate_remaining_bundles()
            </div>
            {rerouteSuggestion ? (
              <>
                <div className="text-[#F5F4EE]">
                  Sisa Gap {formatIdr(revenueGapIdr)} -&gt; {rerouteSuggestion.name}:{" "}
                  <strong>{formatIdr(rerouteSuggestion.bundlePriceIdr)}</strong> (Hemat{" "}
                  {formatIdr(rerouteSuggestion.savingsIdr)})
                </div>
                <button
                  type="button"
                  onClick={handleApplyReroute}
                  disabled={applyingReroute || rerouteApplied}
                  className="mt-2 bg-[#CCFF00] disabled:opacity-40 disabled:cursor-not-allowed text-[#0C0E10] font-bold uppercase tracking-[0.08em] min-h-[44px] px-4 py-2 lk-focus-dark"
                >
                  {applyingReroute
                    ? "MENERAPKAN..."
                    : rerouteApplied
                      ? "Bundel Aktif di Etalase [OK]"
                      : onApplyReroute
                        ? "Terapkan ke Etalase 1-Klik"
                        : "Terapkan ke Etalase (Simulasi Demo)"}
                </button>
              </>
            ) : (
              <div className="text-[#8B929A]">
                Stok tersedia kurang dari 2 item untuk rakit bundel baru.
              </div>
            )}
          </div>

          <div className="border border-[#24282E] bg-[#0C0E10] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="text-[#8B929A] uppercase">AUTO-PITCH SIAP SEBAR:</span>
              <div className="flex flex-wrap gap-1.5">
                {(["wa_group", "ig_story", "forum_local"] as const).map((channel) => (
                  <button
                    key={channel}
                    type="button"
                    onClick={() => changePitchChannel(channel)}
                    aria-pressed={activePitchChannel === channel}
                    className={`min-h-[44px] px-2.5 py-1 border uppercase lk-focus-dark ${
                      activePitchChannel === channel
                        ? "border-[#CCFF00] bg-[#CCFF00] text-[#0C0E10] font-bold"
                        : "border-[#24282E] text-[#F5F4EE] hover:border-[#F5F4EE]"
                    }`}
                  >
                    {channel === "wa_group"
                      ? "WA GRUP"
                      : channel === "ig_story"
                        ? "IG STORY"
                        : "FORUM LOKAL"}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              readOnly
              rows={4}
              value={autoPitches[activePitchChannel]}
              aria-label="Teks auto-pitch siap salin"
              className="w-full resize-y font-mono text-xs text-[#F5F4EE] leading-relaxed bg-[#121519] border border-[#24282E] p-3 lk-focus-dark"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPitch}
                className="border border-[#24282E] hover:border-[#CCFF00] min-h-[44px] px-3 py-1.5 font-mono text-[11px] uppercase text-[#F5F4EE] lk-focus-dark"
              >
                {copyState === "copied"
                  ? "Tersalin ke Clipboard [OK]"
                  : copyState === "error"
                    ? "Salin Gagal // Salin Manual"
                    : "Salin Teks Auto-Pitch"}
              </button>
              <span aria-live="polite" className="font-mono text-[10px] text-[#8B929A]">
                {copyState === "error"
                  ? "IZIN CLIPBOARD DITOLAK. BLOK TEKS DI ATAS LALU SALIN MANUAL."
                  : copyState === "copied"
                    ? "TEKS ADA DI CLIPBOARD."
                    : "TOMBOL MENYALIN KE CLIPBOARD PERAMBAN."}
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#24282E] px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8B929A]">
        <span>
          {isDemoMode
            ? "MODE DEMO LOKAL: TIDAK ADA COOKIE AUTH ATAU LOCK SERVER YANG AKTIF"
            : "SIGNED HttpOnly SELLER AUTH | ATOMIC LOCK items.version | HITL SAFETY ENFORCED"}
        </span>
        <span>LAPAKKILAT-AGENT // COMMAND CENTER</span>
      </footer>
    </div>
  );
}
