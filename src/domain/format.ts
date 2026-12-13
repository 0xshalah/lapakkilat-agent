/**
 * Shared formatting helpers. Safe for client and server.
 * Kept outside negotiation.ts so public components never pull pricing logic.
 */

const idrFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

export function formatIdr(amount: number): string {
  if (!Number.isFinite(amount)) return "Rp 0";
  return `Rp ${idrFormatter.format(Math.round(amount))}`;
}

/** 340000 -> "Rp 340K" (mockup label style). */
export function formatIdrShort(amount: number): string {
  if (!Number.isFinite(amount)) return "Rp 0";
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `Rp ${Number.isInteger(millions) ? millions : millions.toFixed(1)}JT`;
  }
  if (amount >= 1_000) return `Rp ${Math.round(amount / 1_000)}K`;
  return `Rp ${Math.round(amount)}`;
}

export function formatScore(score: number): string {
  return Number.isFinite(score) ? score.toFixed(1) : "0.0";
}

/** "Rp 0812-****-4412" style mask for buyer phone numbers. */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return phone;
  const head = digits.slice(0, 4);
  const tail = digits.slice(-4);
  return `${head}-****-${tail}`;
}

export function minutesToClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
