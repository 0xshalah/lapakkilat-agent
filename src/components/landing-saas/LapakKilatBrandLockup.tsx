import Link from "next/link";

interface LapakKilatBrandLockupProps {
  size?: number;
  className?: string;
}

/**
 * EXACT ORIGINAL LAPAKKILAT AGENT BRAND MARK (LOCKED 1:1 FROM BRAND KIT)
 * Geometry: 45-deg chamfered price-tag square + negative-space LK lightning cut + #CCFF00 fulcrum notch.
 * Do NOT alter or simplify these path coordinates.
 */
export function LapakKilatBrandLockup({
  size = 28,
  className = "",
}: LapakKilatBrandLockupProps) {
  return (
    <Link
      href="/"
      aria-label="LapakKilat Agent - Beranda"
      className={`lk-focus group inline-flex min-h-[44px] select-none items-center gap-2.5 ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-150 group-hover:-translate-y-[1px]"
      >
        <path fill="#F5F4EE" d="M 0 0 H 21 V 70 H 35 L 18 100 H 0 Z" />
        <path
          fill="#F5F4EE"
          d="M 37 0 H 73 L 100 27 V 100 H 21 L 52.5 68.5 L 60.5 79 H 80 L 57.5 48 L 77.5 21 H 58 L 37 48.5 Z"
        />
        <path fill="#CCFF00" d="M 49.5 48 H 57 L 46.5 62 H 39 Z" />
      </svg>

      <span className="hidden items-center gap-2 leading-none min-[360px]:inline-flex">
        <span className="text-[18px] font-bold tracking-[-0.03em] text-[#F5F4EE]">
          LapakKilat
        </span>
        <span className="rounded-[2px] border border-[#CCFF00] px-1.5 py-[3px] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#CCFF00]">
          AGENT
        </span>
      </span>
    </Link>
  );
}
