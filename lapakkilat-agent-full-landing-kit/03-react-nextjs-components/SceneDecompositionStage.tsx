"use client";

import { useState } from "react";
import { formatIdr, type DetectedSceneItem } from "./landing.types";

interface SceneDecompositionStageProps {
  cleanImageSrc: string;
  fallbackAnnotatedImageSrc: string;
  badgeTopLeft: string;
  badgeTopRight: string;
  items: DetectedSceneItem[];
  useCleanPhotoWithInteractiveBoxes?: boolean;
}

export function SceneDecompositionStage({
  cleanImageSrc,
  fallbackAnnotatedImageSrc,
  badgeTopLeft,
  badgeTopRight,
  items,
  useCleanPhotoWithInteractiveBoxes = true,
}: SceneDecompositionStageProps) {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");
  const [cleanFailed, setCleanFailed] = useState<boolean>(false);

  const selectedItem = items.find((i) => i.id === selectedId) ?? items[0];
  const showInteractiveBoxes = useCleanPhotoWithInteractiveBoxes && !cleanFailed;
  const activeSrc = showInteractiveBoxes ? cleanImageSrc : fallbackAnnotatedImageSrc;

  return (
    <div className="border border-[#24282E] bg-[#121519]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24282E] px-3.5 py-2">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.08em] text-[#CCFF00]">
          <span className="inline-block h-2 w-2 bg-[#CCFF00]" aria-hidden="true" />
          {badgeTopLeft}
        </span>
        <span className="font-mono text-[11px] tracking-[0.06em] text-[#A3AAB2]">
          {badgeTopRight}
        </span>
      </div>

      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0C0E10]">
        <img
          src={activeSrc}
          alt="Foto meja bazar dengan deteksi lima barang preloved oleh agen visi LapakKilat"
          onError={() => {
            if (!cleanFailed) setCleanFailed(true);
          }}
          className="h-full w-full object-cover"
        />

        {showInteractiveBoxes &&
          items.map((item) => {
            const isSelected = item.id === selectedItem?.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-pressed={isSelected}
                aria-label={`Inspeksi item ${item.code}: ${item.name}`}
                style={{
                  left: `${item.bboxPercent.x}%`,
                  top: `${item.bboxPercent.y}%`,
                  width: `${item.bboxPercent.w}%`,
                  height: `${item.bboxPercent.h}%`,
                }}
                className={`lk-focus-ring group absolute text-left transition-all ${
                  isSelected
                    ? "border-2 border-[#CCFF00] bg-[#CCFF00]/10 z-20"
                    : "border border-[#CCFF00]/70 bg-transparent hover:border-[#CCFF00] hover:bg-[#CCFF00]/5 z-10"
                }`}
              >
                <span
                  className={`inline-block px-1.5 py-0.5 font-mono text-[10px] font-bold leading-tight ${
                    isSelected
                      ? "bg-[#CCFF00] text-[#0C0E10]"
                      : "bg-[#0C0E10]/90 text-[#CCFF00] border-b border-r border-[#CCFF00]/70"
                  }`}
                >
                  {item.code} | {formatIdr(item.askPriceIdr)}
                </span>
              </button>
            );
          })}
      </div>

      {selectedItem && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#24282E] bg-[#0C0E10] px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#CCFF00]">
                ITEM {selectedItem.code}
              </span>
              <span className="font-sans text-[13px] font-semibold text-[#F5F4EE]">
                {selectedItem.name}
              </span>
              <span className="border border-[#363C44] px-1.5 py-0.5 font-mono text-[10px] text-[#A3AAB2]">
                {selectedItem.velocity}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-[#8B929A]">
              Kondisi: {selectedItem.conditionGrade} | Ask: {formatIdr(selectedItem.askPriceIdr)}
            </p>
          </div>
          <span className="border border-[#363C44] bg-[#121519] px-2 py-1 font-mono text-[10px] font-semibold text-[#A3AAB2]">
            FLOOR_PRICE: ISOLATED
          </span>
        </div>
      )}
    </div>
  );
}
