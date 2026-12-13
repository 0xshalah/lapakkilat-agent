"use client";

import Link from "next/link";
import type { LandingContentData } from "./landing.types";

interface LapakKilatNavbarProps {
  brandName: string;
  brandBadge: string;
  navbar: LandingContentData["navbar"];
}

export function LapakKilatMarkSvg({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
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

export function LapakKilatNavbar({ brandName, brandBadge, navbar }: LapakKilatNavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#24282E] bg-[#0C0E10]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8">
        <Link
          href="/"
          aria-label={`${brandName} ${brandBadge} - Beranda`}
          className="lk-focus-ring inline-flex items-center gap-2.5 select-none"
        >
          <LapakKilatMarkSvg size={28} />
          <span className="inline-flex items-center gap-2 leading-none">
            <span className="font-display text-[18px] font-bold tracking-[-0.03em] text-[#F5F4EE]">
              {brandName}
            </span>
            <span className="border border-[#CCFF00] px-1.5 py-[3px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00] rounded-[1px]">
              {brandBadge}
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 lg:flex">
          {navbar.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="lk-focus-ring font-mono text-[12px] tracking-[0.1em] text-[#A3AAB2] transition-colors hover:text-[#CCFF00]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href={navbar.secondaryCta.href}
            className="lk-focus-ring hidden min-h-[40px] items-center border border-[#363C44] bg-[#121519] px-3.5 font-sans text-[13px] font-semibold text-[#F5F4EE] transition-colors hover:border-[#F5F4EE] sm:inline-flex rounded-[2px]"
          >
            {navbar.secondaryCta.label}
          </Link>
          <Link
            href={navbar.primaryCta.href}
            className="lk-focus-ring inline-flex min-h-[40px] items-center bg-[#CCFF00] px-4 font-sans text-[13px] font-bold text-[#0C0E10] transition-colors hover:bg-[#D9FF3D] rounded-[2px]"
          >
            {navbar.primaryCta.label}
          </Link>
        </div>
      </div>
    </header>
  );
}
