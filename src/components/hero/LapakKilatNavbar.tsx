"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { HeroContentData } from "@/domain/types";

interface LapakKilatNavbarProps {
  data: HeroContentData["navbar"];
  brandName?: string;
  brandBadge?: string;
}

function LapakKilatMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 transition-transform duration-150 group-hover:-translate-y-[1px] motion-reduce:transition-none"
    >
      <path fill="#F5F4EE" d="M 0 0 H 21 V 70 H 35 L 18 100 H 0 Z" />
      <path
        fill="#F5F4EE"
        d="M 37 0 H 73 L 100 27 V 100 H 21 L 52.5 68.5 L 60.5 79 H 80 L 57.5 48 L 77.5 21 H 58 L 37 48.5 Z"
      />
      <path fill="#CCFF00" d="M 49.5 48 H 57 L 46.5 62 H 39 Z" />
    </svg>
  );
}

export function LapakKilatNavbar({
  data,
  brandName = "LapakKilat",
  brandBadge = "AGENT",
}: LapakKilatNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Escape closes the drawer so keyboard users are never trapped in it.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // A stale open drawer must not reappear when the viewport grows back to desktop.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (query.matches) setMenuOpen(false);
    };
    query.addEventListener("change", closeOnDesktop);
    return () => query.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-lk-hairline bg-lk-carbon/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[68px] w-full max-w-[1600px] items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={`${brandName} ${brandBadge} - Beranda`}
          className="lk-focus-ring group inline-flex min-w-0 select-none items-center gap-2 sm:gap-2.5"
        >
          <LapakKilatMark size={28} />
          <span className="hidden font-display min-w-0 truncate text-[18px] font-bold tracking-[-0.03em] text-lk-chalk min-[360px]:inline-block sm:text-[19px]">
            {brandName}
          </span>
          <span className="hidden shrink-0 border border-lk-volt px-1.5 py-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-lk-volt min-[400px]:inline-block">
            {brandBadge}
          </span>
        </Link>

        {/* Desktop navigation: only from lg, where the drawer toggle disappears. */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-5 lg:flex xl:gap-8">
          {data.links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="lk-focus-ring inline-flex min-h-[44px] items-center font-mono text-[12px] tracking-[0.1em] whitespace-nowrap text-lk-slate-light transition-colors hover:text-lk-volt"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href={data.secondaryCta.href}
            className="lk-focus-ring hidden min-h-[44px] items-center justify-center border border-lk-hairline-strong bg-transparent px-4 font-display text-[13px] font-medium text-lk-chalk transition-colors hover:border-lk-chalk xl:inline-flex"
          >
            {data.secondaryCta.label}
          </Link>
          <Link
            href={data.primaryCta.href}
            className="lk-focus-ring hidden min-h-[44px] items-center justify-center gap-2 bg-lk-volt px-4 font-display text-[13px] font-bold text-lk-carbon transition-colors hover:bg-lk-volt-hover sm:inline-flex"
          >
            <span>{data.primaryCta.label}</span>
            <span aria-hidden="true">-&gt;</span>
          </Link>

          {/* Drawer toggle for everything under 1024px, so 640-1023px keeps navigation. */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="lk-mobile-nav"
            className="lk-focus-ring inline-flex min-h-[44px] min-w-[68px] cursor-pointer items-center justify-center border border-lk-hairline bg-transparent px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-lk-chalk transition-colors hover:border-lk-volt hover:text-lk-volt lg:hidden"
          >
            {menuOpen ? "TUTUP" : "MENU"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="lk-mobile-nav"
          className="max-h-[calc(100vh-68px)] overflow-y-auto border-t border-lk-hairline bg-lk-surface px-4 pb-5 pt-4 sm:px-6 lg:hidden"
        >
          <nav aria-label="Navigasi utama mobile" className="flex flex-col">
            {data.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="lk-focus-ring border-b border-lk-hairline py-3 font-mono text-[12px] tracking-[0.1em] text-lk-chalk transition-colors hover:text-lk-volt"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                href={data.primaryCta.href}
                onClick={() => setMenuOpen(false)}
                className="lk-focus-ring inline-flex min-h-[44px] items-center justify-center gap-2 bg-lk-volt px-4 font-display text-[13px] font-bold text-lk-carbon hover:bg-lk-volt-hover"
              >
                <span>{data.primaryCta.label}</span>
                <span aria-hidden="true">-&gt;</span>
              </Link>
              <Link
                href={data.secondaryCta.href}
                onClick={() => setMenuOpen(false)}
                className="lk-focus-ring inline-flex min-h-[44px] items-center justify-center border border-lk-hairline-strong px-4 font-display text-[13px] font-medium text-lk-chalk hover:border-lk-chalk"
              >
                {data.secondaryCta.label}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default LapakKilatNavbar;
