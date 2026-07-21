/**
 * Number-formatting utilities.
 *
 * When lang === 'ar', all numbers are rendered as Eastern Arabic numerals
 * (٠١٢٣٤٥٦٧٨٩) via the ar-SA-u-nu-arab ICU locale extension.
 * When lang === 'en', standard Western numerals are used.
 *
 * Use these helpers for every visible number: stats, points, counters,
 * prices, percentages, dates parts, and rank labels.
 */

const AR = 'ar-SA-u-nu-arab';
const EN = 'en-US';

/** General-purpose formatter – mirrors Intl.NumberFormat options. */
export function fmt(
  value: number | string | null | undefined,
  lang: string,
  opts?: Intl.NumberFormatOptions,
): string {
  if (value === undefined || value === null) return lang === 'ar' ? '٠' : '0';
  const num = Number(value);
  if (isNaN(num)) return String(value ?? '');
  return num.toLocaleString(lang === 'ar' ? AR : EN, opts);
}

/** Whole integer with thousands separator. */
export function fmtInt(value: number | null | undefined, lang: string): string {
  return fmt(value ?? 0, lang, { maximumFractionDigits: 0 });
}

/** Percentage to one decimal place – returns just the numeric string, not the % sign. */
export function fmtPct(value: number | null | undefined, lang: string): string {
  return fmt(value ?? 0, lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
