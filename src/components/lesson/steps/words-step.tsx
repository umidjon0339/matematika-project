"use client";

import { useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { formatNumber } from "../places";
import { Panel } from "../parts";
import { GhostHand, useGuide } from "../guide";

const chip =
  "inline-flex h-11 items-center rounded-xl border-2 border-book-line bg-white px-4 font-book text-lg font-extrabold text-ink shadow-[0_3px_0_var(--color-book-line)] sm:h-12";

/**
 * Textbook task 2 (words): "Raqamlar bilan: 53 462 / Soʻzlar bilan: …".
 * Tap the words in order. `order` is a fixed shuffle so server and client match.
 */
export function WordsStep({
  target,
  locale,
  words,
  order,
  labels,
  api,
}: {
  target: number;
  locale: Locale;
  words: string[];
  order: number[];
  labels: { digits: string; words: string; fail: string };
  api: StepApi;
}) {
  const [answer, setAnswer] = useState<number[]>([]);
  const [shake, setShake] = useState(0);
  const [solved, setSolved] = useState(false);
  const guide = useGuide({ enabled: !solved });
  // Index of the word that should come next (the first wrong/missing position).
  const firstWrong = answer.findIndex((w, k) => words[w] !== words[k]);
  const nextWord = firstWrong === -1 && answer.length < words.length ? answer.length : -1;
  // The tile in the word bank to point at.
  const hintTile = nextWord >= 0 ? order.find((j) => !answer.includes(j) && words[j] === words[nextWord]) : undefined;

  const add = (i: number) => {
    if (solved) return;
    guide.poke();
    const next = [...answer, i];
    setAnswer(next);
    if (next.length === words.length) {
      if (next.every((w, k) => words[w] === words[k])) {
        setSolved(true);
        api.done();
      } else {
        setShake((s) => s + 1);
        api.fail(labels.fail);
      }
    }
  };

  const remove = (i: number) => {
    if (solved) return;
    guide.poke();
    setAnswer(answer.filter((x) => x !== i));
  };

  return (
    <LayoutGroup>
      <Panel className="mx-auto max-w-3xl gap-4 sm:gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="w-full text-[15px] font-extrabold text-ink-2 sm:w-40 sm:text-base">{labels.digits}</span>
          <span className="rounded-full bg-book-sky px-5 py-1.5 font-book text-2xl font-black text-book-sky-ink tabular-nums sm:text-3xl">
            {formatNumber(target, locale)}
          </span>
        </div>

        <div className="flex flex-wrap items-start gap-3">
          <span className="w-full pt-2 text-[15px] font-extrabold text-ink-2 sm:w-40 sm:text-base">{labels.words}</span>
          <motion.div
            key={shake}
            animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
            transition={{ duration: 0.45 }}
            className={cn(
              "flex min-h-16 flex-1 flex-wrap items-center gap-2 rounded-3xl border-[3px] border-dashed p-2.5 transition-colors",
              solved ? "border-good bg-good-soft" : "border-book-pink bg-book-pink/35",
            )}
          >
            {answer.map((i) => (
              <motion.button
                key={i}
                type="button"
                layoutId={`word-${i}`}
                onClick={() => remove(i)}
                transition={{ type: "spring", stiffness: 520, damping: 34 }}
                className={cn(chip, solved && "border-good/40 text-good-ink shadow-none")}
              >
                {words[i]}
              </motion.button>
            ))}
          </motion.div>
        </div>
      </Panel>

      {/* Word bank */}
      <div className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2.5">
        {order.map((i) =>
          answer.includes(i) ? (
            <span key={i} aria-hidden="true" className={cn(chip, "border-transparent bg-[#efe6cf] text-transparent shadow-none select-none")}>
              {words[i]}
            </span>
          ) : (
            <motion.button
              key={i}
              type="button"
              layoutId={`word-${i}`}
              onClick={() => add(i)}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: "spring", stiffness: 520, damping: 34 }}
              className={cn(chip, "relative")}
            >
              {words[i]}
              {i === hintTile && <GhostHand show={guide.show} />}
            </motion.button>
          ),
        )}
      </div>
    </LayoutGroup>
  );
}
