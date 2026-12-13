"use client";

import React from "react";
import Link from "next/link";
import type { DashboardNavSection } from "./dashboard.types";

interface DashboardSidebarProps {
  campaignName: string;
  slug: string;
  authBadge: string;
  activeSection: DashboardNavSection;
  onSelectSection: (section: DashboardNavSection) => void;
  pendingHitlCount: number;
  activeQueueCount: number;
  inventoryCount: number;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const NAV_ITEMS: {
  key: DashboardNavSection;
  label: string;
  badgeType?: "hitl" | "queue" | "inventory";
}[] = [
  { key: "overview", label: "Overview" },
  { key: "hitl", label: "HITL Approvals", badgeType: "hitl" },
  { key: "queue", label: "Auction Queue", badgeType: "queue" },
  { key: "inventory", label: "Inventory & Floor", badgeType: "inventory" },
  { key: "bundles", label: "Dynamic Bundles" },
  { key: "autopitch", label: "Auto-Pitch Share" },
  { key: "security", label: "Security Audit" },
];

export function DashboardSidebar({
  campaignName,
  slug,
  authBadge,
  activeSection,
  onSelectSection,
  pendingHitlCount,
  activeQueueCount,
  inventoryCount,
  mobileOpen = false,
  onCloseMobile,
}: DashboardSidebarProps) {
  const getCount = (badgeType?: "hitl" | "queue" | "inventory") => {
    if (badgeType === "hitl") return pendingHitlCount;
    if (badgeType === "queue") return activeQueueCount;
    if (badgeType === "inventory") return inventoryCount;
    return null;
  };

  return (
    <aside
      aria-label="Navigasi Seller Command Center"
      className={`${
        mobileOpen ? "fixed inset-y-0 left-0 z-50 flex" : "hidden lg:flex"
      } w-60 shrink-0 flex-col justify-between border-r border-[#24282E] bg-[#111419] text-[#F5F4EE] lg:sticky lg:top-0 lg:h-screen lg:self-start lg:overflow-y-auto`}
    >
      <div>
        {/* Brand Header */}
        <div className="flex h-[74px] items-center justify-between border-b border-[#24282E] px-5">
          <Link
            href="/"
            className="lk-saas-focus inline-flex min-h-[44px] items-center gap-2"
          >
            <img
              src="/assets/svg/lapakkilat-lockup-horizontal-dark.svg"
              alt="LapakKilat AGENT"
              width={600}
              height={120}
              className="h-6 w-auto"
            />
          </Link>
          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lk-saas-focus inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#24282E] px-2 py-1 font-mono text-[10px] text-[#8B929A] lg:hidden"
            >
              TUTUP
            </button>
          )}
        </div>

        {/* Campaign Switcher */}
        <div className="p-4">
          <div className="flex items-center justify-between border border-[#24282E] bg-[#121519] px-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2 w-2 shrink-0 bg-[#CCFF00]" aria-hidden="true" />
              <span className="truncate text-sm font-medium text-[#F5F4EE]">{campaignName}</span>
            </div>
            <span className="font-mono text-[10px] text-[#8B929A]" aria-hidden="true">
              v
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.key;
            const count = getCount(item.badgeType);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onSelectSection(item.key);
                  onCloseMobile?.();
                }}
                aria-current={isActive ? "page" : undefined}
                className={`lk-saas-focus relative flex min-h-[44px] w-full items-center justify-between px-3 py-2.5 text-left text-sm transition-colors rounded-[2px] ${
                  isActive
                    ? "bg-[#181C22] font-semibold text-[#F5F4EE]"
                    : "text-[#8B929A] hover:bg-[#14181E] hover:text-[#F5F4EE]"
                }`}
              >
                {isActive && (
                  <span
                    className="absolute inset-y-0 left-0 w-[2px] bg-[#CCFF00]"
                    aria-hidden="true"
                  />
                )}
                <span>{item.label}</span>
                {count !== null && count > 0 && (
                  <span
                    className={`min-w-[22px] px-1.5 py-0.5 text-center font-mono text-[11px] font-semibold lk-tabular ${
                      item.badgeType === "hitl"
                        ? "border border-[#F59E0B]/50 bg-[#1B1710] text-[#F59E0B]"
                        : "border border-[#24282E] bg-[#121519] text-[#8B929A]"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Auth & Storefront Shortcut */}
      <div className="border-t border-[#24282E] p-4 space-y-2.5 text-xs">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#8B929A] lk-tabular">
          <span className="h-2 w-2 shrink-0 bg-[#CCFF00]" aria-hidden="true" />
          <span>{authBadge}</span>
        </div>
        <Link
          href={`/s/${slug}`}
          className="lk-saas-focus flex min-h-[44px] items-center font-mono text-xs text-[#8B929A] hover:text-[#F5F4EE]"
        >
          Buka /s/{slug} -&gt;
        </Link>
      </div>
    </aside>
  );
}
