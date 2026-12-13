"use client";

import React, { useEffect, useRef, useState } from "react";
import type {
  AutoPitchChannelKey,
  AutoPitchTemplate,
  SecurityAuditItem,
} from "./dashboard.types";
import type { ReRouteRecommendation } from "./dashboardEngine";
import { formatIdr } from "./dashboardEngine";

interface IntelligenceRailProps {
  recommendation: ReRouteRecommendation | null;
  rerouteApplied: boolean;
  onApplyReRoute: () => void;
  autoPitches: Record<AutoPitchChannelKey, AutoPitchTemplate>;
  securityLogs: SecurityAuditItem[];
}

export function IntelligenceRail({
  recommendation,
  rerouteApplied,
  onApplyReRoute,
  autoPitches,
  securityLogs,
}: IntelligenceRailProps) {
  const [channel, setChannel] = useState<AutoPitchChannelKey>("wa_group");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activePitch = autoPitches[channel];

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  const handleCopy = async () => {
    const payload = `${activePitch.copy}
${activePitch.deepLink}`;
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // Clipboard fallback in non-HTTPS preview
    }
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Card A: Rekomendasi Bundle Re-Routing */}
      <section className="border border-[#24282E] border-l-[3px] border-l-[#CCFF00] bg-[#121519] p-4 rounded-[2px] space-y-2.5">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-[#F5F4EE]">
          Rekomendasi Bundle Re-Routing
        </h2>

        {recommendation ? (
          <>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#F5F4EE]">{recommendation.title}</p>
              <p className="font-mono text-xs text-[#8B929A] lk-tabular">
                {formatIdr(recommendation.bundlePriceIdr)} (Hemat {formatIdr(recommendation.savingsIdr)})
              </p>
              <p className="font-mono text-xs text-[#8B929A] lk-tabular">
                Tutup sisa gap {formatIdr(recommendation.remainingGapAfterDealIdr)} otomatis
              </p>
            </div>
            <button
              type="button"
              onClick={onApplyReRoute}
              className="lk-saas-focus inline-flex min-h-[44px] w-full items-center justify-center bg-[#CCFF00] hover:bg-[#D9FF3D] py-2.5 text-xs font-bold text-[#0C0E10] transition-colors rounded-[2px]"
            >
              {rerouteApplied ? "Bundel Aktif di Etalase [OK]" : "Terapkan ke Etalase"}
            </button>
          </>
        ) : (
          <p className="text-xs text-[#8B929A]">
            Stok tersedia kurang dari 2 item untuk rekomendasi bundel otomatis.
          </p>
        )}
      </section>

      {/* Card B: Auto-Pitch Siap Sebar */}
      <section className="border border-[#24282E] bg-[#121519] p-4 rounded-[2px] space-y-2.5">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-[#F5F4EE]">
          Auto-Pitch Siap Sebar
        </h2>

        <div className="grid grid-cols-3 border-b border-[#24282E] text-xs font-medium">
          {(["wa_group", "ig_story", "forum"] as const).map((key) => {
            const isActive = channel === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setChannel(key)}
                aria-pressed={isActive}
                className={`lk-saas-focus -mb-px inline-flex min-h-[44px] items-center justify-center pb-2.5 text-center transition-colors border-b-2 ${
                  isActive
                    ? "border-[#CCFF00] text-[#F5F4EE] font-semibold"
                    : "border-transparent text-[#8B929A] hover:text-[#F5F4EE]"
                }`}
              >
                {autoPitches[key].label}
              </button>
            );
          })}
        </div>

        <p className="line-clamp-4 text-xs leading-relaxed text-[#8B929A]" title={activePitch.copy}>{activePitch.copy}</p>

        <button
          type="button"
          onClick={handleCopy}
          className="lk-saas-focus inline-flex min-h-[44px] w-full items-center justify-center border border-[#363C44] hover:border-[#F5F4EE] bg-[#0C0E10] py-2.5 text-xs font-medium text-[#F5F4EE] transition-colors rounded-[2px]"
        >
          {copied ? "Teks & Deep Link Tersalin [OK]" : "Salin Teks & Deep Link"}
        </button>
      </section>

      {/* Card C: Log Keamanan Ringkas */}
      <section className="border border-[#24282E] bg-[#121519] p-4 rounded-[2px] space-y-2.5">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-[#F5F4EE]">
          Log Keamanan
        </h2>
        <ul className="space-y-2 font-mono text-xs lk-tabular">
          {securityLogs.slice(0, 3).map((log) => (
            <li key={log.id} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[#666E77]">{log.time}</span>
                <span className="truncate text-[#F5F4EE]">{log.event}</span>
              </div>
              <span className="shrink-0 text-[#8B929A]">{log.result}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
