"use client";

import React, { useState } from "react";
import type { SellerPrivateItem, VelocityTag } from "../shared/app.types";
import { formatIdr } from "../shared/negotiationEngine";

interface SceneIngestionStudioProps {
  initialItems: SellerPrivateItem[];
  sourceImageSrc?: string;
  onPublishStorefront?: (payload: {
    items: SellerPrivateItem[];
    revenueTargetIdr: number;
    deadlineHours: number;
    pickupPreference: string;
    codLocation: string;
  }) => void;
}

export function SceneIngestionStudio({
  initialItems,
  sourceImageSrc = "/assets/images/bazaar-table-clean-16x9.webp",
  onPublishStorefront,
}: SceneIngestionStudioProps) {
  const [items, setItems] = useState<SellerPrivateItem[]>(initialItems);
  const [selectedId, setSelectedId] = useState<string>(initialItems[0]?.id ?? "");
  const [revenueTargetIdr, setRevenueTargetIdr] = useState<number>(3000000);
  const [deadlineHours, setDeadlineHours] = useState<number>(36);
  const [pickupPreference, setPickupPreference] = useState<string>("COD_TODAY");
  const [codLocation, setCodLocation] = useState<string>("Bazar Kemang Booth B-04");
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

  const updateItemPrice = (id: string, field: "displayPriceIdr" | "floorPriceIdr", value: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const safeVal = Math.max(5000, value);
        if (field === "floorPriceIdr") {
          return { ...item, floorPriceIdr: Math.min(safeVal, item.displayPriceIdr) };
        }
        return {
          ...item,
          displayPriceIdr: safeVal,
          floorPriceIdr: Math.min(item.floorPriceIdr, safeVal),
        };
      })
    );
  };

  const toggleVelocity = (id: string) => {
    const order: VelocityTag[] = ["FAST_MOVING", "NORMAL", "SLOW_MOVING"];
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = order[(order.indexOf(item.velocityTag) + 1) % order.length];
        return { ...item, velocityTag: next };
      })
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePublish = () => {
    onPublishStorefront?.({
      items,
      revenueTargetIdr,
      deadlineHours,
      pickupPreference,
      codLocation,
    });
    setPublishedSlug("bazar-kemang");
  };

  return (
    <div className="min-h-screen bg-[#0C0E10] text-[#F5F4EE] font-sans flex flex-col">
      {/* Top Architectural Bar */}
      <header className="border-b border-[#24282E] px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/svg/lapakkilat-lockup-horizontal-dark.svg"
            alt="LapakKilat AGENT"
            className="h-7 w-auto"
          />
          <span className="text-[#24282E] font-mono">|</span>
          <span className="font-mono text-xs tracking-[0.12em] uppercase text-[#8B929A]">
            / SELLER STUDIO // SCENE INGESTION
          </span>
        </div>

        {/* 4-Step Pipeline Tracker */}
        <ol className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em]">
          <li className="border border-[#24282E] bg-[#121519] px-2.5 py-1 text-[#8B929A]">
            01 DETECT BOX_2D [OK]
          </li>
          <li className="text-[#8B929A]" aria-hidden="true">-&gt;</li>
          <li className="border border-[#24282E] bg-[#121519] px-2.5 py-1 text-[#8B929A]">
            02 CROP 8% PAD [OK]
          </li>
          <li className="text-[#8B929A]" aria-hidden="true">-&gt;</li>
          <li className="border border-[#24282E] bg-[#121519] px-2.5 py-1 text-[#8B929A]">
            03 REMBG CUTOUT [OK]
          </li>
          <li className="text-[#CCFF00]" aria-hidden="true">-&gt;</li>
          <li className="border border-[#CCFF00] bg-[#171B21] px-2.5 py-1 text-[#CCFF00] font-semibold">
            04 PRICING [AKTIF]
          </li>
        </ol>
      </header>

      {/* Main 50/50 Split Workspace */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#24282E]">
        {/* Left Column: Bounding Box Verification */}
        <section className="p-5 lg:p-8 flex flex-col gap-5">
          <div>
            <h1 className="font-mono text-sm uppercase tracking-[0.12em] text-[#F5F4EE]">
              01 // VERIFIKASI BOUNDING BOX (1 FOTO -&gt; {items.length} ITEM)
            </h1>
            <p className="font-mono text-xs text-[#8B929A] mt-1">
              [STATUS: {items.length} OBJEK TERDETEKSI // KLIK KOTAK UNTUK INSPEKSI ATAU HAPUS DETEKSI KELIRU]
            </p>
          </div>

          <div className="relative w-full aspect-video border border-[#24282E] bg-[#121519] overflow-hidden">
            <img
              src={sourceImageSrc}
              alt="Foto meja bazar dengan lima barang preloved"
              className="w-full h-full object-cover"
            />
            {items.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  style={{
                    left: `${item.bboxPercent.x}%`,
                    top: `${item.bboxPercent.y}%`,
                    width: `${item.bboxPercent.w}%`,
                    height: `${item.bboxPercent.h}%`,
                  }}
                  className={`absolute text-left transition-colors lk-focus-dark ${
                    isSelected
                      ? "border-2 border-[#CCFF00] bg-[#CCFF00]/10"
                      : "border border-[#CCFF00]/75 hover:border-[#CCFF00]"
                  }`}
                >
                  <span className="inline-block bg-[#CCFF00] text-[#0C0E10] font-mono text-[10px] font-bold px-1.5 py-0.5 uppercase -translate-y-full">
                    {item.code} {item.name.split(" ")[0]}
                    {item.velocityTag === "SLOW_MOVING" ? " [SLOW]" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Media Telemetry & Re-upload Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#24282E] bg-[#121519] px-4 py-3">
            <span className="font-mono text-[11px] text-[#8B929A]">
              MEDIA: meja-bazar-kemang.jpg | GEMINI 2.5 FLASH + REMBG | SELESAI 9.4 DTK
            </span>
            <label className="cursor-pointer border border-[#24282E] hover:border-[#F5F4EE] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F4EE]">
              Ganti Foto / Video 5 dtk
              <input type="file" accept="image/*,video/mp4" className="sr-only" />
            </label>
          </div>
        </section>

        {/* Right Column: Inventory Table + Campaign Target */}
        <section className="flex flex-col divide-y divide-[#24282E]">
          {/* Panel 02: Inventory & Floor Price Isolation */}
          <div className="p-5 lg:p-8 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-mono text-sm uppercase tracking-[0.12em] text-[#F5F4EE]">
                02 // TABEL INVENTARIS &amp; ISOLASI FLOOR PRICE
              </h2>
              <span className="font-mono text-[11px] text-[#F59E0B] border border-[#F59E0B]/50 px-2 py-0.5">
                DB PRIVATE COLUMN
              </span>
            </div>

            <div className="overflow-x-auto border border-[#24282E]">
              <table className="w-full text-left border-collapse font-mono text-xs lk-tabular">
                <thead>
                  <tr className="border-b border-[#24282E] bg-[#121519] text-[#8B929A] text-[10px] uppercase tracking-[0.08em]">
                    <th className="p-2.5">ITEM</th>
                    <th className="p-2.5">KONDISI</th>
                    <th className="p-2.5">VELOCITY</th>
                    <th className="p-2.5">PAJANG (PUBLIK)</th>
                    <th className="p-2.5 bg-[#1B1710] text-[#F59E0B]">FLOOR PRICE (DB PRIVATE)</th>
                    <th className="p-2.5 text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24282E]">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={
                        item.id === selectedId ? "bg-[#171B21]" : "bg-[#0C0E10] hover:bg-[#121519]"
                      }
                    >
                      <td className="p-2.5 text-[#F5F4EE] font-medium">
                        {item.code} {item.name.slice(0, 20)}
                      </td>
                      <td className="p-2.5 text-[#8B929A]">{item.conditionScore}%</td>
                      <td className="p-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleVelocity(item.id);
                          }}
                          className="border border-[#24282E] px-1.5 py-0.5 text-[10px] uppercase text-[#F5F4EE] hover:border-[#CCFF00]"
                        >
                          {item.velocityTag.replace("_MOVING", "")}
                        </button>
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          step={5000}
                          value={item.displayPriceIdr}
                          onChange={(e) =>
                            updateItemPrice(item.id, "displayPriceIdr", Number(e.target.value))
                          }
                          aria-label={`Harga pajang ${item.name}`}
                          className="w-24 bg-[#121519] border border-[#24282E] px-2 py-1 text-[#F5F4EE] lk-focus-dark"
                        />
                      </td>
                      <td className="p-2.5 bg-[#1B1710]/70">
                        <input
                          type="number"
                          step={5000}
                          value={item.floorPriceIdr}
                          onChange={(e) =>
                            updateItemPrice(item.id, "floorPriceIdr", Number(e.target.value))
                          }
                          aria-label={`Floor price rahasia ${item.name}`}
                          className="w-24 bg-[#0C0E10] border border-[#F59E0B]/60 px-2 py-1 text-[#F59E0B] lk-focus-dark"
                        />
                      </td>
                      <td className="p-2.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeItem(item.id);
                          }}
                          className="text-[#8B929A] hover:text-[#E5484D] text-[10px] uppercase"
                        >
                          [HAPUS]
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Panel 03: Campaign Target & Publish CTA */}
          <div className="p-5 lg:p-8 bg-[#121519]">
            <h2 className="font-mono text-sm uppercase tracking-[0.12em] text-[#F5F4EE] mb-4">
              03 // TARGET KAMPANYE &amp; ATURAN CUCI GUDANG
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5 font-mono">
              <label className="flex flex-col gap-1.5 text-[11px] uppercase text-[#8B929A]">
                TARGET DANA (IDR)
                <input
                  type="number"
                  step={100000}
                  value={revenueTargetIdr}
                  onChange={(e) => setRevenueTargetIdr(Number(e.target.value))}
                  className="bg-[#0C0E10] border border-[#24282E] px-3 py-2 text-sm text-[#F5F4EE] lk-tabular lk-focus-dark"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[11px] uppercase text-[#8B929A]">
                TENGGAT (JAM)
                <input
                  type="number"
                  min={1}
                  max={168}
                  value={deadlineHours}
                  onChange={(e) => setDeadlineHours(Number(e.target.value))}
                  className="bg-[#0C0E10] border border-[#24282E] px-3 py-2 text-sm text-[#F5F4EE] lk-tabular lk-focus-dark"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[11px] uppercase text-[#8B929A]">
                PRIORITAS PENGAMBILAN
                <select
                  value={pickupPreference}
                  onChange={(e) => setPickupPreference(e.target.value)}
                  className="bg-[#0C0E10] border border-[#24282E] px-3 py-2 text-sm text-[#F5F4EE] lk-focus-dark"
                >
                  <option value="COD_TODAY">COD_TODAY</option>
                  <option value="INSTANT_COURIER">INSTANT_COURIER</option>
                  <option value="FLEXIBLE">FLEXIBLE</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-[11px] uppercase text-[#8B929A]">
                LOKASI COD
                <input
                  type="text"
                  value={codLocation}
                  onChange={(e) => setCodLocation(e.target.value)}
                  className="bg-[#0C0E10] border border-[#24282E] px-3 py-2 text-sm text-[#F5F4EE] lk-focus-dark"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="font-mono text-xs text-[#8B929A]">
                TOTAL PAJANG: <span className="text-[#F5F4EE]">{formatIdr(items.reduce((s, i) => s + i.displayPriceIdr, 0))}</span>
              </div>
              <button
                type="button"
                onClick={handlePublish}
                className="bg-[#CCFF00] text-[#0C0E10] font-mono text-xs font-bold uppercase tracking-[0.1em] px-6 py-3 hover:brightness-95 lk-focus-dark"
              >
                Terbitkan Etalase -&gt;
              </button>
            </div>

            {publishedSlug && (
              <div className="mt-4 border border-[#CCFF00] bg-[#0C0E10] p-3 font-mono text-xs text-[#CCFF00]">
                ETALASE TERBIT: /s/{publishedSlug} | DASHBOARD HITL: /seller/dashboard/{publishedSlug}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Flush Bottom Status Rail */}
      <footer className="border-t border-[#24282E] px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8B929A]">
        <span>ZERO-TRUST ISOLATION: KOLOM FLOOR PRICE TIDAK PERNAH MASUK PROMPT LLM ATAU API PUBLIK</span>
        <span>PIPELINE: GEMINI 2.5 FLASH + REMBG</span>
      </footer>
    </div>
  );
}
