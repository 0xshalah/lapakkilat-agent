"use client";

import { useState } from "react";
import Link from "next/link";
import type { SaasLandingContent } from "./landing-saas.types";

interface SaasHeroSectionProps {
  hero: SaasLandingContent["hero"];
  useCleanPhotoWithInteractiveBoxes?: boolean;
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function SaasHeroSection({
  hero,
  useCleanPhotoWithInteractiveBoxes = true,
}: SaasHeroSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(hero.detectedItems[0]?.id ?? "");
  const [imgSrc, setImgSrc] = useState<string>(
    useCleanPhotoWithInteractiveBoxes ? hero.cleanPhotoSrc : hero.fallbackAnnotatedSrc
  );
  const [showOverlay, setShowOverlay] = useState<boolean>(useCleanPhotoWithInteractiveBoxes);

  const selectedItem =
    hero.detectedItems.find((item) => item.id === selectedId) ?? hero.detectedItems[0];

  return (
    <section className="border-b border-[#24282E] bg-[#0C0E10] py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: natural Indonesian value proposition */}
          <div className="lg:col-span-6">
            <div className="inline-block rounded-[2px] border border-[#24282E] bg-[#121519] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B929A]">
              {hero.eyebrow}
            </div>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#F5F4EE] sm:text-5xl">
              <span className="block">{hero.headlineLine1}</span>
              <span className="block">
                {hero.headlineLine2Prefix}
                <span className="text-[#CCFF00]">{hero.headlineLine2Accent}</span>
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[#C2C7CE]">
              {hero.leadCopy}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#8B929A]">
              {hero.trustSubnote}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={hero.primaryCta.href}
                className="lk-focus inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#CCFF00] px-5 py-2.5 text-sm font-bold text-[#0C0E10] transition-colors hover:bg-[#B8E600]"
              >
                <span>{hero.primaryCta.label}</span>
                <span aria-hidden="true">-&gt;</span>
              </Link>
              <Link
                href={hero.secondaryCta.href}
                className="lk-focus inline-flex min-h-[44px] items-center rounded-[2px] border border-[#24282E] bg-[#121519] px-5 py-2.5 text-sm font-semibold text-[#F5F4EE] transition-colors hover:border-[#343A43]"
              >
                {hero.secondaryCta.label}
              </Link>
            </div>
          </div>

          {/* Right column: Interactive 5-item scene decomposition SaaS card */}
          <div className="lg:col-span-6">
            <div className="lk-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#24282E] px-4 py-2.5">
                <span className="font-mono text-xs font-medium text-[#F5F4EE]">
                  {hero.previewCardHeader.leftLabel}
                </span>
                <span className="rounded-[2px] border border-[#CCFF00]/40 bg-[#CCFF00]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#CCFF00]">
                  {hero.previewCardHeader.rightBadge}
                </span>
              </div>

              <div className="p-3">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] border border-[#24282E] bg-[#0C0E10]">
                  <img
                    src={imgSrc}
                    width={1600}
                    height={900}
                    loading="eager"
                    decoding="async"
                    alt="Meja bazar berisi lima barang display: lampu meja, rak buku kayu, helm, keyboard mekanik, dan tas kanvas yang dipisahkan otomatis oleh LapakKilat-Agent"
                    className="h-full w-full object-cover"
                    onError={() => {
                      if (imgSrc !== hero.fallbackAnnotatedSrc) {
                        setImgSrc(hero.fallbackAnnotatedSrc);
                        setShowOverlay(false);
                      }
                    }}
                  />

                  {showOverlay &&
                    hero.detectedItems.map((item) => {
                      const active = item.id === selectedItem?.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          style={{
                            left: `${item.bboxPercent.left}%`,
                            top: `${item.bboxPercent.top}%`,
                            width: `${item.bboxPercent.width}%`,
                            height: `${item.bboxPercent.height}%`,
                          }}
                          className={`lk-focus absolute border-2 text-left transition-colors ${
                            active
                              ? "border-[#CCFF00] bg-[#CCFF00]/15"
                              : "border-[#CCFF00]/75 bg-transparent hover:bg-[#CCFF00]/10"
                          }`}
                          aria-label={`Inspeksi ${item.name}`}
                          aria-pressed={active}
                        >
                          <span className="absolute -top-6 left-0 whitespace-nowrap rounded-[2px] bg-[#CCFF00] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0C0E10]">
                            {item.code}: {item.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                </div>

                {/* Item selector chips + selected item inspection strip */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {hero.detectedItems.map((item) => {
                    const active = item.id === selectedItem?.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`lk-focus inline-flex min-h-[44px] items-center rounded-[2px] border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                          active
                            ? "border-[#CCFF00] bg-[#CCFF00]/15 text-[#CCFF00]"
                            : "border-[#24282E] bg-[#0C0E10] text-[#8B929A] hover:text-[#F5F4EE]"
                        }`}
                        aria-pressed={active}
                      >
                        {item.code}: {item.shortLabel}
                      </button>
                    );
                  })}
                </div>

                {selectedItem && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[#24282E] bg-[#0C0E10] px-3 py-2 text-xs">
                    <div>
                      <span className="font-semibold text-[#F5F4EE]">{selectedItem.name}</span>
                      <span className="mx-2 text-[#343A43]">|</span>
                      <span className="text-[#8B929A]">{selectedItem.condition}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="font-bold text-[#F5F4EE]">
                        {formatRupiah(selectedItem.displayPriceIdr)}
                      </span>
                      <span className="rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-1.5 py-0.5 text-[10px] text-[#F59E0B]">
                        FLOOR: {selectedItem.floorStatus}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Stat Bar */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {hero.statBar.map((stat) => (
            <div key={stat.id} className="lk-card flex items-start gap-3.5 p-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#CCFF00]/35 bg-[#CCFF00]/10 font-mono text-xs font-bold text-[#CCFF00]">
                {stat.icon === "bolt" ? "01" : stat.icon === "shield" ? "02" : "03"}
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#F5F4EE]">{stat.title}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#8B929A]">
                  {stat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
