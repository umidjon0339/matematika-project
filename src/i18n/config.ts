export const locales = ["uz", "ru", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "uz";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const localeNames: Record<Locale, { short: string; native: string }> = {
  uz: { short: "UZ", native: "Oʻzbekcha" },
  ru: { short: "RU", native: "Русский" },
  en: { short: "EN", native: "English" },
};

/** A string translated into every supported locale. */
export type Localized = Record<Locale, string>;
