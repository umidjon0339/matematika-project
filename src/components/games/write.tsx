"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";
import type { Written } from "@/games/core";
import { Button } from "@/components/ui/button";
import { Emoji } from "@/components/lesson/emoji";
import { cheer } from "@/components/lesson/celebrate";
import { Panel } from "@/components/lesson/parts";
import { formatNumber } from "@/components/lesson/places";
import { cn } from "@/lib/cn";
import type { GameProps } from "./types";

/** Open a hidden card, read the number in words, and type it in digits below. */
export function WriteGame({ cards, locale, play, check, progress, finish }: GameProps & { cards: Written[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [solved, setSolved] = useState<number[]>([]);
  const [value, setValue] = useState("");
  /** Wrong tries on the open card. */
  const [misses, setMisses] = useState(0);
  const [clean, setClean] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const card = open === null ? null : cards[open];
  const done = open !== null && solved.includes(open);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    input.current?.closest("form")?.parentElement?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open]);

  const choose = (k: number) => {
    // Finish the open card first, so no card is answered by guessing around.
    if (solved.includes(k) || (open !== null && !done)) return input.current?.focus();
    setOpen(k);
    setValue("");
    setMisses(0);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!card || done || !value) return;
    if (Number(value) !== card.value) {
      setMisses((m) => m + 1);
      return input.current?.select();
    }
    const all = [...solved, open!];
    const score = clean + (misses ? 0 : 1);
    setSolved(all);
    setClean(score);
    progress(all.length, cards.length);
    cheer();
    if (all.length === cards.length) timer.current = setTimeout(() => finish(score, cards.length), 1400);
  };

  return (
    <div className="mx-auto my-auto w-full max-w-4xl">
      <p className="text-center text-lg font-extrabold">{play.games.write.text}</p>
      <div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-3.5">
        {cards.map((c, k) => {
          const right = solved.includes(k);
          const current = open === k;
          return (
            <motion.button
              key={k}
              type="button"
              onClick={() => choose(k)}
              aria-label={right ? formatNumber(c.value, locale) : current ? c.words : `${k + 1}`}
              aria-pressed={current}
              animate={{ scale: current && !right ? 1.04 : 1 }}
              className={cn(
                "grid min-h-[max(3.5rem,9dvh)] place-items-center rounded-2xl border-2 px-1 text-base font-black tabular-nums sm:text-2xl",
                right
                  ? "border-good bg-good-soft text-good-ink shadow-[0_4px_0_var(--color-good-deep)]"
                  : current
                    ? "border-book-orange bg-white text-book-orange shadow-[0_4px_0_var(--color-book-orange-deep)]"
                    : "border-book-orange-deep bg-book-orange shadow-[0_4px_0_var(--color-book-line)]",
              )}
            >
              {right ? (
                formatNumber(c.value, locale)
              ) : current ? (
                <span className="text-sm leading-tight text-balance text-ink sm:text-xl lg:text-2xl">{c.words}</span>
              ) : (
                <Emoji name="glowingStar" className="size-8 sm:size-10" />
              )}
            </motion.button>
          );
        })}
      </div>

      {card && (
        <motion.div key={open} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Panel className="mt-4 items-center gap-3 px-4 py-4 text-center">
            <form onSubmit={submit} className="flex w-full max-w-md gap-2">
              <input
                ref={input}
                value={done ? formatNumber(card.value, locale) : value}
                onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 8))}
                readOnly={done}
                inputMode="numeric"
                autoComplete="off"
                aria-label={play.typeIt}
                placeholder={play.typeIt}
                className={cn(
                  "h-14 min-w-0 flex-1 rounded-2xl border-2 bg-white px-3 text-center text-2xl font-black tabular-nums outline-none placeholder:text-base placeholder:text-ink-3 focus:border-book-orange",
                  done ? "border-good bg-good-soft text-good-ink" : misses ? "border-bad" : "border-book-line",
                )}
              />
              <Button type="submit" variant={done ? "game-success" : "game"} size="game" disabled={!done && !value} aria-label={check}>
                <CheckIcon weight="bold" />
                <span className="hidden sm:inline">{check}</span>
              </Button>
            </form>
            <p role="status" className="min-h-6 font-extrabold">
              {done ? (
                <span className="text-good-ink">{play.correct} {solved.length < cards.length && play.nextCard}</span>
              ) : misses >= 2 ? (
                <span className="text-bad-ink">{play.wrong.replace("{a}", formatNumber(card.value, locale))}</span>
              ) : (
                misses > 0 && <span className="text-bad-ink">{play.writeHint}</span>
              )}
            </p>
          </Panel>
        </motion.div>
      )}
    </div>
  );
}
