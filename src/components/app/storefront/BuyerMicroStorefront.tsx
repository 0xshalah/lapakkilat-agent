"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { formatIdr } from "@/domain/format";
import type {
  DynamicBundle,
  PublicStorefrontData,
  PublicStorefrontItem,
} from "@/domain/types";

interface BuyerMicroStorefrontProps {
  data: PublicStorefrontData;
  deepLinkSource?: string | null;
  deepLinkBundleId?: string | null;
  onSelectItem?: (itemId: string) => void;
  onSelectBundle?: (bundleId: string) => void;
}

function itemStatusLabel(item: PublicStorefrontItem): string {
  switch (item.status) {
    case "DEAL_PENDING_APPROVAL":
      return "SEDANG DITINJAU DEAL";
    case "SOLD":
      return "TERJUAL [LOCKED]";
    case "NEGOTIATING":
      return `${item.activeBiddersCount} PENAWAR AKTIF`;
    case "DRAFT":
      return "BELUM DIPUBLIKASIKAN";
    case "AVAILABLE":
    default:
      return item.activeBiddersCount > 0
        ? `${item.conditionScore}% MULUS | ${item.activeBiddersCount} PENAWAR AKTIF`
        : `${item.conditionScore}% MULUS | TERSEDIA`;
  }
}

export function BuyerMicroStorefront({
  data,
  deepLinkSource = null,
  deepLinkBundleId = null,
  onSelectItem,
  onSelectBundle,
}: BuyerMicroStorefrontProps) {
  const router = useRouter();
  const { storefront, bundles, items } = data;

  const showDeepLinkBanner = Boolean(deepLinkSource || deepLinkBundleId);
  const sourceLabel = (deepLinkSource ?? storefront.deepLinkDefault.source).toUpperCase();
  const linkedBundle =
    bundles.find((bundle) => bundle.id === deepLinkBundleId) ??
    bundles.find((bundle) => bundle.id === storefront.deepLinkDefault.bundleId) ??
    null;

  const itemHref = (itemId: string) => `/s/${storefront.slug}/item/${itemId}`;

  const openItem = (itemId: string) => {
    if (onSelectItem) {
      onSelectItem(itemId);
      return;
    }
    router.push(itemHref(itemId));
  };

  const openBundle = (bundle: DynamicBundle) => {
    if (onSelectBundle) {
      onSelectBundle(bundle.id);
      return;
    }
    const firstItemId = bundle.itemIds[0];
    if (firstItemId) {
      router.push(itemHref(firstItemId));
    }
  };

  const handleDeepLinkAction = () => {
    if (linkedBundle) {
      openBundle(linkedBundle);
      return;
    }
    const catalog = document.getElementById("katalog");
    catalog?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      data-polarity="light"
      className="min-h-screen bg-[#F5F4EE] text-[#0C0E10] font-sans flex flex-col"
    >
      <header className="border-b border-[#DCDAD0] bg-[#F5F4EE] px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-light.svg"
            alt="LapakKilat AGENT"
            width={140}
            height={28}
            className="h-7 w-auto"
          />
          <span className="text-[#DCDAD0] font-mono" aria-hidden="true">
            |
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#5A626B]">
            / {storefront.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 border border-[#087A42] bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs text-[#087A42] lk-tabular">
          <span>
            SISA WAKTU: <strong>{storefront.countdownLabel}</strong>
          </span>
          <span className="text-[#DCDAD0]" aria-hidden="true">
            |
          </span>
          <span>COD: {storefront.codLocation}</span>
          <span className="border border-[#DCDAD0] bg-[#F5F4EE] text-[#0C0E10] px-1.5 py-0.5 text-[10px]">
            TANPA LOGIN
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-8">
        {showDeepLinkBanner && (
          <section className="border border-[#DCDAD0] border-l-4 border-l-[#087A42] bg-[#FFFFFF] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono text-xs font-semibold text-[#087A42]">
                [ {sourceLabel} // {linkedBundle ? `PAKET ${linkedBundle.id.toUpperCase()} AUTO-OPEN` : "TAUTAN KONTEKSTUAL"} ]
              </div>
              <p className="text-sm lg:text-base text-[#0C0E10] leading-relaxed">
                {storefront.deepLinkDefault.greeting}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDeepLinkAction}
              className="shrink-0 min-h-[44px] bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-semibold uppercase tracking-[0.08em] px-5 py-3 hover:brightness-95 lk-focus-light"
            >
              {linkedBundle ? "Buka Paket Hemat -&gt;" : "Lihat Katalog -&gt;"}
            </button>
          </section>
        )}

        {items.length === 0 ? (
          <section
            aria-live="polite"
            className="border border-[#DCDAD0] border-l-4 border-l-[#087A42] bg-[#FFFFFF] p-6 lg:p-10 space-y-2"
          >
            <h1 className="font-mono text-xs uppercase tracking-[0.12em] text-[#087A42]">
              ETALASE SEDANG KOSONG
            </h1>
            <p className="text-base lg:text-lg font-semibold text-[#0C0E10]">
              Belum ada item yang siap ditawar.
            </p>
            <p className="text-sm text-[#5A626B] leading-relaxed">
              Penjual belum memublikasikan stok untuk sesi ini. Muat ulang halaman beberapa saat lagi
              atau cek tautan dari grup WhatsApp.
            </p>
          </section>
        ) : (
          <>
            <section className="space-y-3" aria-labelledby="paket-hemat-title">
              <h1
                id="paket-hemat-title"
                className="font-mono text-xs uppercase tracking-[0.12em] text-[#0C0E10]"
              >
                01 // PAKET HEMAT DINAMIS (DYNAMIC BUNDLES)
              </h1>
              {bundles.length === 0 ? (
                <p className="border border-[#DCDAD0] bg-[#FFFFFF] p-4 font-mono text-xs text-[#5A626B]">
                  BELUM ADA PAKET HEMAT // TAWAR SATUAN DI KATALOG
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {bundles.map((bundle) => {
                    const bundleItems = items.filter((it) => bundle.itemIds.includes(it.id));
                    const isBundleActive =
                      bundle.status === "ACTIVE" || bundle.status === "PROPOSED_REROUTE";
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
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-block bg-[#087A42] text-[#FFFFFF] font-mono text-[11px] font-semibold px-2 py-0.5 uppercase">
                              HEMAT {formatIdr(bundle.savingsIdr)}
                            </span>
                            {!isBundleActive && (
                              <span className="inline-block border border-[#DCDAD0] bg-[#F5F4EE] font-mono text-[10px] uppercase text-[#5A626B] px-2 py-0.5">
                                PAKET TIDAK AKTIF
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 self-stretch sm:self-center justify-between">
                          <div className="flex gap-1.5">
                            {bundleItems.map((bi) => (
                              <img
                                key={bi.id}
                                src={bi.imageSrc}
                                alt={bi.name}
                                width={640}
                                height={640}
                                loading="lazy"
                                className="w-16 h-16 object-cover border border-[#DCDAD0] bg-[#ECEAE2]"
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            disabled={!isBundleActive || bundleItems.length === 0}
                            onClick={() => openBundle(bundle)}
                            className={
                              bundle.highlight && isBundleActive
                                ? "min-h-[44px] bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-semibold px-4 py-2.5 hover:brightness-95 disabled:bg-[#DCDAD0] disabled:text-[#5A626B] lk-focus-light"
                                : "min-h-[44px] border border-[#0C0E10] disabled:border-[#DCDAD0] disabled:text-[#5A626B] text-[#0C0E10] font-mono text-xs font-semibold px-4 py-2.5 hover:bg-[#0C0E10] hover:text-[#FFFFFF] disabled:hover:bg-transparent disabled:hover:text-[#5A626B] lk-focus-light"
                            }
                          >
                            {bundle.highlight && isBundleActive ? "Tawar Paket -&gt;" : "Lihat Paket"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section id="katalog" className="space-y-3" aria-labelledby="katalog-title">
              <h2
                id="katalog-title"
                className="font-mono text-xs uppercase tracking-[0.12em] text-[#0C0E10]"
              >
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
                            width={640}
                            height={640}
                            loading="lazy"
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
                            {itemStatusLabel(item)}
                          </div>
                        </div>
                      </div>

                      {isLocked ? (
                        <Link
                          href={itemHref(item.id)}
                          aria-label={`Pantau antrean ${item.name}`}
                          className="flex items-center justify-center w-full min-h-[44px] border border-[#DCDAD0] bg-[#F5F4EE] py-2 font-mono text-xs font-semibold text-[#5A626B] hover:border-[#087A42] hover:text-[#087A42] transition-colors lk-focus-light"
                        >
                          Pantau Antrean
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openItem(item.id)}
                          className="w-full min-h-[44px] border border-[#0C0E10] py-2 font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#0C0E10] hover:text-[#FFFFFF] transition-colors lk-focus-light"
                        >
                          Tawar Sekarang
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-[#DCDAD0] px-4 lg:px-8 py-3 font-mono text-[11px] text-[#5A626B] flex flex-wrap justify-between gap-2">
        <span>ETALASE PUBLIK ZERO-LOGIN // STATUS STOK REAL-TIME VIA SSE</span>
        <span>LAPAKKILAT-AGENT // {storefront.slug}</span>
      </footer>
    </div>
  );
}
