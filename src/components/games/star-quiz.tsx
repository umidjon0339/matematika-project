"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRightIcon, CheckIcon, LightbulbIcon, SpeakerHighIcon, XIcon } from "@phosphor-icons/react";
import type { Question } from "@/games/core";
import { Button } from "@/components/ui/button";
import { Emoji } from "@/components/lesson/emoji";
import { cheer } from "@/components/lesson/celebrate";
import { Panel } from "@/components/lesson/parts";
import { cn } from "@/lib/cn";
import { Rich, plain, sizeOf } from "./rich";
import { useSpeech } from "./use-speech";
import type { GameProps } from "./types";

/** Quiz with a helper star: hint, four answers, and "show me how" afterwards. */
export function StarQuiz({ questions, locale, play, next, progress, finish }: GameProps & { questions: Question[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const [right, setRight] = useState(0);
  const say = useSpeech(locale);
  const q = questions[i];
  const solved = picked !== null;
  const ok = picked === q.answer;

  const choose = (k: number) => {
    if (solved || k >= q.options.length) return;
    setPicked(k);
    progress(i + 1, questions.length);
    if (k === q.answer) {
      setRight((r) => r + 1);
      cheer();
    }
  };

  const forward = () => {
    if (i + 1 >= questions.length) return finish(right, questions.length);
    setI(i + 1);
    setPicked(null);
    setHint(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = Number(e.key) - 1;
      if (k >= 0 && k < 4) choose(k);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <motion.div key={i} initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} className="mx-auto my-auto w-full max-w-4xl">
      <Panel className="relative mt-4 min-h-[22dvh] items-center justify-center gap-3 overflow-visible px-4 pt-8 pb-6 text-center">
        <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full border-2 border-ink bg-[#fff2d3] px-4 py-1 text-sm font-extrabold whitespace-nowrap sm:text-lg">
          {!solved ? q.kicker : ok ? play.good[i % play.good.length] : play.tryIt}
        </span>
        <div className="flex w-full items-center justify-center gap-3 sm:gap-5">
          <motion.span
            key={String(picked)}
            initial={{ scale: 0.7, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 12 }}
            className="shrink-0"
          >
            <Emoji name={!solved ? "glowingStar" : ok ? "starStruck" : "thinkingFace"} className="size-12 sm:size-20" />
          </motion.span>
          <p className={cn("min-w-0 font-black text-balance tabular-nums", sizeOf(q.show))}>
            <Rich text={q.show} />
          </p>
          {say && (
            <Button variant="game-soft" size="game-icon" onClick={() => say(`${q.show}. ${q.ask}`)} aria-label={play.say} className="shrink-0">
              <SpeakerHighIcon weight="bold" />
            </Button>
          )}
        </div>
      </Panel>

      <p className="mt-5 text-center text-xl font-bold text-ink-2 sm:text-3xl">
        <Rich text={q.ask} />
      </p>

      <div className="mt-3 flex min-h-11 justify-center">
        {hint ? (
          <p className="rounded-2xl border-2 border-dashed border-book-orange bg-white px-4 py-2 text-center text-[15px] font-bold">
            <Rich text={q.hint} />
          </p>
        ) : (
          !solved && (
            <button
              type="button"
              onClick={() => setHint(true)}
              className="flex h-11 items-center gap-2 rounded-full border-2 border-dashed border-ink-3 px-5 font-extrabold hover:bg-white"
            >
              <LightbulbIcon weight="bold" size={20} className="text-book-orange" />
              {play.hint}
            </button>
          )
        )}
      </div>

      <div className={cn("mt-4 grid gap-3 sm:gap-4", q.options.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2")}>
        {q.options.map((o, k) => {
          const isRight = solved && k === q.answer;
          const isWrong = picked === k && !ok;
          return (
            <motion.button
              key={k}
              type="button"
              onClick={() => choose(k)}
              disabled={solved}
              animate={isWrong ? { x: [0, -8, 8, -4, 4, 0] } : undefined}
              className={cn(
                "relative grid min-h-[max(6rem,16dvh)] place-items-center rounded-2xl border-2 border-book-line bg-white px-3 py-4 font-black tabular-nums shadow-[0_4px_0_var(--color-book-line)]",
                plain(o).length <= 12 ? "text-3xl sm:text-4xl lg:text-5xl" : "text-xl sm:text-2xl",
                !solved && "hover:-translate-y-0.5 hover:border-book-orange",
                solved && !isRight && !isWrong && "opacity-50",
                isRight && "border-good bg-good-soft text-good-ink shadow-[0_4px_0_var(--color-good-deep)]",
                isWrong && "border-bad bg-bad-soft text-bad-ink shadow-[0_4px_0_var(--color-bad)]",
              )}
            >
              <span aria-hidden="true" className="absolute top-1.5 left-2.5 text-xs font-extrabold text-ink-3">{k + 1}</span>
              {(isRight || isWrong) && (
                <span className={cn("absolute top-2 right-2 grid size-7 place-items-center rounded-full text-white", isRight ? "bg-good-deep" : "bg-bad-ink")}>
                  {isRight ? <CheckIcon weight="bold" /> : <XIcon weight="bold" />}
                </span>
              )}
              <span><Rich text={o} /></span>
            </motion.button>
          );
        })}
      </div>

      {solved && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          className={cn("mt-5 rounded-2xl border-2 p-4", ok ? "border-good bg-good-soft" : "border-bad bg-bad-soft")}
        >
          <p className={cn("text-lg font-black", ok ? "text-good-ink" : "text-bad-ink")}>
            {ok ? play.correct : <Rich text={play.wrong.replace("{a}", q.options[q.answer])} />}
          </p>
          <p className="mt-1 font-bold"><Rich text={q.why} /></p>
          <details className="mt-3 rounded-xl border-2 border-book-line bg-white px-4 py-2.5">
            <summary className="cursor-pointer font-extrabold">{play.how}</summary>
            <ol className="mt-2 list-decimal space-y-2 pl-5 font-bold">
              {q.steps.map((s, k) => (
                <li key={k}><Rich text={s} /></li>
              ))}
            </ol>
          </details>
        </motion.div>
      )}

      {solved && (
        <Button variant="game" size="game" onClick={forward} className="mt-4 w-full">
          {next}
          <ArrowRightIcon weight="bold" />
        </Button>
      )}
    </motion.div>
  );
}
