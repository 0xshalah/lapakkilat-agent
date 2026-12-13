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

function itemStatusClass(item: PublicStorefrontItem): string {
  switch (item.status) {
    case "DEAL_PENDING_APPROVAL":
      return "border-[#B45309] bg-[#FFF7EA] text-[#B45309]";
    case "NEGOTIATING":
      return "border-[#087A42] bg-[#FFFFFF] text-[#087A42]";
    case "SOLD":
    case "DRAFT":
      return "border-[#DCDAD0] bg-[#F5F4EE] text-[#5A626B]";
    case "AVAILABLE":
    default:
      return "border-[#087A42] bg-[#FFFFFF] text-[#087A42]";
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
  const sourceLabel = (deepLinkSource ?? storefront.deepLinkDefault.source)
    .replace(/_/g, " ")
    .toUpperCase();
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
      <header className="border-b border-[#DCDAD0] bg-[#F5F4EE] px-4 lg:px-8 py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/assets/svg/lapakkilat-lockup-horizontal-light.svg"
              alt="LapakKilat AGENT"
              width={120}
              height={24}
              className="h-6 w-auto shrink-0"
            />
            <h1 className="min-w-0 font-mono text-sm font-bold uppercase leading-tight tracking-[0.04em] break-words">
              {storefront.title}
            </h1>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] text-[#087A42]">
            <span>
              SISA <strong className="lk-tabular">{storefront.countdownLabel}</strong>
            </span>
            <span className="hidden h-3 w-px bg-[#DCDAD0] sm:block" aria-hidden="true" />
            <span className="min-w-0 break-words">COD: {storefront.codLocation}</span>
            <span className="border border-[#DCDAD0] bg-[#FFFFFF] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#0C0E10]">
              TANPA LOGIN
            </span>
          </div>
        </div>
      </header>

      <div className="border-b border-[#DCDAD0] bg-[#FFFFFF] px-4 lg:px-8 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-[#5A626B] flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-bold text-[#087A42]">1 LIHAT</span>
        <span aria-hidden="true">&gt;</span>
        <span>2 TAWAR</span>
        <span aria-hidden="true">&gt;</span>
        <span>3 PENJUAL SETUJU</span>
        <span aria-hidden="true">&gt;</span>
        <span>4 STRUK</span>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-5 space-y-6">
        {showDeepLinkBanner && (
          <section className="border border-[#DCDAD0] border-l-4 border-l-[#087A42] bg-[#FFFFFF] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="font-mono text-[10px] font-semibold uppercase text-[#087A42] break-words">
                [ {sourceLabel} // {linkedBundle ? linkedBundle.id.toUpperCase() : "ETALASE"} ]
              </div>
              <p className="text-sm font-semibold leading-snug text-[#0C0E10] break-words">
                {linkedBundle ? linkedBundle.name : "Pilih item, lalu tawar."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDeepLinkAction}
              className="shrink-0 min-h-[44px] bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-semibold uppercase tracking-[0.08em] px-4 hover:brightness-95 lk-focus-light"
            >
              {linkedBundle ? "Buka Paket -&gt;" : "Lihat Katalog -&gt;"}
            </button>
          </section>
        )}

        {items.length === 0 ? (
          <section
            aria-live="polite"
            className="border border-[#DCDAD0] border-l-4 border-l-[#087A42] bg-[#FFFFFF] p-5 space-y-1.5"
          >
            <h2 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#087A42]">
              ETALASE KOSONG
            </h2>
            <p className="text-base font-semibold text-[#0C0E10]">Belum ada item untuk ditawar.</p>
            <p className="text-sm leading-snug text-[#5A626B]">
              Muat ulang halaman atau buka tautan dari grup.
            </p>
          </section>
        ) : (
          <>
            <section className="space-y-2.5" aria-labelledby="paket-hemat-title">
              <h2
                id="paket-hemat-title"
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A626B]"
              >
                01 // PAKET HEMAT
              </h2>
              {bundles.length === 0 ? (
                <p className="border border-[#DCDAD0] bg-[#FFFFFF] p-3 font-mono text-xs text-[#5A626B]">
                  BELUM ADA PAKET // TAWAR SATUAN
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {bundles.map((bundle) => {
                    const bundleItems = items.filter((it) => bundle.itemIds.includes(it.id));
                    const isBundleActive =
                      bundle.status === "ACTIVE" || bundle.status === "PROPOSED_REROUTE";
                    return (
                      <article
                        key={bundle.id}
                        className="border border-[#DCDAD0] bg-[#FFFFFF] p-4 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="min-w-0 text-base font-bold uppercase leading-tight tracking-[-0.01em] break-words">
                            {bundle.name}
                          </h3>
                          <div className="flex shrink-0 gap-1.5">
                            {bundleItems.slice(0, 2).map((bi) => (
                              <img
                                key={bi.id}
                                src={bi.imageSrc}
                                alt=""
                                width={640}
                                height={640}
                                loading="lazy"
                                className="w-12 h-12 sm:w-14 sm:h-14 object-cover border border-[#DCDAD0] bg-[#ECEAE2]"
                              />
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="font-mono text-xl font-bold text-[#0C0E10] lk-tabular">
                            {formatIdr(bundle.bundlePriceIdr)}
                          </span>
                          <span className="bg-[#087A42] text-[#FFFFFF] font-mono text-[10px] font-semibold px-1.5 py-0.5 uppercase">
                            HEMAT {formatIdr(bundle.savingsIdr)}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={!isBundleActive || bundleItems.length === 0}
                          onClick={() => openBundle(bundle)}
                          className={
                            bundle.highlight && isBundleActive
                              ? "w-full min-h-[44px] bg-[#087A42] text-[#FFFFFF] font-mono text-xs font-semibold px-3 hover:brightness-95 disabled:bg-[#DCDAD0] disabled:text-[#5A626B] lk-focus-light"
                              : "w-full min-h-[44px] border border-[#0C0E10] text-[#0C0E10] font-mono text-xs font-semibold px-3 hover:bg-[#0C0E10] hover:text-[#FFFFFF] disabled:border-[#DCDAD0] disabled:text-[#5A626B] disabled:hover:bg-transparent disabled:hover:text-[#5A626B] lk-focus-light"
                          }
                        >
                          {!isBundleActive
                            ? "Paket Nonaktif"
                            : bundle.highlight
                              ? "Tawar Paket -&gt;"
                              : "Lihat Paket"}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <section id="katalog" className="space-y-2.5" aria-labelledby="katalog-title">
              <h2
                id="katalog-title"
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5A626B]"
              >
                02 // KATALOG ({items.length} ITEM)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {items.map((item) => {
                  const isLocked = item.status !== "AVAILABLE";
                  return (
                    <article
                      key={item.id}
                      className="border border-[#DCDAD0] bg-[#FFFFFF] p-2.5 flex flex-col gap-2"
                    >
                      <div className="aspect-square w-full overflow-hidden border border-[#DCDAD0] bg-[#ECEAE2]">
                        <img
                          src={item.imageSrc}
                          alt={item.name}
                          width={640}
                          height={640}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[#0C0E10] break-words">
                          {item.name}
                        </h3>
                        <div className="font-mono text-sm font-bold text-[#0C0E10] lk-tabular">
                          {formatIdr(item.displayPriceIdr)}
                        </div>
                        <span
                          className={`inline-block border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${itemStatusClass(item)}`}
                        >
                          {itemStatusLabel(item)}
                        </span>
                      </div>

                      {isLocked ? (
                        <Link
                          href={itemHref(item.id)}
                          aria-label={`Pantau ${item.name}`}
                          className="mt-auto flex w-full min-h-[44px] items-center justify-center border border-[#DCDAD0] bg-[#F5F4EE] font-mono text-xs font-semibold text-[#5A626B] hover:border-[#087A42] hover:text-[#087A42] transition-colors lk-focus-light"
                        >
                          Pantau
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openItem(item.id)}
                          className="mt-auto w-full min-h-[44px] border border-[#0C0E10] font-mono text-xs font-semibold text-[#0C0E10] hover:bg-[#0C0E10] hover:text-[#FFFFFF] transition-colors lk-focus-light"
                        >
                          Tawar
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

      <footer className="border-t border-[#DCDAD0] px-4 lg:px-8 py-3 font-mono text-[10px] text-[#5A626B] flex flex-wrap justify-between gap-2">
        <span>ZERO LOGIN // COD DI TEMPAT</span>
        <span>LAPAKKILAT // {storefront.slug}</span>
      </footer>
    </div>
  );
}
