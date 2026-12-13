"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { HeroContentData } from "./hero.types";

interface LapakKilatNavbarProps {
  data: HeroContentData["navbar"];
}

export function LapakKilatNavbar({ data }: LapakKilatNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#24282E] bg-[#0C0E10]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[68px] w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Mark + Wordmark + Sharp AGENT Badge */}
        <Link
          href="/"
          aria-label="LapakKilat Agent - Beranda"
          className="lk-focus-ring group inline-flex items-center gap-2.5 select-none"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-150 group-hover:-translate-y-[1px] motion-reduce:transition-none"
          >
            <path fill="#F5F4EE" d="M 0 0 H 21 V 70 H 35 L 18 100 H 0 Z" />
            <path fill="#F5F4EE" d="M 37 0 H 73 L 100 27 V 100 H 21 L 52.5 68.5 L 60.5 79 H 80 L 57.5 48 L 77.5 21 H 58 L 37 48.5 Z" />
            <path fill="#CCFF00" d="M 49.5 48 H 57 L 46.5 62 H 39 Z" />
          </svg>
          <span className="font-display text-[19px] font-bold tracking-[-0.03em] text-[#F5F4EE]">
            LapakKilat
          </span>
          <span className="border border-[#CCFF00] px-1.5 py-[2px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
            AGENT
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav aria-label="Navigasi Utama" className="hidden items-center gap-8 lg:flex">
          {data.links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="lk-focus-ring font-mono text-[12px] tracking-[0.1em] text-[#A3AAB2] transition-colors hover:text-[#F5F4EE]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Action Pair (Strictly Sharp Corners) */}
        <div className="hidden items-center gap-3 sm:flex">
          <Link
            href={data.secondaryCta.href}
            className="lk-focus-ring inline-flex min-h-[42px] items-center justify-center border border-[#363C44] bg-transparent px-4 font-display text-[13px] font-medium text-[#F5F4EE] transition-colors hover:border-[#F5F4EE]"
          >
            {data.secondaryCta.label}
          </Link>
          <Link
            href={data.primaryCta.href}
            className="lk-focus-ring inline-flex min-h-[42px] items-center justify-center gap-2 bg-[#CCFF00] px-4 font-display text-[13px] font-bold text-[#0C0E10] transition-colors hover:bg-[#D9FF3D]"
          >
            <span>{data.primaryCta.label}</span>
            <span aria-hidden="true">-&gt;</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="lk-mobile-nav"
          className="lk-focus-ring inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#24282E] font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F4EE] sm:hidden"
        >
          {menuOpen ? "TUTUP" : "MENU"}
        </button>
      </div>

      {/* Mobile Dropdown Rail */}
      {menuOpen && (
        <div
          id="lk-mobile-nav"
          className="border-t border-[#24282E] bg-[#121519] px-4 py-4 sm:hidden"
        >
          <nav className="flex flex-col gap-3">
            {data.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="lk-focus-ring border-b border-[#24282E] pb-2 font-mono text-[12px] tracking-[0.1em] text-[#F5F4EE]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-1 gap-2">
              <Link
                href={data.primaryCta.href}
                className="lk-focus-ring inline-flex min-h-[44px] items-center justify-center bg-[#CCFF00] px-4 font-display text-[13px] font-bold text-[#0C0E10]"
              >
                {data.primaryCta.label} -&gt;
              </Link>
              <Link
                href={data.secondaryCta.href}
                className="lk-focus-ring inline-flex min-h-[44px] items-center justify-center border border-[#363C44] px-4 font-display text-[13px] font-medium text-[#F5F4EE]"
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
