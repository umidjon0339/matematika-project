"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { digitsOf, formatNumber, places } from "../places";
import { Emoji } from "../emoji";
import { Panel } from "../parts";
import { GhostHand, useGuide } from "../guide";

/** A sequence number with the changing place in bold colour, as in the textbook. */
function Term({ n, exp, locale }: { n: number; exp: number; locale: Locale }) {
  const digits = digitsOf(n);
  return (
    <span className="tabular-nums">
      {digits.map((d) => (
        <span
          key={d.exp}
          className={cn(
            d.exp === exp ? cn("font-black", places[exp].c.ink) : "font-bold",
            locale !== "en" && d.exp % 3 === 2 && d.exp !== digits.length - 1 && "ml-[0.25em]",
          )}
        >
          {d.digit}
          {locale === "en" && d.exp % 3 === 0 && d.exp !== 0 ? "," : ""}
        </span>
      ))}
    </span>
  );
}

/** Textbook task 4: find the next term of the sequence (choose from options). */
export function SequenceStep({
  terms,
  answer,
  options,
  exp,
  locale,
  labels,
  api,
}: {
  terms: number[];
  answer: number;
  options: number[];
  /** The place that changes (3 = thousands). */
  exp: number;
  locale: Locale;
  labels: { rule: string; ruleTitle: string; fail: string };
  api: StepApi;
}) {
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState<{ n: number; key: number } | null>(null);
  const guide = useGuide({ enabled: !solved, first: 8000, idle: 8000 });

  const choose = (n: number) => {
    if (solved) return;
    guide.poke();
    if (n === answer) {
      setSolved(true);
      setWrong(null);
      api.done();
    } else {
      setWrong((w) => ({ n, key: (w?.key ?? 0) + 1 }));
      api.fail(labels.fail);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Panel className="py-5 sm:py-7">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {terms.map((n, i) => (
            <motion.span
              key={n}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, type: "spring", stiffness: 380, damping: 26 }}
              className="rounded-full bg-book-sky px-4 py-2 font-book text-lg text-book-sky-ink sm:text-xl"
            >
              <Term n={n} exp={exp} locale={locale} />
            </motion.span>
          ))}

          {/* The missing term */}
          <span className="relative h-11 w-28 [perspective:600px] sm:w-32">
            <AnimatePresence initial={false} mode="wait">
              {solved ? (
                <motion.span
                  key="answer"
                  initial={{ rotateX: -90, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 18 }}
                  className="absolute inset-0 grid place-items-center rounded-full bg-good font-book text-lg text-white sm:text-xl"
                >
                  <Term n={answer} exp={-1} locale={locale} />
                </motion.span>
              ) : (
                <motion.span
                  key="q"
                  exit={{ rotateX: 90, opacity: 0, transition: { duration: 0.15 } }}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="absolute inset-0 grid place-items-center rounded-full border-[3px] border-dashed border-book-orange bg-white font-book text-xl font-black text-book-orange"
                >
                  ?
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </div>

        <AnimatePresence>
          {solved && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.35 }}
              className="overflow-hidden"
            >
              <span className="mt-6 flex items-start gap-3 rounded-2xl bg-book-sky/40 p-3 text-[15px] font-semibold text-ink sm:text-base">
                <Emoji name="lightBulb" className="size-7 shrink-0" />
                <span>
                  <b className="font-black">{labels.ruleTitle}</b> {labels.rule}
                </span>
              </span>
            </motion.p>
          )}
        </AnimatePresence>
      </Panel>

      {/* Options */}
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
        {options.map((n) => (
          <motion.div
            key={n}
            animate={wrong?.n === n ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.4 }}
            className="relative"
          >
            {n === answer && <GhostHand show={guide.show} />}
            <Button
              variant={solved && n === answer ? "game-success" : "game-soft"}
              size="game"
              onClick={() => choose(n)}
              disabled={solved && n !== answer}
              className={cn(
                "w-full px-2 text-lg tabular-nums sm:text-xl",
                wrong?.n === n && "border-bad text-bad-ink",
                solved && n !== answer && "opacity-40",
              )}
            >
              {formatNumber(n, locale)}
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
