"use client";

import React, { useEffect, useRef, useState } from "react";
import { formatIdr } from "@/domain/format";
import type { SellerPrivateItem, VelocityTag } from "@/domain/types";

export interface SceneIngestionStudioProps {
  initialItems: SellerPrivateItem[];
  sourceImageSrc?: string;
  onPublishStorefront?: (payload: {
    items: SellerPrivateItem[];
    revenueTargetIdr: number;
    deadlineHours: number;
    pickupPreference: string;
    codLocation: string;
  }) => Promise<{ slug: string } | void> | void;
}

type PriceField = "displayPriceIdr" | "floorPriceIdr";
type PublishState = "idle" | "loading" | "done" | "error";

const MIN_PRICE_IDR = 5000;
const MAX_DEADLINE_HOURS = 168;
const DEFAULT_SOURCE_IMAGE = "/assets/images/bazaar-table-clean-16x9.webp";
const VELOCITY_ORDER: VelocityTag[] = ["FAST_MOVING", "NORMAL", "SLOW_MOVING"];

function draftKey(itemId: string, field: PriceField): string {
  return `${itemId}:${field}`;
}

export function SceneIngestionStudio({
  initialItems,
  sourceImageSrc = DEFAULT_SOURCE_IMAGE,
  onPublishStorefront,
}: SceneIngestionStudioProps) {
  const [items, setItems] = useState<SellerPrivateItem[]>(initialItems);
  const [selectedId, setSelectedId] = useState<string>(initialItems[0]?.id ?? "");
  const [revenueTargetIdr, setRevenueTargetIdr] = useState<number>(3000000);
  const [deadlineHours, setDeadlineHours] = useState<number>(36);
  const [pickupPreference, setPickupPreference] = useState<string>("COD_TODAY");
  const [codLocation, setCodLocation] = useState<string>("Bazar Kemang Booth B-04");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [revenueDraft, setRevenueDraft] = useState<string | null>(null);
  const [deadlineDraft, setDeadlineDraft] = useState<string | null>(null);
  const [targetError, setTargetError] = useState<string | null>(null);
  const [deadlineError, setDeadlineError] = useState<string | null>(null);
  const [uploadName, setUploadName] = useState<string | null>(null);
  const [uploadType, setUploadType] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [publishState, setPublishState] = useState<PublishState>("idle");
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);

  // Revoke the single live object URL when the studio unmounts.
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const setRowError = (itemId: string, message: string | null) => {
    setRowErrors((prev) => {
      if (!message) {
        if (!(itemId in prev)) return prev;
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: message };
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0];
    if (!next) return;

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    const url = URL.createObjectURL(next);
    objectUrlRef.current = url;
    setPreviewUrl(url);
    setUploadName(next.name);
    setUploadType(next.type);
    // Allow re-picking the same file later.
    event.target.value = "";
  };

  const commitPrice = (itemId: string, field: PriceField, rawValue: string) => {
    const key = draftKey(itemId, field);
    setDrafts((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

    const trimmed = rawValue.trim();
    const target = items.find((item) => item.id === itemId);
    if (!target) return;

    if (trimmed === "") {
      setRowError(itemId, "HARGA TIDAK BOLEH KOSONG. NILAI SEBELUMNYA DIPERTAHANKAN.");
      return;
    }

    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      setRowError(itemId, "HARGA HARUS BERUPA ANGKA VALID. NILAI SEBELUMNYA DIPERTAHANKAN.");
      return;
    }

    const value = Math.round(parsed);
    if (value < MIN_PRICE_IDR) {
      setRowError(itemId, `HARGA MINIMAL ${formatIdr(MIN_PRICE_IDR)}. NILAI SEBELUMNYA DIPERTAHANKAN.`);
      return;
    }

    if (field === "floorPriceIdr") {
      if (value > target.displayPriceIdr) {
        setRowError(
          itemId,
          `FLOOR ${formatIdr(value)} DI ATAS HARGA PAJANG ${formatIdr(target.displayPriceIdr)}. NAIKKAN HARGA PAJANG DULU.`,
        );
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, floorPriceIdr: value } : item)),
      );
      setRowError(itemId, null);
      return;
    }

    if (value < target.floorPriceIdr) {
      setRowError(
        itemId,
        `HARGA PAJANG ${formatIdr(value)} DI BAWAH FLOOR ${formatIdr(target.floorPriceIdr)}. TURUNKAN FLOOR DULU.`,
      );
      return;
    }

    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, displayPriceIdr: value } : item)),
    );
    setRowError(itemId, null);
  };

  const commitRevenueTarget = (rawValue: string) => {
    setRevenueDraft(null);
    const parsed = Number(rawValue.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setTargetError("TARGET DANA HARUS ANGKA POSITIF. NILAI SEBELUMNYA DIPERTAHANKAN.");
      return;
    }
    setTargetError(null);
    setRevenueTargetIdr(Math.round(parsed));
  };

  const commitDeadline = (rawValue: string) => {
    setDeadlineDraft(null);
    const parsed = Number(rawValue.trim());
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > MAX_DEADLINE_HOURS) {
      setDeadlineError(`TENGGAT HARUS ANGKA 1 SAMPAI ${MAX_DEADLINE_HOURS} JAM.`);
      return;
    }
    setDeadlineError(null);
    setDeadlineHours(Math.round(parsed));
  };

  const toggleVelocity = (id: string) => {    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = VELOCITY_ORDER[(VELOCITY_ORDER.indexOf(item.velocityTag) + 1) % VELOCITY_ORDER.length];
        return { ...item, velocityTag: next };
      }),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setRowError(id, null);
    if (selectedId === id) {
      const remaining = items.filter((item) => item.id !== id);
      setSelectedId(remaining[0]?.id ?? "");
    }
  };

  const handlePublish = async () => {
    setPublishError(null);
    setPublishedSlug(null);

    if (items.length === 0) {
      setPublishState("error");
      setPublishError("TIDAK ADA ITEM UNTUK DITERBITKAN. PERTAHANKAN MINIMAL SATU DETEKSI.");
      return;
    }

    const invalid = items.filter(
      (item) =>
        !Number.isFinite(item.displayPriceIdr) ||
        !Number.isFinite(item.floorPriceIdr) ||
        item.displayPriceIdr < MIN_PRICE_IDR ||
        item.floorPriceIdr < 0 ||
        item.floorPriceIdr > item.displayPriceIdr,
    );
    if (invalid.length > 0) {
      setPublishState("error");
      setPublishError(
        `TOTAL ${invalid.length} ITEM BELUM VALID: PASTIKAN HARGA PAJANG ANGKA POSITIF DAN FLOOR TIDAK MELEBIHI HARGA PAJANG.`,
      );
      return;
    }

    if (!Number.isFinite(revenueTargetIdr) || revenueTargetIdr <= 0) {
      setPublishState("error");
      setPublishError("TARGET DANA HARUS ANGKA POSITIF.");
      return;
    }

    if (!Number.isFinite(deadlineHours) || deadlineHours < 1 || deadlineHours > MAX_DEADLINE_HOURS) {
      setPublishState("error");
      setPublishError(`TENGGAT HARUS 1 SAMPAI ${MAX_DEADLINE_HOURS} JAM.`);
      return;
    }

    setPublishState("loading");
    try {
      const result = await onPublishStorefront?.({
        items,
        revenueTargetIdr,
        deadlineHours,
        pickupPreference,
        codLocation,
      });

      if (!mountedRef.current) return;

      const slug =
        result && typeof result === "object" && "slug" in result && typeof result.slug === "string"
          ? result.slug
          : null;

      setPublishedSlug(slug);
      setPublishState("done");
    } catch (error) {
      if (!mountedRef.current) return;
      setPublishState("error");
      setPublishError(
        error instanceof Error && error.message
          ? `GAGAL MENERBITKAN: ${error.message}`
          : "GAGAL MENERBITKAN ETALASE. COBA LAGI.",
      );
    }
  };

  const mediaStatus = uploadName ? "PREVIEW LOKAL" : "MENUNGGU UPLOAD";
  const isVideoPreview = Boolean(previewUrl && uploadType && uploadType.startsWith("video/"));
  const publishDisabled = publishState === "loading";
  const totalDisplay = items.reduce((sum, item) => sum + item.displayPriceIdr, 0);

  return (
    <div className="min-h-screen bg-[#0C0E10] text-[#F5F4EE] font-sans flex flex-col">
      {/* Top Architectural Bar */}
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
          <span className="font-mono text-xs tracking-[0.12em] uppercase text-[#8B929A]">
            / SELLER STUDIO // SCENE INGESTION
          </span>
        </div>

        {/* 4-Step Pipeline Tracker: seed data, not a live run claim */}
        <ol className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em]">
          <li className="border border-[#24282E] bg-[#121519] px-2.5 py-1 text-[#8B929A]">
            01 DETECT BOX_2D [SEED]
          </li>
          <li className="text-[#8B929A]" aria-hidden="true">
            -&gt;
          </li>
          <li className="border border-[#24282E] bg-[#121519] px-2.5 py-1 text-[#8B929A]">
            02 CROP 8% PAD [SEED]
          </li>
          <li className="text-[#8B929A]" aria-hidden="true">
            -&gt;
          </li>
          <li className="border border-[#24282E] bg-[#121519] px-2.5 py-1 text-[#8B929A]">
            03 REMBG CUTOUT [SEED]
          </li>
          <li className="text-[#CCFF00]" aria-hidden="true">
            -&gt;
          </li>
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
            {isVideoPreview && previewUrl ? (
              <video
                src={previewUrl}
                controls
                muted
                playsInline
                className="w-full h-full object-cover"
                aria-label={`Pratinjau lokal video ${uploadName ?? ""}`}
              />
            ) : (
              <img
                src={previewUrl ?? sourceImageSrc} width={1600} height={900}
                alt={
                  previewUrl
                    ? `Pratinjau lokal ${uploadName ?? "berkas terpilih"}`
                    : "Foto meja bazar dengan lima barang preloved"
                }
                className="w-full h-full object-cover"
              />
            )}

            {previewUrl && (
              <span className="absolute left-0 top-0 z-10 bg-[#CCFF00] text-[#0C0E10] font-mono text-[10px] font-bold px-2 py-1 uppercase">
                PREVIEW LOKAL // BELUM DIUNGGAH
              </span>
            )}

            {items.map((item) => {
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  aria-label={`Pilih bounding box ${item.code} ${item.name}`}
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
            <div className="font-mono text-[11px] text-[#8B929A] space-y-1 break-all">
              <div>
                MEDIA:{" "}
                <span className="text-[#F5F4EE]">{uploadName ?? "BELUM ADA FILE TERPILIH"}</span> |
                GEMINI 2.5 FLASH + REMBG |{" "}
                <span className={uploadName ? "text-[#CCFF00]" : "text-[#F59E0B]"}>
                  {mediaStatus}
                </span>
              </div>
              <div>
                {uploadName
                  ? "BERKAS HANYA TERSIMPAN DI PERAMBAN. PIPA DETEKSI BELUM DIJALANKAN ULANG."
                  : "UNGGAH FOTO BARU UNTUK MENJALANKAN PIPA DETEKSI. DATA DI BAWAH MASIH SEED."}
              </div>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="border border-[#24282E] hover:border-[#F5F4EE] min-h-[44px] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F4EE] lk-focus-dark"
            >
              Pilih Foto / Video
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/mp4"
              className="hidden"
              onChange={handleFileChange}
              aria-label="Unggah foto atau video meja bazar"
            />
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
                <caption className="sr-only">
                  Tabel inventaris seller. Setiap baris dapat dipilih dengan Enter atau Spasi.
                </caption>
                <thead>
                  <tr className="border-b border-[#24282E] bg-[#121519] text-[#8B929A] text-[10px] uppercase tracking-[0.08em]">
                    <th scope="col" className="p-2.5">
                      ITEM
                    </th>
                    <th scope="col" className="p-2.5">
                      KONDISI
                    </th>
                    <th scope="col" className="p-2.5">
                      VELOCITY
                    </th>
                    <th scope="col" className="p-2.5">
                      PAJANG (PUBLIK)
                    </th>
                    <th scope="col" className="p-2.5 bg-[#1B1710] text-[#F59E0B]">
                      FLOOR PRICE (DB PRIVATE)
                    </th>
                    <th scope="col" className="p-2.5 text-right">
                      AKSI
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24282E]">
                  {items.map((item) => {
                    const isSelected = item.id === selectedId;
                    const rowError = rowErrors[item.id];
                    return (
                      <React.Fragment key={item.id}>
                        <tr
                          tabIndex={0}
                          aria-selected={isSelected}
                          aria-label={`Baris ${item.code} ${item.name}`}
                          onClick={() => setSelectedId(item.id)}
                          onKeyDown={(event) => {
                            if (event.target !== event.currentTarget) return;
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              setSelectedId(item.id);
                            }
                          }}
                          className={`lk-focus-dark cursor-pointer outline-offset-[-2px] ${
                            isSelected ? "bg-[#171B21]" : "bg-[#0C0E10] hover:bg-[#121519]"
                          }`}
                        >
                          <td className="p-2.5 text-[#F5F4EE] font-medium">
                            {item.code} {item.name.slice(0, 20)}
                          </td>
                          <td className="p-2.5 text-[#8B929A]">{item.conditionScore}%</td>
                          <td className="p-2.5">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleVelocity(item.id);
                              }}
                              className="border border-[#24282E] min-h-[44px] px-2 py-1 text-[10px] uppercase text-[#F5F4EE] hover:border-[#CCFF00] lk-focus-dark"
                              aria-label={`Ubah velocity ${item.name}, saat ini ${item.velocityTag}`}
                            >
                              {item.velocityTag.replace("_MOVING", "")}
                            </button>
                          </td>
                          <td className="p-2.5">
                            <input
                              type="number"
                              min={MIN_PRICE_IDR}
                              step={5000}
                              value={
                                drafts[draftKey(item.id, "displayPriceIdr")] ??
                                String(item.displayPriceIdr)
                              }
                              onChange={(event) => {
                                const key = draftKey(item.id, "displayPriceIdr");
                                const value = event.target.value;
                                setDrafts((prev) => ({ ...prev, [key]: value }));
                              }}
                              onBlur={(event) =>
                                commitPrice(item.id, "displayPriceIdr", event.target.value)
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  commitPrice(item.id, "displayPriceIdr", event.currentTarget.value);
                                }
                              }}
                              aria-label={`Harga pajang ${item.name}`}
                              aria-invalid={rowError ? true : undefined}
                              className="w-24 bg-[#121519] border border-[#24282E] min-h-[44px] px-2 py-1 text-[#F5F4EE] lk-focus-dark"
                            />
                          </td>
                          <td className="p-2.5 bg-[#1B1710]/70">
                            <input
                              type="number"
                              min={MIN_PRICE_IDR}
                              step={5000}
                              value={
                                drafts[draftKey(item.id, "floorPriceIdr")] ??
                                String(item.floorPriceIdr)
                              }
                              onChange={(event) => {
                                const key = draftKey(item.id, "floorPriceIdr");
                                const value = event.target.value;
                                setDrafts((prev) => ({ ...prev, [key]: value }));
                              }}
                              onBlur={(event) =>
                                commitPrice(item.id, "floorPriceIdr", event.target.value)
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  commitPrice(item.id, "floorPriceIdr", event.currentTarget.value);
                                }
                              }}
                              aria-label={`Floor price rahasia ${item.name}`}
                              aria-invalid={rowError ? true : undefined}
                              className="w-24 bg-[#0C0E10] border border-[#F59E0B]/60 min-h-[44px] px-2 py-1 text-[#F59E0B] lk-focus-dark"
                            />
                          </td>
                          <td className="p-2.5 text-right">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                removeItem(item.id);
                              }}
                              className="text-[#8B929A] hover:text-[#E5484D] min-h-[44px] px-2 text-[10px] uppercase lk-focus-dark"
                              aria-label={`Hapus deteksi ${item.name}`}
                            >
                              [HAPUS]
                            </button>
                          </td>
                        </tr>
                        {rowError && (
                          <tr className="bg-[#1B1710]">
                            <td colSpan={6} className="px-2.5 py-2 font-mono text-[10px] text-[#F59E0B]" role="alert">
                              [VALIDASI] {rowError}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {items.length === 0 && (
              <p className="mt-3 font-mono text-[11px] text-[#8B929A]">
                SEMUA DETEKSI DIHAPUS. MUAT ULANG HALAMAN UNTUK KEMBALI KE DATA SEED.
              </p>
            )}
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
                  min={100000}
                  step={100000}
                  value={revenueDraft ?? String(revenueTargetIdr)}
                  onChange={(event) => setRevenueDraft(event.target.value)}
                  onBlur={(event) => commitRevenueTarget(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      commitRevenueTarget(event.currentTarget.value);
                    }
                  }}
                  aria-invalid={targetError ? true : undefined}
                  className="bg-[#0C0E10] border border-[#24282E] min-h-[44px] px-3 py-2 text-sm text-[#F5F4EE] lk-tabular lk-focus-dark"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[11px] uppercase text-[#8B929A]">
                TENGGAT (JAM)
                <input
                  type="number"
                  min={1}
                  max={MAX_DEADLINE_HOURS}
                  value={deadlineDraft ?? String(deadlineHours)}
                  onChange={(event) => setDeadlineDraft(event.target.value)}
                  onBlur={(event) => commitDeadline(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      commitDeadline(event.currentTarget.value);
                    }
                  }}
                  aria-invalid={deadlineError ? true : undefined}
                  className="bg-[#0C0E10] border border-[#24282E] min-h-[44px] px-3 py-2 text-sm text-[#F5F4EE] lk-tabular lk-focus-dark"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-[11px] uppercase text-[#8B929A]">
                PRIORITAS PENGAMBILAN
                <select
                  value={pickupPreference}
                  onChange={(event) => setPickupPreference(event.target.value)}
                  className="bg-[#0C0E10] border border-[#24282E] min-h-[44px] px-3 py-2 text-sm text-[#F5F4EE] lk-focus-dark"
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
                  onChange={(event) => setCodLocation(event.target.value)}
                  className="bg-[#0C0E10] border border-[#24282E] min-h-[44px] px-3 py-2 text-sm text-[#F5F4EE] lk-focus-dark"
                />
              </label>
            </div>

            {(targetError || deadlineError) && (
              <div className="mb-4 space-y-1 font-mono text-[10px] text-[#F59E0B]" role="alert">
                {targetError && <p>[VALIDASI] {targetError}</p>}
                {deadlineError && <p>[VALIDASI] {deadlineError}</p>}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="font-mono text-xs text-[#8B929A]">
                TOTAL PAJANG:{" "}
                <span className="text-[#F5F4EE]">{formatIdr(totalDisplay)}</span>
              </div>
              <button
                type="button"
                onClick={handlePublish}
                disabled={publishDisabled}
                className="bg-[#CCFF00] disabled:opacity-50 disabled:cursor-not-allowed text-[#0C0E10] font-mono text-xs font-bold uppercase tracking-[0.1em] px-6 min-h-[44px] py-3 hover:brightness-95 lk-focus-dark"
              >
                {publishState === "loading" ? "MENERBITKAN..." : "Terbitkan Etalase ->"}
              </button>
            </div>

            {publishState === "loading" && (
              <p className="mt-4 border border-[#24282E] bg-[#0C0E10] p-3 font-mono text-xs text-[#8B929A]" role="status">
                MENUNGGU KONFIRMASI ETALASE DARI BACKEND. JANGAN TUTUP HALAMAN.
              </p>
            )}

            {publishState === "done" && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 border border-[#CCFF00] bg-[#0C0E10] p-3 font-mono text-xs text-[#CCFF00] space-y-1"
              >
                <div>
                  {publishedSlug
                    ? `ETALASE TERBIT: /s/${publishedSlug} | DASHBOARD HITL: /seller/dashboard/${publishedSlug}`
                    : "MODE DEMO LOKAL: PAYLOAD HANYA DITAMPILKAN DI LAYAR, BELUM ADA BACKEND YANG MENERIMA."}
                </div>
                <div className="text-[#8B929A]">
                  FLOOR PRICE TETAP DI DB PRIVATE DAN TIDAK DIKIRIM KE PAYLOAD PUBLIK.
                </div>
              </div>
            )}

            {publishState === "error" && publishError && (
              <p role="alert" className="mt-4 border border-[#E5484D] bg-[#121519] p-3 font-mono text-xs text-[#E5484D]">
                [PUBLISH DITOLAK] {publishError}
              </p>
            )}
          </div>
        </section>
      </main>

      {/* Flush Bottom Status Rail */}
      <footer className="border-t border-[#24282E] px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8B929A]">
        <span>
          ZERO-TRUST ISOLATION: KOLOM FLOOR PRICE TIDAK PERNAH MASUK PROMPT LLM ATAU API PUBLIK
        </span>
        <span>PIPELINE: GEMINI 2.5 FLASH + REMBG</span>
      </footer>
    </div>
  );
}
