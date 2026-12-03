"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRightIcon, CheckCircleIcon } from "@phosphor-icons/react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { book, digitsOf, formatNumber, places } from "../places";
import { Panel } from "../parts";
import { GhostHand, Nudge, useGuide } from "../guide";

/** "3 – minglar xonasida va uning qiymati 3000 ga teng." (textbook wording) */
function sentence(locale: Locale, digit: number, exp: number): ReactNode {
  const p = places[exp];
  const value = formatNumber(digit * p.value, locale);
  const name = book(p.name[locale]).toLocaleLowerCase(locale);
  if (locale === "ru") return <>– в разряде <b>{p.ruGen}</b>, его значение <b>{value}</b>.</>;
  if (locale === "en") return <>is in the <b>{name}</b> place, its value is <b>{value}</b>.</>;
  return <>– <b>{name}</b> xonasida va uning qiymati <b>{value}</b> ga teng.</>;
}

/**
 * Textbook task 2 (digit values): tap every digit; each one adds its line to
 * the list exactly as the textbook prints it (ones first).
 */
export function DigitsStep({ target, locale, api }: { target: number; locale: Locale; api: StepApi }) {
  const digits = digitsOf(target);
  const [seen, setSeen] = useState(() => digits.map(() => false));
  const [last, setLast] = useState<number | null>(null);
  const next = seen.findIndex((s) => !s);
  const guide = useGuide({ enabled: next >= 0 });

  const pick = (i: number) => {
    guide.poke();
    setLast(i);
    if (seen[i]) return;
    const next = seen.map((s, j) => s || j === i);
    setSeen(next);
    if (next.every(Boolean)) api.done();
  };

  // Textbook order: ones first, ten thousands last.
  const rows = digits.map((d, i) => ({ ...d, i })).reverse();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex justify-center gap-2 sm:gap-3">
        {digits.map(({ digit, exp }, i) => {
          const p = places[exp];
          return (
            <motion.button
              key={exp}
              type="button"
              onClick={() => pick(i)}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.92 }}
              animate={last === i ? { y: [0, -10, 0] } : { y: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
              aria-pressed={seen[i]}
              aria-label={`${digit} — ${p.name[locale]}`}
              className={cn(
                "relative grid h-20 w-15 place-items-center rounded-2xl font-book text-[2.6rem] font-black ring-[2.5px] ring-inset sm:h-28 sm:w-20 sm:text-6xl",
                "shadow-[0_4px_0_rgb(14_27_44/0.12)]",
                p.c.tint,
                p.c.ring,
                p.c.ink,
              )}
            >
              {digit}
              <Nudge show={i === next} className="rounded-[1.1rem]" />
              {i === next && <GhostHand show={guide.show} />}
              <AnimatePresence>
                {seen[i] && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2.5 -right-2.5 rounded-full bg-white"
                  >
                    <CheckCircleIcon size={24} weight="fill" className="text-good" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      <Panel className="mt-7 sm:mt-9">
        <ul className="space-y-2">
          {rows.map(({ digit, exp, i }) => {
            const p = places[exp];
            return (
              <li key={exp} className="min-h-12">
                <AnimatePresence mode="wait" initial={false}>
                  {seen[i] ? (
                    <motion.div
                      key="line"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ type: "spring", stiffness: 420, damping: 30 }}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors duration-700",
                        last === i ? p.c.soft : "bg-transparent",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-lg font-black ring-2 ring-inset",
                          p.c.tint,
                          p.c.ring,
                          p.c.ink,
                        )}
                      >
                        {digit}
                      </span>
                      <ArrowRightIcon size={16} weight="bold" className={cn("shrink-0", p.c.ink)} />
                      <p className="text-[15px] leading-snug font-semibold text-ink sm:text-[17px] [&_b]:font-black">
                        {digit} {sentence(locale, digit, exp)}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      exit={{ opacity: 0 }}
                      className="flex h-12 items-center gap-3 rounded-xl border-2 border-dashed border-book-line px-2"
                    >
                      <span className={cn("size-3 rounded-full", p.c.base)} />
                      <span className="font-bold text-[#c2b89f]">?</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}
