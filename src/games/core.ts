import type { Locale } from "@/i18n/config";
import { formatNumber } from "@/components/lesson/places";

/*
 * Shared types and helpers of the topic games.
 *
 * Text may contain two tiny marks, drawn by <Rich/>:
 *   {3/4}  a stacked fraction
 *   [5]    the highlighted (orange) digit
 */

export type Question = {
  /** Small label above the card, e.g. "Make this number". */
  kicker: string;
  /** The big thing on the card. */
  show: string;
  ask: string;
  hint: string;
  options: string[];
  /** Index of the right option. */
  answer: number;
  /** One-line explanation shown after answering. */
  why: string;
  /** "Show me how", step by step. */
  steps: string[];
};

/** One delivery round: carry the crate to the right truck. */
export type Delivery = {
  /** Shown above the crate. */
  context?: string;
  crate: string;
  ask: string;
  bins: string[];
  answer: number;
  why: string;
  /** The trucks are a fixed row (the place-value columns): all stay, in order. */
  fixed?: boolean;
};

/** A hidden card: read the number in words, then type it in digits. */
export type Written = { words: string; value: number };

/** A statement to judge as true or false. */
export type Claim = {
  question: Question;
  /** A proposed answer; left out when the question itself is the statement. */
  claim?: string;
  truth: boolean;
};

export type Pair = [string, string];
export type Ball = { label: string; value: number };

export type Ctx = {
  locale: Locale;
  /** Picks the text of the current language. */
  t: (uz: string, ru: string, en: string) => string;
  /** A number as the textbook prints it. */
  n: (x: number) => string;
  /** A decimal: "0,75" (uz, ru) / "0.75" (en). */
  dec: (x: number) => string;
  /** The division sign of the textbooks: ":" or "÷". */
  div: string;
  level: Level;
  /** A value for the current level: easy, medium, hard. */
  by: <T>(easy: T, medium: T, hard: T) => T;
  /** The same for every balloon of one wave (a shared denominator). */
  wave: number;
};

/** 1 = first steps, 3 = the hardest a game gets. */
export type Level = 1 | 2 | 3;

/** One "learn first" card: a worked example and the rule behind it. */
export type Lesson = { example: string; text: string };

export type Skill = {
  /** Shown before every game: pupils meet the rule before they are asked. */
  learn: (c: Ctx, game?: string) => Lesson[];
  /** Place-value blocks: how many places, and a number to build. */
  blocks?: { columns: number; task: (c: Ctx) => number };
  /** Replaces the pair-matching game with "read it, then write it in digits". */
  written?: (c: Ctx) => Written;
  /** Replaces "is this answer right?" with the topic's own kind of statement. */
  claim?: (c: Ctx) => Claim;
  quiz: (c: Ctx) => Question;
  sort: (c: Ctx) => Delivery;
  pair: (c: Ctx) => Pair;
  ball: (c: Ctx) => Ball;
};

export function context(locale: Locale, level: Level = 1, wave = 0): Ctx {
  return {
    locale,
    level,
    wave,
    by: (easy, medium, hard) => (level === 1 ? easy : level === 2 ? medium : hard),
    t: (uz, ru, en) => (locale === "uz" ? uz : locale === "ru" ? ru : en),
    n: (x) => formatNumber(x, locale).replace(/\s/g, " "),
    dec: (x) => (locale === "en" ? String(x) : String(x).replace(".", ",")),
    div: locale === "en" ? "÷" : ":",
  };
}

/* ---- randomness (only ever called from event handlers, never while rendering) ---- */

export const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
export const pick = <T,>(list: readonly T[]) => list[int(0, list.length - 1)];

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The right answer plus up to `count - 1` different wrong ones, shuffled. */
export function choices(right: string, wrong: readonly string[], count = 4) {
  const others = shuffle([...new Set(wrong)].filter((w) => w !== right)).slice(0, count - 1);
  const options = shuffle([right, ...others]);
  return { options, answer: options.indexOf(right) };
}

/**
 * Calls `make` until it has `count` items that share no key with each other
 * (or gives up). `make` is told the position it is filling.
 */
export function unique<T>(count: number, make: (at: number) => T, keys: (item: T) => (string | number)[]): T[] {
  const seen = new Set<string | number>();
  const out: T[] = [];
  for (let tries = 0; out.length < count && tries < count * 60; tries++) {
    const item = make(out.length);
    const k = keys(item);
    if (k.some((v) => seen.has(v))) continue;
    k.forEach((v) => seen.add(v));
    out.push(item);
  }
  return out;
}

/** A delivery round made from a quiz question: crate = the card, trucks = the options. */
export const deliveryOf = (q: Question): Delivery => ({
  context: q.kicker,
  crate: q.show,
  ask: q.ask,
  bins: q.options,
  answer: q.answer,
  why: q.why,
});

/** A skill that draws on several earlier ones — for review topics. */
export const mix = (...skills: Skill[]): Skill => ({
  learn: (c) => skills.map((s) => s.learn(c)[0]),
  quiz: (c) => pick(skills).quiz(c),
  sort: (c) => pick(skills).sort(c),
  pair: (c) => pick(skills).pair(c),
  // One kind of balloon per wave, so a wave stays comparable.
  ball: (c) => skills[c.wave % skills.length].ball(c),
});
