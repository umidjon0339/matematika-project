"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRightIcon, CheckIcon, XIcon } from "@phosphor-icons/react";
import type { Claim } from "@/games/core";
import { Button } from "@/components/ui/button";
import { cheer } from "@/components/lesson/celebrate";
import { Panel } from "@/components/lesson/parts";
import { cn } from "@/lib/cn";
import { Rich, sizeOf } from "./rich";
import type { GameProps } from "./types";

/** True or false: check someone else's answer. */
export function DetectiveGame({ claims, play, next, progress, finish }: GameProps & { claims: Claim[] }) {
  const [i, setI] = useState(0);
  const [said, setSaid] = useState<boolean | null>(null);
  const [right, setRight] = useState(0);
  const { question: q, claim, truth } = claims[i];
  const solved = said !== null;
  const ok = said === truth;

  const answer = (v: boolean) => {
    setSaid(v);
    progress(i + 1, claims.length);
    if (v === truth) {
      setRight((r) => r + 1);
      cheer();
    }
  };

  const forward = () => {
    if (i + 1 >= claims.length) return finish(right, claims.length);
    setI(i + 1);
    setSaid(null);
  };

  return (
    <motion.div key={i} initial={{ opacity: 0, x: 32 }} animate={{ opacity: 1, x: 0 }} className="mx-auto my-auto w-full max-w-4xl">
      <Panel className="min-h-[38dvh] items-center justify-center gap-4 px-4 py-6 text-center">
        <p className="text-sm font-extrabold tracking-wide text-book-orange uppercase sm:text-lg">{q.kicker}</p>
        <p className={cn("font-black text-balance tabular-nums", sizeOf(q.show))}><Rich text={q.show} /></p>
        {claim === undefined ? (
          <p className="rounded-2xl bg-book-sky px-5 py-3 text-2xl font-black text-balance text-book-sky-ink sm:text-4xl">
            <Rich text={q.ask} />
          </p>
        ) : (
          <>
            <p className="text-lg font-bold text-ink-2"><Rich text={q.ask} /></p>
            <p className="rounded-2xl bg-book-sky px-5 py-3 text-3xl font-black text-book-sky-ink tabular-nums sm:text-4xl">
              {play.claim} <Rich text={claim} />
            </p>
          </>
        )}
      </Panel>

      <p className="mt-5 text-center text-xl font-extrabold sm:text-2xl">{claim === undefined ? play.isTrue : play.isRight}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            disabled={solved}
            onClick={() => answer(v)}
            className={cn(
              "flex min-h-[max(5rem,15dvh)] items-center justify-center gap-2 rounded-3xl text-2xl font-black text-white transition sm:text-4xl",
              v ? "bg-good shadow-[0_4px_0_var(--color-good-deep)]" : "bg-bad shadow-[0_4px_0_var(--color-bad-ink)]",
              !solved && "hover:brightness-105 active:translate-y-0.5",
              solved && said !== v && "opacity-35",
            )}
          >
            {v ? <CheckIcon weight="bold" /> : <XIcon weight="bold" />}
            {v ? play.yes : play.no}
          </button>
        ))}
      </div>

      {solved && (
        <>
          <div role="status" className={cn("mt-5 rounded-2xl border-2 p-4", ok ? "border-good bg-good-soft" : "border-bad bg-bad-soft")}>
            <p className={cn("text-lg font-black", ok ? "text-good-ink" : "text-bad-ink")}>{ok ? play.correct : play.tryIt}</p>
            <p className="mt-1 font-bold"><Rich text={q.why} /></p>
          </div>
          <Button variant="game" size="game" onClick={forward} className="mt-4 w-full">
            {next}
            <ArrowRightIcon weight="bold" />
          </Button>
        </>
      )}
    </motion.div>
  );
}
