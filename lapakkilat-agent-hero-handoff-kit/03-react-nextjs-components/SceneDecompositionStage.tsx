"use client";

import React, { useState } from "react";
import type { DetectedSceneItem, HeroContentData } from "./hero.types";

interface SceneDecompositionStageProps {
  data: HeroContentData["sceneDecomposition"];
  /** When false, renders the bundled fallback annotated plate without duplicate overlays */
  useCleanPhotoWithInteractiveBoxes?: boolean;
}

export function SceneDecompositionStage({
  data,
  useCleanPhotoWithInteractiveBoxes = true,
}: SceneDecompositionStageProps) {
  const [selectedId, setSelectedId] = useState<string>(data.detectedItems[0]?.id ?? "");
  const [imgSrc, setImgSrc] = useState<string>(
    useCleanPhotoWithInteractiveBoxes ? data.cleanImageSrc : data.fallbackAnnotatedSrc
  );
  const [interactiveReady, setInteractiveReady] = useState<boolean>(
    useCleanPhotoWithInteractiveBoxes
  );

  const selectedItem: DetectedSceneItem | undefined =
    data.detectedItems.find((item) => item.id === selectedId) ?? data.detectedItems[0];

  const handleImageError = () => {
    if (imgSrc !== data.fallbackAnnotatedSrc) {
      setImgSrc(data.fallbackAnnotatedSrc);
      setInteractiveReady(false);
    }
  };

  return (
    <div className="relative flex flex-col justify-between p-4 sm:p-6 lg:p-7">
      {/* Overhead Editorial Table Photo + Calibrated Corner-Bracket Overlays */}
      <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#24282E] bg-[#121519]">
        <img
          src={imgSrc}
          alt={data.imageAlt}
          width={1600}
          height={900}
          loading="eager"
          decoding="async"
          onError={handleImageError}
          className="h-full w-full object-cover"
        />

        {/* Interactive Bounding Boxes (rendered on top of clean 16:9 studio photo) */}
        {interactiveReady && (
          <div className="absolute inset-0">
            {data.detectedItems.map((item) => {
              const isSelected = item.id === selectedId;
              const isSlow = item.velocityTag === "SLOW";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  onMouseEnter={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  aria-label={`Inspeksi ${item.fullName}, ${item.priceTag}`}
                  style={{
                    left: `${item.bboxPercent.x}%`,
                    top: `${item.bboxPercent.y}%`,
                    width: `${item.bboxPercent.w}%`,
                    height: `${item.bboxPercent.h}%`,
                  }}
                  className={`lk-focus-ring group absolute cursor-pointer transition-colors ${
                    isSelected ? "bg-[#CCFF00]/[0.07]" : "bg-transparent hover:bg-[#CCFF00]/[0.04]"
                  }`}
                >
                  {/* 4 Sharp Corner Brackets */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-0 h-3.5 w-3.5 border-t-2 border-l-2 ${
                      isSelected ? "border-[#CCFF00]" : "border-[#CCFF00]/75"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 right-0 h-3.5 w-3.5 border-t-2 border-r-2 ${
                      isSelected ? "border-[#CCFF00]" : "border-[#CCFF00]/75"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-0 h-3.5 w-3.5 border-b-2 border-l-2 ${
                      isSelected ? "border-[#CCFF00]" : "border-[#CCFF00]/75"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 right-0 h-3.5 w-3.5 border-b-2 border-r-2 ${
                      isSelected ? "border-[#CCFF00]" : "border-[#CCFF00]/75"
                    }`}
                  />

                  {/* Crisp Monospace Detection Tag */}
                  <span
                    className={`pointer-events-none absolute whitespace-nowrap border px-1.5 py-[2px] font-mono text-[10px] font-semibold tracking-[0.05em] sm:text-[11px] ${
                      item.labelPosition === "bottom-right"
                        ? "right-0 bottom-1.5"
                        : "left-0 -top-6"
                    } ${
                      isSelected
                        ? "border-[#CCFF00] bg-[#0C0E10] text-[#F5F4EE]"
                        : "border-[#24282E] bg-[#0C0E10]/90 text-[#F5F4EE]"
                    }`}
                  >
                    <span className="text-[#CCFF00]">{item.code}</span>{" "}
                    {item.label} |{" "}
                    <span className={isSlow ? "text-[#F59E0B]" : "text-[#F5F4EE]"}>
                      {item.priceTag}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Inspector Bar Below Photo (Proves Zero-Trust Floor Isolation) */}
      {selectedItem && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#24282E] bg-[#121519] px-3 py-2 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-[#F5F4EE]">
            <span className="bg-[#CCFF00] px-1.5 py-[1px] font-bold text-[#0C0E10]">
              {selectedItem.code}
            </span>
            <span className="font-semibold">{selectedItem.fullName}</span>
            <span className="text-[#767E87]">|</span>
            <span className="text-[#A3AAB2]">
              KONDISI {selectedItem.conditionScore}%
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[#A3AAB2]">
              PAJANG: <strong className="text-[#F5F4EE]">Rp {selectedItem.displayPriceIdr.toLocaleString("id-ID")}</strong>
            </span>
            <span className="border border-[#363C44] px-1.5 py-[1px] text-[10px] text-[#CCFF00]">
              FLOOR_PRICE: ISOLATED
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
