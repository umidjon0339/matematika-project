"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { CheckIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { book, digitsOf, flowFormat, formatNumber, places } from "../places";
import { Coin, ColoredNumber, Panel } from "../parts";
import { GhostHand, Nudge, useGuide } from "../guide";

/** Textbook task 2 (table): add coins to each column until the table shows `target`. */
export function BuildStep({
  target,
  locale,
  built,
  api,
}: {
  target: number;
  locale: Locale;
  /** e.g. "Siz yasagan son:" */
  built: string;
  api: StepApi;
}) {
  const digits = digitsOf(target);
  const [counts, setCounts] = useState(() => digits.map(() => 0));
  const solved = counts.every((c, i) => c === digits[i].digit);
  const flow = flowFormat(locale);
  const guide = useGuide({ enabled: !solved });
  // The one column to work on next, and whether it needs + or −.
  const active = counts.findIndex((c, i) => c !== digits[i].digit);
  const activeUp = active >= 0 && counts[active] < digits[active].digit;
  const sum = counts.reduce((s, c, i) => s + c * places[digits[i].exp].value, 0);

  const change = (i: number, delta: number) => {
    const v = counts[i] + delta;
    if (v < 0 || v > 9 || solved) return;
    guide.poke();
    const next = counts.map((c, j) => (j === i ? v : c));
    setCounts(next);
    if (next.every((c, j) => c === digits[j].digit)) api.done();
  };

  return (
    <div>
      <ColoredNumber value={target} className="text-5xl sm:text-6xl" />
      <p className="mt-2 flex items-center justify-center gap-2 text-[15px] font-bold text-ink-2 sm:text-base">
        {built}
        <NumberFlow
          value={sum}
          {...flow}
          className={cn("rounded-full px-3 py-0.5 text-lg font-black", solved ? "bg-good text-white" : "bg-white text-ink ring-2 ring-book-line")}
        />
      </p>

      <Panel className="mt-5 p-2 sm:mt-7 sm:p-3">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
          {digits.map(({ exp }, i) => {
            const p = places[exp];
            const n = counts[i];
            const ok = n === digits[i].digit;
            const label = formatNumber(p.value, locale);
            return (
              <div key={exp} className={cn("flex flex-col overflow-hidden rounded-2xl border-2 bg-white", p.c.border)}>
                {/* Header — solid colour, as in the textbook */}
                <div
                  className={cn(
                    "grid h-11 place-items-center px-0.5 text-center text-[11px] leading-[1.1] font-black text-ink sm:h-12 sm:text-[15px]",
                    p.c.base,
                  )}
                >
                  {book(p.name[locale])}
                </div>

                {/* Coins */}
                <div className="flex h-36 flex-wrap content-start justify-center gap-1 p-1.5 sm:h-52 sm:gap-1.5 sm:p-2.5">
                  <AnimatePresence>
                    {Array.from({ length: n }, (_, k) => (
                      <motion.span
                        key={k}
                        initial={{ scale: 0, y: -16 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 560, damping: 22 }}
                      >
                        <Coin exp={exp} size="xs" className="sm:hidden" />
                        <Coin exp={exp} size="sm" label={label} className="hidden sm:grid" />
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Digit + value */}
                <div className={cn("relative py-1.5 text-center sm:py-2", p.c.tint)}>
                  <NumberFlow value={n} className={cn("block text-[1.75rem] leading-none font-black sm:text-4xl", p.c.ink)} />
                  <NumberFlow
                    value={n * p.value}
                    {...flow}
                    className={cn("mt-0.5 block text-[10px] font-bold opacity-80 sm:text-xs", p.c.ink)}
                  />
                  <AnimatePresence>
                    {ok && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-good text-white sm:size-5"
                      >
                        <CheckIcon size={10} weight="bold" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                {/* Controls */}
                <div className="grid gap-1 p-1 sm:grid-cols-2 sm:gap-1.5 sm:p-1.5">
                  <button
                    type="button"
                    onClick={() => change(i, 1)}
                    disabled={n >= 9 || solved}
                    aria-label={`${p.name[locale]} +1`}
                    className={cn(
                      "relative grid h-9 place-items-center rounded-lg text-ink shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)] transition active:translate-y-px active:shadow-none disabled:opacity-30 sm:order-2 sm:h-10",
                      p.c.base,
                    )}
                  >
                    <PlusIcon size={16} weight="bold" />
                    <Nudge show={i === active && activeUp} />
                    {i === active && activeUp && <GhostHand show={guide.show} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => change(i, -1)}
                    disabled={n <= 0 || solved}
                    aria-label={`${p.name[locale]} −1`}
                    className="relative grid h-9 place-items-center rounded-lg bg-[#f4efe2] text-ink-2 shadow-[inset_0_-3px_0_rgb(0_0_0/0.08)] transition active:translate-y-px active:shadow-none disabled:opacity-30 sm:order-1 sm:h-10"
                  >
                    <MinusIcon size={16} weight="bold" />
                    <Nudge show={i === active && !activeUp} />
                    {i === active && !activeUp && <GhostHand show={guide.show} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
