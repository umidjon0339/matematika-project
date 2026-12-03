import type { Locale, Localized } from "@/i18n/config";

/**
 * Place-value columns, indexed by power of ten (0 = ones … 5 = hundred thousands).
 * Colours follow the "AHA! Matematika" textbook. Class names are written out in
 * full so Tailwind can find them.
 */
export type Place = {
  exp: number;
  value: number;
  name: Localized;
  /** Column abbreviation used in the textbook tables (Oʻ M, M, Y, Oʻ, B). */
  short: Localized;
  /** Russian genitive plural, for "в разряде …". */
  ruGen: string;
  c: { base: string; soft: string; tint: string; ink: string; ring: string; border: string };
};

export const places: Place[] = [
  {
    exp: 0, value: 1, ruGen: "единиц",
    name: { uz: "Birlar", ru: "Единицы", en: "Ones" },
    short: { uz: "B", ru: "Е", en: "O" },
    c: { base: "bg-pv0", soft: "bg-pv0-soft", tint: "bg-pv0-tint", ink: "text-pv0-ink", ring: "ring-pv0", border: "border-pv0" },
  },
  {
    exp: 1, value: 10, ruGen: "десятков",
    name: { uz: "Oʻnlar", ru: "Десятки", en: "Tens" },
    short: { uz: "Oʻ", ru: "Д", en: "T" },
    c: { base: "bg-pv1", soft: "bg-pv1-soft", tint: "bg-pv1-tint", ink: "text-pv1-ink", ring: "ring-pv1", border: "border-pv1" },
  },
  {
    exp: 2, value: 100, ruGen: "сотен",
    name: { uz: "Yuzlar", ru: "Сотни", en: "Hundreds" },
    short: { uz: "Y", ru: "С", en: "H" },
    c: { base: "bg-pv2", soft: "bg-pv2-soft", tint: "bg-pv2-tint", ink: "text-pv2-ink", ring: "ring-pv2", border: "border-pv2" },
  },
  {
    exp: 3, value: 1000, ruGen: "тысяч",
    name: { uz: "Minglar", ru: "Тысячи", en: "Thousands" },
    short: { uz: "M", ru: "Т", en: "Th" },
    c: { base: "bg-pv3", soft: "bg-pv3-soft", tint: "bg-pv3-tint", ink: "text-pv3-ink", ring: "ring-pv3", border: "border-pv3" },
  },
  {
    exp: 4, value: 10000, ruGen: "десятков тысяч",
    name: { uz: "Oʻn minglar", ru: "Десятки тысяч", en: "Ten thousands" },
    short: { uz: "Oʻ M", ru: "ДТ", en: "TTh" },
    c: { base: "bg-pv4", soft: "bg-pv4-soft", tint: "bg-pv4-tint", ink: "text-pv4-ink", ring: "ring-pv4", border: "border-pv4" },
  },
  {
    exp: 5, value: 100000, ruGen: "сотен тысяч",
    name: { uz: "Yuz minglar", ru: "Сотни тысяч", en: "Hundred thousands" },
    short: { uz: "Y M", ru: "СТ", en: "HTh" },
    c: { base: "bg-pv5", soft: "bg-pv5-soft", tint: "bg-pv5-tint", ink: "text-pv5-ink", ring: "ring-pv5", border: "border-pv5" },
  },
];

/**
 * Numbers as printed in the textbook: 4-digit numbers stay together (3000),
 * larger ones get a non-breaking space per thousand (53 462). English uses commas.
 */
export function formatNumber(n: number, locale: Locale) {
  if (locale === "en") return n.toLocaleString("en-US");
  const s = String(n);
  return s.length <= 4 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** The same format, as options for NumberFlow (animated numbers). */
export const flowFormat = (locale: Locale) => ({
  locales: locale === "en" ? "en-US" : "ru-RU",
  format: { useGrouping: "min2" as const },
});

/** Digits of `n` from the highest place down, with the power of ten of each. */
export function digitsOf(n: number, length = String(n).length) {
  const s = String(n).padStart(length, "0");
  return s.split("").map((ch, i) => ({ digit: Number(ch), exp: s.length - 1 - i }));
}

/**
 * Lesson typography: the textbook font (Nunito) draws the Uzbek letters ʻ ʼ
 * (U+02BB/U+02BC) with wide spacing, so lessons show ‘ ’ instead — exactly as
 * the printed textbook does. Site data keeps the official characters.
 */
export const book = (s: string) => s.replace(/\u02BB/g, "\u2018").replace(/\u02BC/g, "\u2019");

/** `book()` applied to every string inside an object/array. */
export function bookDeep<T>(value: T): T {
  if (typeof value === "string") return book(value) as T;
  if (Array.isArray(value)) return value.map(bookDeep) as T;
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, bookDeep(v)])) as T;
  return value;
}
