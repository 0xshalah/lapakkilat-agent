"use client";

import React, { useEffect, useRef, useState } from "react";

/* --------------------------------------------------------------------------
 * STATE 01: Seller Access Gate (HTTP 401 / 403)
 * Protects /seller/dashboard/[id] and isolates floor prices from /s/[slug].
 *
 * The gate is a real HTML form: it posts to the seller session endpoint and
 * keeps working when JavaScript is disabled. The optional onUnlock callback
 * is a progressive enhancement only, it never cancels the native submit.
 * -------------------------------------------------------------------------- */
export interface SellerAccessGateProps {
  slug: string;
  action?: string;
  errorMessage?: string;
  onUnlock?: (token: string) => void;
  /** Where to land after a valid token. Defaults to the seller dashboard. */
  nextPath?: string;
}

export function SellerAccessGate({
  slug,
  action,
  errorMessage,
  onUnlock,
  nextPath,
}: SellerAccessGateProps) {
  return (
    <section
      aria-label="Gerbang Akses Penjual"
      className="w-full max-w-md space-y-4 border border-[#24282E] border-l-4 border-l-[#CCFF00] bg-[#121519] p-6 text-[#F5F4EE]"
    >
      <div className="inline-block border border-[#CCFF00] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#CCFF00]">
        [ 403 FORBIDDEN // SELLER ONLY ]
      </div>

      <h1 className="text-2xl font-bold tracking-[-0.02em]">Akses Dashboard Terkunci.</h1>


      <p className="text-sm leading-relaxed text-[#8B929A]">
        Endpoint <code className="text-[#F5F4EE]">/api/seller/*</code> dan{" "}
        <code className="text-[#F5F4EE]">floor_price_idr</code> terisolasi dengan signed HttpOnly
        HMAC-SHA256 cookie. Tautan publik <code className="text-[#F5F4EE]">/s/{slug}</code> tidak
        memiliki akses baca.
      </p>

      <form
        method="post"
        action={action ?? "/api/seller/session"}
        className="space-y-3"
        onSubmit={(event) => {
          const value = new FormData(event.currentTarget).get("token");
          if (typeof value === "string" && value.trim().length > 0) {
            onUnlock?.(value.trim());
          }
        }}
      >
        {/* Server decides the redirect target after the HMAC cookie is set. */}
        <input
          type="hidden"
          name="next"
          value={nextPath ?? `/seller/dashboard/${slug}`}
        />

        <label htmlFor="seller-magic-token" className="sr-only">
          Seller Magic Token
        </label>
        <input
          id="seller-magic-token"
          name="token"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Masukkan Seller Magic Token..."
          className="w-full border border-[#24282E] bg-[#0C0E10] px-3 py-2.5 font-mono text-xs text-[#F5F4EE] lk-focus-dark"
        />

        {errorMessage ? (
          <div role="alert" className="font-mono text-xs text-[#E5484D]">
            {errorMessage}
          </div>
        ) : null}

        <button
          type="submit"
          className="w-full bg-[#CCFF00] py-3 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#0C0E10] lk-focus-dark"
        >
          Verifikasi Akses Penjual
        </button>
      </form>

      <div className="pt-1 text-center">
        <a
          href={`/s/${slug}`}
          className="lk-focus-dark inline-flex min-h-[44px] items-center font-mono text-xs text-[#8B929A] hover:text-[#F5F4EE]"
        >
          [ Kembali ke Etalase Publik ]
        </a>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * STATE 02: Rate-Limit Cooldown Banner (HTTP 429)
 * 20-segment sharp cooldown meter driven by the Retry-After header.
 *
 * The countdown is anchored to an absolute deadline, not to a decrementing
 * counter, so a background tab or a throttled timer cannot make it drift.
 * -------------------------------------------------------------------------- */
export interface RateLimitCooldownBannerProps {
  retryAfterSeconds: number;
  endpoint?: string;
  limitLabel?: string;
  onCooldownComplete?: () => void;
}

export function RateLimitCooldownBanner({
  retryAfterSeconds,
  endpoint = "/api/negotiate/turn",
  limitLabel = "15 REQ/MENIT",
  onCooldownComplete,
}: RateLimitCooldownBannerProps) {
  const total = Math.max(1, Math.ceil(retryAfterSeconds));
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remaining, setRemaining] = useState<number>(() => Math.max(0, Math.ceil(retryAfterSeconds)));
  const completedRef = useRef(false);
  const completeRef = useRef(onCooldownComplete);

  completeRef.current = onCooldownComplete;

  useEffect(() => {
    completedRef.current = false;
    const nextDeadline = Date.now() + Math.max(0, retryAfterSeconds) * 1000;
    setDeadline(nextDeadline);
    setRemaining(Math.max(0, Math.ceil((nextDeadline - Date.now()) / 1000)));
  }, [retryAfterSeconds]);

  useEffect(() => {
    if (deadline === null) return;

    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining((previous) => (previous === next ? previous : next));
      if (next <= 0 && !completedRef.current) {
        completedRef.current = true;
        completeRef.current?.();
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [deadline]);

  const filled = Math.max(0, Math.min(20, Math.round((remaining / total) * 20)));

  return (
    <section
      role="alert"
      aria-live="assertive"
      className="space-y-3 border border-[#24282E] border-l-4 border-l-[#E5484D] bg-[#121519] p-5 text-[#F5F4EE]"
    >
      <div className="inline-block border border-[#E5484D] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#E5484D]">
        [ ALERT // HTTP 429 TOO MANY REQUESTS ]
      </div>

      <h2 className="text-xl font-bold tracking-[-0.02em]">Batas Tawaran Tercapai.</h2>

      <div className="font-mono text-[11px] text-[#8B929A] lk-tabular">
        ENDPOINT: {endpoint} | LIMIT: {limitLabel} | HEADER: Retry-After: {remaining}
      </div>

      <div className="space-y-1.5 border border-[#24282E] bg-[#0C0E10] p-2">
        <div className="grid grid-cols-20 gap-1" aria-hidden="true">
          {Array.from({ length: 20 }).map((_, index) => (
            <span
              key={index}
              className={`h-3.5 ${index < filled ? "bg-[#E5484D]" : "bg-[#24282E]"}`}
            />
          ))}
        </div>
        <div className="text-center font-mono text-[11px] text-[#F5F4EE] lk-tabular">
          COOLDOWN AKTIF: COBA LAGI DALAM {remaining} DTK
        </div>
      </div>

      <button
        type="button"
        disabled={remaining > 0}
        className="w-full border border-dashed border-[#24282E] py-2.5 font-mono text-xs text-[#8B929A] disabled:cursor-not-allowed"
      >
        {remaining > 0 ? `Kirim Tawaran Terkunci (${remaining}d)` : "Kirim Tawaran Tersedia Kembali"}
      </button>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * STATE 03: Atomic Concurrency Lock Notice (HTTP 409 items.version)
 * Explains optimistic lock race resolution and offers an event queue watch.
 *
 * Version semantics:
 * - currentVersion (when supplied) is the version that actually committed.
 * - lockedVersion is accepted in two call styles: as the attempted version when
 *   currentVersion is supplied, or as the committed lock version when it is the
 *   only version passed (the seller dashboard calls it that way).
 * -------------------------------------------------------------------------- */
export interface AtomicConcurrencyLockNoticeProps {
  lockedVersion?: number;
  currentVersion?: number;
  onWatchQueue?: () => void;
}

export function AtomicConcurrencyLockNotice({
  lockedVersion,
  currentVersion,
  onWatchQueue,
}: AtomicConcurrencyLockNoticeProps) {
  const actualVersion = currentVersion ?? lockedVersion ?? 2;
  const attemptedVersion =
    currentVersion !== undefined && lockedVersion !== undefined
      ? lockedVersion
      : Math.max(1, actualVersion - 1);

  return (
    <section
      role="status"
      className="space-y-4 border border-[#24282E] border-l-4 border-l-[#F59E0B] bg-[#121519] p-5 text-[#F5F4EE]"
    >
      <div className="inline-block border border-[#F59E0B] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#F59E0B]">
        [ 409 CONFLICT // items.version LOCK ]
      </div>

      <h2 className="text-xl font-bold tracking-[-0.02em]">Stok Sedang Ditinjau Deal Lain.</h2>

      <p className="text-xs leading-relaxed text-[#8B929A]">
        Database menolak penulisan karena versi baris sudah berubah. Versi aktual adalah{" "}
        <strong className="text-[#F5F4EE]">v{actualVersion}</strong>, sedangkan permintaan ini
        membawa <strong className="text-[#F59E0B]">v{attemptedVersion}</strong> yang sudah usang.
      </p>

      <div className="space-y-1.5 border border-[#24282E] bg-[#0C0E10] p-3 font-mono text-[11px] lk-tabular">
        <div className="text-[#CCFF00]">PENJUAL: BEGIN IMMEDIATE mengunci versi aktual v{actualVersion}</div>
        <div className="text-[#F59E0B]">PERMINTAAN INI: versi v{attemptedVersion} [STALE // DITOLAK]</div>
        <div className="text-[#8B929A]">ATOMIC LOCK: optimistic_lock_version={actualVersion}</div>
      </div>

      <p className="text-xs leading-relaxed text-[#8B929A]">
        Optimistic locking mencegah double-booking. Stok otomatis terbuka kembali jika ditolak
        penjual atau timer peninjauan 30 menit habis.
      </p>

      <button
        type="button"
        onClick={onWatchQueue}
        className="w-full border border-[#F59E0B] py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#0C0E10] lk-focus-dark"
      >
        Pantau Antrean via SSE
      </button>
    </section>
  );
}
