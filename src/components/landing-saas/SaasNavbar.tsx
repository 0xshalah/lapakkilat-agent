import Link from "next/link";
import { LapakKilatBrandLockup } from "./LapakKilatBrandLockup";
import type { SaasLandingContent } from "./landing-saas.types";

interface SaasNavbarProps {
  navbar: SaasLandingContent["navbar"];
}

export function SaasNavbar({ navbar }: SaasNavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#24282E] bg-[#0C0E10]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <LapakKilatBrandLockup size={28} />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {navbar.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="lk-focus inline-flex min-h-[44px] items-center text-sm font-medium text-[#8B929A] transition-colors hover:text-[#F5F4EE]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href={navbar.secondaryCta.href}
            className="lk-focus hidden min-h-[44px] items-center rounded-[2px] border border-[#24282E] bg-[#121519] px-3.5 py-2 text-xs font-semibold text-[#F5F4EE] transition-colors hover:border-[#343A43] sm:inline-flex"
          >
            {navbar.secondaryCta.label}
          </Link>
          <Link
            href={navbar.primaryCta.href}
            className="lk-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] bg-[#CCFF00] px-3.5 py-2 text-xs font-bold text-[#0C0E10] transition-colors hover:bg-[#B8E600]"
          >
            <span>{navbar.primaryCta.label}</span>
            <span aria-hidden="true" className="hidden sm:inline">-&gt;</span>
          </Link>
        </div>
      </div>

      {/* Mobile navigation strip: keeps every anchor reachable below md. */}
      <div className="border-t border-[#24282E] md:hidden">
        <nav
          aria-label="Navigasi seluler"
          className="flex items-center gap-5 overflow-x-auto px-4 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#8B929A]"
        >
          {navbar.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="lk-focus inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap hover:text-[#F5F4EE]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
