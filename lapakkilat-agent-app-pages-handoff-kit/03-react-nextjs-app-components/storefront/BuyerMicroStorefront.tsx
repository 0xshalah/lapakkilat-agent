"use client";

import React from "react";
import type { PublicStorefrontData } from "../shared/app.types";
import { formatIdr } from "../shared/negotiationEngine";

interface BuyerMicroStorefrontProps {
  data: PublicStorefrontData;
  deepLinkSource?: string | null;
  deepLinkBundleId?: string | null;
  onSelectItem?: (itemId: string) => void;
  onSelectBundle?: (bundleId: string) => void;
}

export function BuyerMicroStorefront({
  data,
  deepLinkSource = "wa_group",
  deepLinkBundleId = "bnd_02",
  onSelectItem,
  onSelectBundle,
}: BuyerMicroStorefrontProps) {
  const { storefront, bundles, items } = data;
  const showDeepLinkBanner = Boolean(deepLinkSource || deepLinkBundleId);

  return (
    <div className="min-h-screen bg-[#F5F4EE] text-[#0C0E10] font-sans flex flex-col">
      {/* Light Polarity Header */}
      <header className="border-b border-[#DCDAD0] bg-[#F5F4EE] px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-light.svg"
            alt="LapakKilat AGENT"
            className="h-7 w-auto"
          />
          <span className="text-[#DCDAD0] font-mono">|</span>
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#5A626B]">
            / {storefront.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 border border-[#087A42] bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs text-[#087A42] lk-tabular">
          <span>SISA WAKTU: <strong>{storefront.countdownLabel}</strong></span>
          <span className="text-[#DCDAD0]">|</span>
          <span>COD: {storefront.codLocation}</span>
          <span className="border border-[#DCDAD0] bg-[#F5F4EE] text-[#0C0E10] px-1.5 py-0.5 text-[10px]">
            TANPA LOGIN
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-8">
        {/* Context-Aware Deep-Link Banner */}
        {showDeepLinkBanner && (
          <section className="border border-[#DCDAD0] border-l-4 border-l-[#087A42] bg-[#FFFFFF] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono text-xs font-semibold text-[#087A42]">
                {storefront.deepLinkDefault.eyebrow}
              </div>
              <p className="text-sm lg:text-base text-[#0C0E10] leading-relaxed">
                {storefront.deepLinkDefault.greeting}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectBundle?.(deepLinkBundleId ?? storefront.deepLinkDefault.bundleId)}
              className="shrink-0 bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-semibold uppercase tracking-[0.08em] px-5 py-3 hover:brightness-95 lk-focus-light"
            >
              Buka Paket Hemat -&gt;
            </button>
          </section>
        )}

        {/* Section 01: Dynamic Bundles */}
        <section className="space-y-3">
          <h1 className="font-mono text-xs uppercase tracking-[0.12em] text-[#0C0E10]">
            01 // PAKET HEMAT DINAMIS (DYNAMIC BUNDLES)
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bundles.map((bundle) => {
              const bundleItems = items.filter((it) => bundle.itemIds.includes(it.id));
              return (
                <article
                  key={bundle.id}
                  className="border border-[#DCDAD0] bg-[#FFFFFF] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <h2 className="font-bold text-base tracking-[-0.01em] uppercase text-[#0C0E10]">
                      {bundle.name}
                    </h2>
                    <div className="font-mono text-xl font-bold text-[#0C0E10] lk-tabular">
                      {formatIdr(bundle.bundlePriceIdr)}
                    </div>
                    <span className="inline-block bg-[#087A42] text-[#FFFFFF] font-mono text-[11px] font-semibold px-2 py-0.5 uppercase">
                      HEMAT {formatIdr(bundle.savingsIdr)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 self-stretch sm:self-center justify-between">
                    <div className="flex gap-1.5">
                      {bundleItems.map((bi) => (
                        <img
                          key={bi.id}
                          src={bi.imageSrc}
                          alt={bi.name}
                          className="w-16 h-16 object-cover border border-[#DCDAD0] bg-[#ECEAE2]"
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectBundle?.(bundle.id)}
                      className={
                        bundle.highlight
                          ? "bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-semibold px-4 py-2.5 lk-focus-light"
                          : "border border-[#0C0E10] text-[#0C0E10] font-mono text-xs font-semibold px-4 py-2.5 hover:bg-[#0C0E10] hover:text-[#FFFFFF] lk-focus-light"
                      }
                    >
                      {bundle.highlight ? "Tawar Paket ->" : "Lihat Paket"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 02: Studio Cutout Catalog Grid */}
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#0C0E10]">
            02 // KATALOG STUDIO CUTOUT ({items.length} ITEM PRELOVED)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {items.map((item) => {
              const isLocked = item.status !== "AVAILABLE";
              return (
                <article
                  key={item.id}
                  className="border border-[#DCDAD0] bg-[#FFFFFF] p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    <div className="aspect-square w-full bg-[#ECEAE2] border border-[#DCDAD0] overflow-hidden">
                      <img
                        src={item.imageSrc}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold text-sm text-[#0C0E10] leading-snug">
                        {item.name}
                      </h3>
                      <div className="font-mono text-sm font-bold text-[#0C0E10] lk-tabular">
                        {formatIdr(item.displayPriceIdr)}
                      </div>
                      <div className="font-mono text-[10px] uppercase text-[#5A626B] bg-[#F5F4EE] border border-[#DCDAD0] px-2 py-1">
                        {item.status === "DEAL_PENDING_APPROVAL"
                          ? "SEDANG DITINJAU DEAL"
                          : item.status === "SOLD"
                          ? "TERJUAL [LOCKED]"
                          : `${item.conditionScore}% MULUS | ${
                              item.activeBiddersCount > 0
                                ? `${item.activeBiddersCount} PENAWAR AKTIF`
                                : "AVAILABLE"
                            }`}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => onSelectItem?.(item.id)}
                    className="w-full border border-[#0C0E10] disabled:border-[#DCDAD0] disabled:text-[#5A626B] py-2 font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#0C0E10] hover:text-[#FFFFFF] transition-colors lk-focus-light"
                  >
                    {isLocked ? "Pantau Antrean" : "Tawar Sekarang"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#DCDAD0] px-4 lg:px-8 py-3 font-mono text-[11px] text-[#5A626B] flex flex-wrap justify-between gap-2">
        <span>ETALASE PUBLIK ZERO-LOGIN // STATUS STOK REAL-TIME VIA SSE</span>
        <span>LAPAKKILAT-AGENT // {storefront.slug}</span>
      </footer>
    </div>
  );
}
