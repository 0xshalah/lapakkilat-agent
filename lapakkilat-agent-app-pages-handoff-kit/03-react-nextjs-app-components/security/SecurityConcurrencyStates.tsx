"use client";

import React, { useEffect, useState } from "react";

/* --------------------------------------------------------------------------
 * STATE 01: Seller Access Gate (HTTP 401 / 403)
 * Protects /seller/dashboard/[id] and isolates floor_price_idr from /s/[slug]
 * -------------------------------------------------------------------------- */
interface SellerAccessGateProps {
  slug: string;
  onUnlock?: (magicToken: string) => void;
  errorMessage?: string | null;
}

export function SellerAccessGate({ slug, onUnlock, errorMessage }: SellerAccessGateProps) {
  const [token, setToken] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    onUnlock?.(token.trim());
  };

  return (
    <section
      aria-label="Gerbang Akses Penjual"
      className="border border-[#24282E] border-l-4 border-l-[#CCFF00] bg-[#121519] text-[#F5F4EE] p-6 max-w-md w-full space-y-4"
    >
      <div className="inline-block border border-[#CCFF00] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#CCFF00]">
        [ 403 FORBIDDEN // SELLER ONLY ]
      </div>

      <h2 className="text-2xl font-bold tracking-[-0.02em]">Akses Dashboard Terkunci.</h2>

      <p className="text-sm text-[#8B929A] leading-relaxed">
        Endpoint <code className="text-[#F5F4EE]">/api/seller/*</code> dan{" "}
        <code className="text-[#F5F4EE]">floor_price_idr</code> terisolasi dengan signed HttpOnly
        HMAC-SHA256 cookie. Tautan publik <code className="text-[#F5F4EE]">/s/{slug}</code> tidak
        memiliki akses baca.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Masukkan Seller Magic Token..."
          aria-label="Seller Magic Token"
          className="w-full bg-[#0C0E10] border border-[#24282E] px-3 py-2.5 font-mono text-xs text-[#F5F4EE] lk-focus-dark"
        />
        {errorMessage && (
          <div className="font-mono text-xs text-[#E5484D]" role="alert">
            {errorMessage}
          </div>
        )}
        <button
          type="submit"
          className="w-full bg-[#CCFF00] text-[#0C0E10] font-mono text-xs font-bold uppercase tracking-[0.08em] py-3 lk-focus-dark"
        >
          Verifikasi Akses Penjual
        </button>
      </form>

      <div className="text-center pt-1">
        <a
          href={`/s/${slug}`}
          className="font-mono text-xs text-[#8B929A] hover:text-[#F5F4EE]"
        >
          [ Kembali ke Etalase Publik ]
        </a>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------
 * STATE 02: Rate-Limit Cooldown Banner (HTTP 429)
 * 20-segment sharp cooldown meter driven by Retry-After header
 * -------------------------------------------------------------------------- */
interface RateLimitCooldownBannerProps {
  endpoint?: string;
  limitLabel?: string;
  retryAfterSeconds: number;
  compact?: boolean;
  onCooldownComplete?: () => void;
}

export function RateLimitCooldownBanner({
  endpoint = "/api/negotiate/turn",
  limitLabel = "15 REQ/MENIT",
  retryAfterSeconds,
  compact = false,
  onCooldownComplete,
}: RateLimitCooldownBannerProps) {
  const [remaining, setRemaining] = useState(retryAfterSeconds);
  const total = Math.max(1, retryAfterSeconds);

  useEffect(() => {
    setRemaining(retryAfterSeconds);
  }, [retryAfterSeconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onCooldownComplete?.();
      return;
    }
    const t = setTimeout(() => setRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [remaining, onCooldownComplete]);

  const filled = Math.round((remaining / total) * 20);

  return (
    <section
      role="alert"
      aria-live="assertive"
      className="border border-[#24282E] border-l-4 border-l-[#E5484D] bg-[#121519] text-[#F5F4EE] p-5 space-y-3"
    >
      <div className="inline-block border border-[#E5484D] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#E5484D]">
        [ ALERT // HTTP 429 TOO MANY REQUESTS ]
      </div>

      {!compact && <h2 className="text-xl font-bold tracking-[-0.02em]">Batas Tawaran Tercapai.</h2>}

      <div className="font-mono text-[11px] text-[#8B929A] lk-tabular">
        ENDPOINT: {endpoint} | LIMIT: {limitLabel} | HEADER: Retry-After: {remaining}
      </div>

      {/* 20-Segment Cooldown Meter */}
      <div className="border border-[#24282E] bg-[#0C0E10] p-2 space-y-1.5">
        <div className="grid grid-cols-20 gap-1">
          {Array.from({ length: 20 }).map((_, idx) => (
            <span
              key={idx}
              className={`h-3.5 ${idx < filled ? "bg-[#E5484D]" : "bg-[#24282E]"}`}
            />
          ))}
        </div>
        <div className="font-mono text-[11px] text-center text-[#F5F4EE] lk-tabular">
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
 * Explains optimistic lock race resolution and offers SSE queue subscription
 * -------------------------------------------------------------------------- */
interface AtomicConcurrencyLockNoticeProps {
  lockedVersion?: number;
  onWatchQueue?: () => void;
}

export function AtomicConcurrencyLockNotice({
  lockedVersion = 2,
  onWatchQueue,
}: AtomicConcurrencyLockNoticeProps) {
  return (
    <section
      role="status"
      className="border border-[#24282E] border-l-4 border-l-[#F59E0B] bg-[#121519] text-[#F5F4EE] p-5 space-y-4"
    >
      <div className="inline-block border border-[#F59E0B] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#F59E0B]">
        [ 409 CONFLICT // items.version LOCK ]
      </div>

      <h2 className="text-xl font-bold tracking-[-0.02em]">Stok Sedang Ditinjau Deal Lain.</h2>

      <div className="border border-[#24282E] bg-[#0C0E10] p-3 font-mono text-[11px] space-y-1.5 lk-tabular">
        <div className="text-[#CCFF00]">
          PEMBELI B: BEGIN IMMEDIATE -&gt; v{lockedVersion - 1} to v{lockedVersion} [LOCKED HITL]
        </div>
        <div className="text-[#F59E0B]">
          PEMBELI A: STALE VERSION v{lockedVersion - 1} -&gt; [QUEUED SAFELY]
        </div>
        <div className="text-[#8B929A]">
          ATOMIC LOCK: optimistic_lock_version={lockedVersion}
        </div>
      </div>

      <p className="text-xs text-[#8B929A] leading-relaxed">
        Optimistic locking mencegah double-booking. Stok otomatis terbuka kembali jika ditolak
        penjual atau timer peninjauan 30 menit habis.
      </p>

      <button
        type="button"
        onClick={onWatchQueue}
        className="w-full border border-[#F59E0B] text-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0C0E10] font-mono text-xs font-bold uppercase tracking-[0.08em] py-2.5 transition-colors lk-focus-dark"
      >
        Pantau Antrean via SSE
      </button>
    </section>
  );
}
