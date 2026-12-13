"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import type { SellerPrivateItem } from "@/domain/types";
import { SceneIngestionStudio } from "./SceneIngestionStudio";

export interface PublishBridgeProps {
  items: SellerPrivateItem[];
  sourceImageSrc?: string;
  /** Where the studio lands after a publish. Defaults to the seeded bazar. */
  dashboardHref?: string;
}

/**
 * Client bridge for the server page: a server component cannot pass a function
 * prop into a client tree, so the publish callback is created here instead.
 * No upload endpoint exists yet, so this is a local publish followed by a push
 * to the HMAC-gated dashboard.
 */
export function PublishBridge({
  items,
  sourceImageSrc,
  dashboardHref = "/seller/dashboard/bazar-kemang",
}: PublishBridgeProps) {
  const router = useRouter();

  const handlePublish = useCallback(
    async (_payload: {
      items: SellerPrivateItem[];
      revenueTargetIdr: number;
      deadlineHours: number;
      pickupPreference: string;
      codLocation: string;
    }): Promise<{ slug: string }> => {
      // Local publish only: the payload is validated by the studio and the
      // future POST /api/ingest will replace this push.
      const slug = "bazar-kemang";
      router.push(dashboardHref);
      return { slug };
    },
    [dashboardHref, router],
  );

  return (
    <SceneIngestionStudio
      initialItems={items}
      sourceImageSrc={sourceImageSrc}
      onPublishStorefront={handlePublish}
    />
  );
}
