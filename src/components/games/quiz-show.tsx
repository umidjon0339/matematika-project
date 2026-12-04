"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { Question } from "@/games/core";
import { Emoji } from "@/components/lesson/emoji";
import { cheer } from "@/components/lesson/celebrate";
import { cn } from "@/lib/cn";
import { Rich, sizeOf } from "./rich";
import type { GameProps } from "./types";

/** TV-style quiz on a deep blue stage: points and a streak bonus, no clock. */
export function QuizShow({ questions, play, next, progress, finish }: GameProps & { questions: Question[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ points: 0, streak: 0, right: 0 });
  const q = questions[i];
  const solved = picked !== null;

  const choose = (k: number) => {
    if (solved) return;
    setPicked(k);
    progress(i + 1, questions.length);
    if (k === q.answer) {
      setScore((s) => ({ points: s.points + 100 + s.streak * 20, streak: s.streak + 1, right: s.right + 1 }));
      cheer();
    } else setScore((s) => ({ ...s, streak: 0 }));
  };

  const forward = () => {
    if (i + 1 >= questions.length) return finish(score.right, questions.length, score.points);
    setI(i + 1);
    setPicked(null);
  };

  return (
    <div className="flex w-full flex-1 flex-col overflow-hidden rounded-3xl bg-linear-to-b from-uni to-uni-night p-3 text-white shadow-card-hover sm:p-8">
      <div className="flex items-center justify-between gap-3 text-sm font-extrabold sm:text-lg">
        <span className="rounded-full bg-white/15 px-3 py-1.5 tabular-nums">{play.score}: {score.points}</span>
        <span className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 tabular-nums">
          <Emoji name="sparkles" className="size-4" />
          {play.streak}: {score.streak}
        </span>
      </div>

      <motion.div key={i} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-1 flex-col">
        <div className="mt-4 flex min-h-40 flex-1 flex-col items-center justify-center rounded-3xl border border-white/20 bg-white/10 px-3 py-6 text-center">
          <p className="text-sm font-black tracking-wider text-sun uppercase sm:text-xl">{q.kicker}</p>
          <p className={cn("mt-2 font-black text-balance tabular-nums", sizeOf(q.show))}>
            <Rich text={q.show} />
          </p>
        </div>
        <p className="mt-5 text-center text-xl font-extrabold text-balance sm:text-3xl lg:text-4xl"><Rich text={q.ask} /></p>

        <div className={cn("mt-4 grid gap-3 sm:gap-4", q.options.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2")}>
          {q.options.map((o, k) => (
            <button
              key={k}
              type="button"
              disabled={solved}
              onClick={() => choose(k)}
              className={cn(
                "min-h-[max(5rem,15dvh)] rounded-3xl border-4 border-uni-glow bg-white px-2 py-3 text-2xl font-black text-uni-night tabular-nums transition sm:text-4xl lg:text-5xl",
                !solved && "hover:-translate-y-0.5 hover:bg-[#fff8e0]",
                solved && k === q.answer && "border-good bg-good text-white",
                solved && picked === k && k !== q.answer && "border-bad bg-bad text-white",
                solved && picked !== k && k !== q.answer && "opacity-40",
              )}
            >
              <Rich text={o} />
            </button>
          ))}
        </div>
      </motion.div>

      <p role="status" className="mt-4 min-h-16 text-center font-bold sm:text-xl">
        {solved && (
          <>
            <span className="block text-lg font-black text-sun">{picked === q.answer ? play.correct : play.tryIt}</span>
            <Rich text={q.why} />
          </>
        )}
      </p>
      {solved && (
        <Button variant="game" size="game" onClick={forward} className="mt-3 w-full">
          {next}
          <ArrowRightIcon weight="bold" />
        </Button>
      )}
    </div>
  );
}
