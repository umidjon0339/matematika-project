import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "./config";
import uz from "./dictionaries/uz";
import ru from "./dictionaries/ru";
import en from "./dictionaries/en";

const dictionaries = { uz, ru, en } as const;

/** Current locale from the `[lang]` root segment. Server-only. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!hasLocale(value)) notFound();
  return value;
}

export async function getDictionary() {
  return dictionaries[await getLocale()];
}

export function dictionaryFor(locale: Locale) {
  return dictionaries[locale];
}
