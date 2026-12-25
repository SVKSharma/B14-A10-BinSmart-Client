/**
 * Presentation-only formatting helpers. Money is stored as integer poisha
 * and weight as integer grams on the server; convert only at the UI edge.
 */

const takaFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const kgFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 3,
});

const dhakaDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dhakaDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

/** 125000 poisha → "৳ 1,250.00". Accepts a finite number only. */
export function formatTakaFromPoisha(poisha: number | null | undefined): string {
  if (typeof poisha !== "number" || !Number.isFinite(poisha)) return "—";
  return `৳ ${takaFormatter.format(poisha / 100)}`;
}

/** 12400 grams → "12.4 kg". Accepts a finite number only. */
export function formatKgFromGrams(grams: number | null | undefined): string {
  if (typeof grams !== "number" || !Number.isFinite(grams)) return "—";
  return `${kgFormatter.format(grams / 1000)} kg`;
}

/** ISO timestamp or date string → "25 Dec 2026" in Asia/Dhaka. */
export function formatDhakaDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dhakaDateFormatter.format(date);
}

/** ISO timestamp → "25 Dec 2026, 02:30 pm" in Asia/Dhaka. */
export function formatDhakaDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dhakaDateTimeFormatter.format(date);
}

/** Integer count with thousands separators. */
export function formatCount(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US").format(value);
}

/** Two-letter initials for avatars: "Nusrat Jahan" → "NJ". */
export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return "BS";
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}
