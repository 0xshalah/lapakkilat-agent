"use client";

import { useState } from "react";
import { formatIdr } from "@/domain/format";
import type { HeroContentData, VelocityTag } from "@/domain/types";

interface SceneDecompositionStageProps {
  data: HeroContentData["sceneDecomposition"];
  /** When false, renders the bundled annotated plate without duplicate overlays. */
  useCleanPhotoWithInteractiveBoxes?: boolean;
}

const VELOCITY_LABEL: Record<VelocityTag, string> = {
  FAST_MOVING: "FAST",
  NORMAL: "NORMAL",
  SLOW_MOVING: "SLOW",
};

export function SceneDecompositionStage({
  data,
  useCleanPhotoWithInteractiveBoxes = true,
}: SceneDecompositionStageProps) {
  const canUseCleanPhoto = useCleanPhotoWithInteractiveBoxes && Boolean(data.cleanImageSrc);

  const [selectedId, setSelectedId] = useState<string>(data.detectedItems[0]?.id ?? "");
  const [imgSrc, setImgSrc] = useState<string>(
    canUseCleanPhoto ? data.cleanImageSrc : data.fallbackAnnotatedSrc,
  );
  const [interactiveReady, setInteractiveReady] = useState<boolean>(canUseCleanPhoto);

  const selectedItem: HeroContentData["sceneDecomposition"]["detectedItems"][number] | undefined =
    data.detectedItems.find((item) => item.id === selectedId) ?? data.detectedItems[0];

  // Broken clean photo must never leave dead boxes floating over the annotated plate.
  const handleImageError = () => {
    if (imgSrc !== data.fallbackAnnotatedSrc) {
      setImgSrc(data.fallbackAnnotatedSrc);
      setInteractiveReady(false);
    }
  };

  return (
    <div className="relative flex min-w-0 flex-col p-4 sm:p-6 lg:p-6">
      <div className="relative aspect-[16/9] w-full overflow-hidden border border-lk-hairline bg-lk-surface">
        <img
          src={imgSrc}
          alt={data.imageAlt}
          width={1600}
          height={900}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onError={handleImageError}
          className="h-full w-full object-cover"
        />

        {interactiveReady && (
          <div className="absolute inset-0">
            {data.detectedItems.map((item) => {
              const isSelected = item.id === selectedId;
              const isSlow = item.velocityTag === "SLOW_MOVING";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  onMouseEnter={() => setSelectedId(item.id)}
                  onFocus={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  aria-label={`Inspeksi ${item.fullName}, ${item.priceTag}, kondisi ${item.conditionScore}%`}
                  style={{
                    left: `${item.bboxPercent.x}%`,
                    top: `${item.bboxPercent.y}%`,
                    width: `${item.bboxPercent.w}%`,
                    height: `${item.bboxPercent.h}%`,
                  }}
                  className={`lk-focus-ring group absolute cursor-pointer transition-colors ${
                    isSelected ? "bg-lk-volt/[0.07]" : "bg-transparent hover:bg-lk-volt/[0.04]"
                  }`}
                >
                  {/* Four sharp corner brackets, no rounded capsule chrome. */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-0 h-3.5 w-3.5 border-l-2 border-t-2 ${
                      isSelected ? "border-lk-volt" : "border-lk-volt/75"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute right-0 top-0 h-3.5 w-3.5 border-r-2 border-t-2 ${
                      isSelected ? "border-lk-volt" : "border-lk-volt/75"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-0 h-3.5 w-3.5 border-b-2 border-l-2 ${
                      isSelected ? "border-lk-volt" : "border-lk-volt/75"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 right-0 h-3.5 w-3.5 border-b-2 border-r-2 ${
                      isSelected ? "border-lk-volt" : "border-lk-volt/75"
                    }`}
                  />

                  {/* Crisp monospace detection tag kept inside the crop so it never clips. */}
                  <span
                    className={`pointer-events-none absolute whitespace-nowrap border px-1.5 py-[2px] font-mono text-[10px] font-semibold tabular-nums tracking-[0.05em] sm:text-[11px] ${
                      item.labelPosition === "bottom-right" ? "bottom-0 right-0" : "left-0 top-0"
                    } ${
                      isSelected
                        ? "border-lk-volt bg-lk-carbon text-lk-chalk"
                        : "border-lk-hairline bg-lk-carbon/90 text-lk-chalk"
                    }`}
                  >
                    <span className="text-lk-volt">{item.code}</span>{" "}
                    {item.label}
                    <span className="hidden sm:inline">
                      {" "}
                      <span aria-hidden="true">|</span>{" "}
                      <span className={isSlow ? "text-lk-amber" : "text-lk-chalk"}>
                        {item.priceTag}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Inspector bar proves zero-trust floor isolation without ever printing the floor. */}
      {selectedItem && (
        <div className="mt-3 border border-lk-hairline bg-lk-surface px-3 py-2.5 font-mono text-[11px]">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2 text-lk-chalk">
              <span className="bg-lk-volt px-1.5 py-[1px] text-[10px] font-bold text-lk-carbon">
                {selectedItem.code}
              </span>
              <span className="font-semibold">{selectedItem.fullName}</span>
              <span className="text-lk-slate">|</span>
              <span className="tabular-nums text-lk-slate-light">
                KONDISI {selectedItem.conditionScore}%
              </span>
              <span className="border border-lk-hairline-strong px-1.5 py-[1px] text-[10px] uppercase tracking-[0.06em] text-lk-slate-light">
                {VELOCITY_LABEL[selectedItem.velocityTag]}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="tabular-nums text-lk-slate-light">
                PAJANG:{" "}
                <strong className="font-semibold text-lk-chalk">
                  {formatIdr(selectedItem.displayPriceIdr)}
                </strong>
              </span>
              <span className="border border-lk-hairline-strong px-1.5 py-[1px] text-[10px] text-lk-volt">
                FLOOR_PRICE: ISOLATED
              </span>
            </div>
          </div>
          <p className="mt-1 text-[10.5px] leading-relaxed text-lk-slate">
            {selectedItem.conditionNotes}
          </p>
        </div>
      )}
    </div>
  );
}

export default SceneDecompositionStage;
