"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { book, digitsOf, formatNumber, places } from "../places";
import { Panel } from "../parts";
import { GhostHand, useGuide } from "../guide";

/**
 * Textbook task 3: put the numbers in increasing order by tapping the smallest
 * remaining one. After a mistake, the column that decides is highlighted in
 * yellow — exactly how the textbook explains it.
 */
export function OrderStep({
  numbers,
  descending = false,
  locale,
  labels,
  api,
}: {
  numbers: number[];
  /** Largest first (kamayib borish tartibi). */
  descending?: boolean;
  locale: Locale;
  labels: { smallest: string; largest: string; order: string; fail: string };
  api: StepApi;
}) {
  const len = Math.max(...numbers.map((n) => String(n).length));
  const sorted = [...numbers].sort((a, b) => (descending ? b - a : a - b));
  const [picked, setPicked] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ n: number; key: number } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const guide = useGuide({ enabled: picked.length < numbers.length, first: 8000, idle: 8000 });
  const remaining = numbers.filter((n) => !picked.includes(n));
  const exps = digitsOf(numbers[0], len).map((d) => d.exp);

  // First place (from the left) where the remaining numbers differ.
  const decisive = exps.find((e) => new Set(remaining.map((n) => digitsOf(n, len).find((d) => d.exp === e)!.digit)).size > 1);

  const pick = (n: number) => {
    guide.poke();
    if (n === sorted[picked.length]) {
      const next = [...picked, n];
      setPicked(next);
      setWrong(null);
      if (next.length === numbers.length) api.done();
    } else {
      setWrong((w) => ({ n, key: (w?.key ?? 0) + 1 }));
      setShowHint(true);
      api.fail(labels.fail);
    }
  };

  return (
    <LayoutGroup>
      <div className="mx-auto max-w-xl">
        <Panel className="items-center py-4 sm:py-5">
          {/* Header: place chips */}
          <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
            {exps.map((e) => (
              <span
                key={e}
                className={cn(
                  "grid h-8 w-11 place-items-center rounded-lg text-[13px] font-black text-ink sm:h-9 sm:w-14 sm:text-[15px]",
                  places[e].c.base,
                )}
              >
                {book(places[e].short[locale])}
              </span>
            ))}
          </div>

          {/* Rows */}
          <div className="mt-2 flex min-h-[10.5rem] w-full flex-col items-center gap-2 sm:min-h-[12.5rem]">
            {picked.length === numbers.length &&
              sorted.map((n, k) => (
                <motion.div
                  key={`sorted-${n}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 + k * 0.1 }}
                  className="grid grid-cols-5 gap-1 p-0.5 sm:gap-1.5"
                >
                  {digitsOf(n, len).map(({ digit, exp }) => (
                    <span
                      key={exp}
                      className="grid h-11 w-11 place-items-center rounded-lg border-2 border-good/30 bg-good-soft text-2xl font-black text-good-ink sm:h-14 sm:w-14 sm:text-3xl"
                    >
                      {digit}
                    </span>
                  ))}
                </motion.div>
              ))}
            <AnimatePresence mode="popLayout">
              {remaining.map((n) => (
                <motion.button
                  key={n}
                  type="button"
                  layoutId={`num-${n}`}
                  onClick={() => pick(n)}
                  animate={wrong?.n === n ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 30, x: { duration: 0.45 } }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  aria-label={formatNumber(n, locale)}
                  className={cn(
                    "relative grid grid-cols-5 gap-1 rounded-xl p-0.5 ring-2 transition-colors sm:gap-1.5",
                    wrong?.n === n ? "ring-bad" : "ring-transparent hover:ring-book-orange/50",
                  )}
                >
                  {digitsOf(n, len).map(({ digit, exp }) => (
                    <span
                      key={exp}
                      className={cn(
                        "grid h-11 w-11 place-items-center rounded-lg border-2 border-book-line bg-white text-2xl font-black text-ink transition-colors duration-300 sm:h-14 sm:w-14 sm:text-3xl",
                        showHint && exp === decisive && "border-[#f1d44a] bg-[#fff3a1]",
                      )}
                    >
                      {digit}
                    </span>
                  ))}
                  {n === sorted[picked.length] && <GhostHand show={guide.show} />}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </Panel>

        {/* Answer slots: smallest → largest */}
        <div className="mt-6 grid gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${numbers.length}, minmax(0, 1fr))` }}>
          {sorted.map((_, k) => {
            const n = picked[k];
            return (
              <div
                key={k}
                className="grid h-12 place-items-center rounded-full border-[3px] border-dashed border-book-line sm:h-14"
              >
                {n !== undefined && (
                  <motion.span
                    layoutId={`num-${n}`}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="grid size-full place-items-center rounded-full bg-book-sky font-book text-lg font-black text-book-sky-ink tabular-nums sm:text-xl"
                  >
                    {formatNumber(n, locale)}
                  </motion.span>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex items-center gap-2 px-1 text-[13px] font-bold text-ink-2 sm:text-sm">
          <span>{descending ? labels.largest : labels.smallest}</span>
          <span className="relative h-0.5 flex-1 rounded-full bg-ink-3/50">
            <span className="absolute -top-[5px] -right-0.5 size-3 rotate-45 border-t-2 border-r-2 border-ink-3/60" />
            <span className="absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-semibold text-ink-3">
              {labels.order}
            </span>
          </span>
          <span>{descending ? labels.smallest : labels.largest}</span>
        </div>
      </div>
    </LayoutGroup>
  );
}
