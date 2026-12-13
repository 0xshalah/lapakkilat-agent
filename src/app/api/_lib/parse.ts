/** Small parsers shared by public route handlers. */

export function asString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Accepts numbers and numeric strings so form-ish clients still work. */
export function asFiniteNumber(value: unknown): number | undefined {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

export function asInteger(value: unknown): number | undefined {
  const parsed = asFiniteNumber(value);
  return parsed === undefined ? undefined : Math.trunc(parsed);
}

export function pickEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  const candidate = asString(value)?.toUpperCase();
  if (!candidate) return undefined;
  return allowed.find((option) => option === candidate);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
