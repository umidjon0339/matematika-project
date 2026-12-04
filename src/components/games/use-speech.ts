"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";
import { plain } from "./rich";

const subscribe = (cb: () => void) => {
  window.speechSynthesis?.addEventListener("voiceschanged", cb);
  return () => window.speechSynthesis?.removeEventListener("voiceschanged", cb);
};

/** Reads text aloud — only when the device has a voice for the language. */
export function useSpeech(locale: Locale) {
  const available = useSyncExternalStore(
    subscribe,
    () => !!window.speechSynthesis?.getVoices().some((v) => v.lang.toLowerCase().startsWith(locale)),
    () => false,
  );
  const say = (text: string) => {
    const u = new SpeechSynthesisUtterance(plain(text));
    u.lang = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" }[locale];
    u.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };
  return available ? say : undefined;
}
