"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { digitsOf, formatNumber } from "../places";
import { Caption, GhostHand, useGuide } from "../guide";

const lower = (n: number, p: number) => Math.floor(n / p) * p;
const nearest = (n: number, p: number) => (n - lower(n, p) >= p / 2 ? lower(n, p) + p : lower(n, p));

/**
 * Textbook task 5: the rounding table, filled cell by cell. For the active cell
 * the learner sees a number line between the two neighbours, with the number's
 * position on it and the deciding digit highlighted.
 */
export function RoundStep({
  numbers,
  steps,
  locale,
  labels,
  api,
}: {
  numbers: number[];
  /** Rounding units per column, e.g. [10, 100, 1000]. */
  steps: number[];
  locale: Locale;
  labels: { number: string; nearest: string; columns: string[]; fail: string; up: string; down: string };
  api: StepApi;
}) {
  const total = numbers.length * steps.length;
  const [filled, setFilled] = useState(0);
  const [wrong, setWrong] = useState<{ v: number; key: number } | null>(null);
  const [last, setLast] = useState<string | null>(null);
  // Thinking task: the hand only appears as a hint after a pause.
  const guide = useGuide({ enabled: filled < total, first: 9000, idle: 9000 });

  const done = filled >= total;
  const row = Math.min(Math.floor(filled / steps.length), numbers.length - 1);
  const col = filled % steps.length;
  const n = numbers[row];
  const unit = steps[col];
  const lo = lower(n, unit);
  const hi = lo + unit;
  const answer = nearest(n, unit);
  const decidingExp = Math.log10(unit) - 1;
  const decidingDigit = Math.floor(n / 10 ** decidingExp) % 10;

  const choose = (v: number) => {
    guide.poke();
    if (v === answer) {
      const up = decidingDigit >= 5;
      setLast(
        `${formatNumber(n, locale)} → ${formatNumber(v, locale)} · ${decidingDigit} ${up ? "≥" : "<"} 5, ${up ? labels.up : labels.down}`,
      );
      setWrong(null);
      setFilled(filled + 1);
      if (filled + 1 === total) api.done();
    } else {
      setWrong((w) => ({ v, key: (w?.key ?? 0) + 1 }));
      api.fail(labels.fail);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* Table, styled like the textbook's */}
      <div className="overflow-hidden rounded-3xl border-2 border-[#e8c9a0] bg-white shadow-[0_4px_0_#efd9b8]">
        <table className="w-full table-fixed border-collapse text-center tabular-nums">
          <thead className="bg-[#fde6c8] text-ink">
            <tr>
              <th rowSpan={2} className="w-[24%] border-r-2 border-[#e8c9a0] px-1 py-2 text-[15px] font-black sm:text-lg">
                {labels.number}
              </th>
              <th colSpan={steps.length} className="border-b-2 border-[#e8c9a0] py-1.5 text-[15px] font-black sm:text-lg">
                {labels.nearest}
              </th>
            </tr>
            <tr>
              {labels.columns.map((c, i) => (
                <th
                  key={c}
                  className={cn(
                    "px-0.5 py-1.5 text-[11px] leading-tight font-extrabold transition-colors sm:text-[15px]",
                    i > 0 && "border-l-2 border-[#e8c9a0]",
                    !done && i === col && "bg-book-orange text-white",
                  )}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-book text-[15px] font-bold sm:text-lg">
            {numbers.map((num, r) => (
              <tr key={num} className="border-t-2 border-[#f3e3cc]">
                <td
                  className={cn(
                    "border-r-2 border-[#e8c9a0] py-2.5 font-black transition-colors sm:py-3",
                    !done && r === row && "bg-book-sky text-book-sky-ink",
                  )}
                >
                  {formatNumber(num, locale)}
                </td>
                {steps.map((u, c) => {
                  const idx = r * steps.length + c;
                  return (
                    <td key={u} className={cn("py-2.5 sm:py-3", c > 0 && "border-l-2 border-[#f3e3cc]")}>
                      <AnimatePresence mode="wait" initial={false}>
                        {idx < filled ? (
                          <motion.span
                            key="v"
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 500, damping: 22 }}
                            className="inline-block text-good-ink"
                          >
                            {formatNumber(nearest(num, u), locale)}
                          </motion.span>
                        ) : idx === filled ? (
                          <motion.span
                            key="a"
                            layoutId="round-cursor"
                            className="relative mx-auto grid h-8 w-[85%] place-items-center rounded-lg border-2 border-book-orange bg-[#fff1e3] font-black text-book-orange sm:h-9"
                          >
                            ?
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Explanation of the last answer */}
      <Caption id={filled} className="mt-5">
        {last}
      </Caption>

      {/* Question for the active cell */}
      <AnimatePresence mode="wait">
        {!done && (
          <motion.div
            key={filled}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="mt-4"
          >
            <p className="flex flex-wrap items-center justify-center gap-2 text-center text-lg font-extrabold sm:text-xl">
              <span className="rounded-full bg-book-sky px-4 py-1 font-black text-book-sky-ink tabular-nums">
                {digitsOf(n).map((d) => (
                  <span
                    key={d.exp}
                    className={cn(
                      d.exp % 3 === 2 && d.exp !== String(n).length - 1 && "ml-[0.25em]",
                      d.exp === decidingExp && "rounded-md bg-book-orange px-1 text-white",
                    )}
                  >
                    {d.digit}
                  </span>
                ))}
              </span>
              <ArrowRightIcon size={18} weight="bold" className="text-ink-3" />
              <span className="text-book-orange">{labels.columns[col].toLocaleLowerCase(locale)}</span>
            </p>

            {/* Number line: lo ——●—— hi, the answers sit at its ends */}
            <div className="mx-auto mt-5 grid max-w-xl grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-4">
              {[lo, hi].map((v, side) => {
                const btn = (
                  <motion.div
                    key={`${filled}-${v}`}
                    animate={wrong?.v === v ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                    transition={{ duration: 0.4 }}
                    className={cn("relative", side === 1 && "col-start-3")}
                  >
                    <Button
                      variant="game-soft"
                      size="game"
                      onClick={() => choose(v)}
                      className={cn("min-w-24 px-3 text-lg tabular-nums sm:min-w-32 sm:text-xl", wrong?.v === v && "border-bad text-bad-ink")}
                    >
                      {formatNumber(v, locale)}
                    </Button>
                    {v === answer && <GhostHand show={guide.show} />}
                  </motion.div>
                );
                return side === 0 ? (
                  <div key="lo" className="contents">
                    {btn}
                    <div className="relative col-start-2 h-12">
                      <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-book-line" />
                      <span className="absolute top-1/2 left-0 h-4 w-1 -translate-y-1/2 rounded-full bg-ink-3/60" />
                      <span className="absolute top-1/2 right-0 h-4 w-1 -translate-y-1/2 rounded-full bg-ink-3/60" />
                      <motion.span
                        initial={{ left: "0%", opacity: 0 }}
                        animate={{ left: `${((n - lo) / unit) * 100}%`, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.15 }}
                        className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-book-orange shadow"
                      />
                    </div>
                  </div>
                ) : (
                  btn
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
