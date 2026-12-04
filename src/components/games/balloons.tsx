"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Ball } from "@/games/core";
import { cheer } from "@/components/lesson/celebrate";
import { cn } from "@/lib/cn";
import { Rich, plain } from "./rich";
import type { GameProps } from "./types";

const skins = ["bg-pv0-tint border-pv0", "bg-pv1-tint border-pv1", "bg-pv2-tint border-pv2", "bg-pv3-tint border-pv3", "bg-pv4-tint border-pv4"];

/** Pop the balloons from the smallest value to the largest. */
export function BalloonGame({ waves, play, progress, finish }: GameProps & { waves: Ball[][] }) {
  const [w, setW] = useState(0);
  const [popped, setPopped] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ k: number; n: number; smaller: number } | null>(null);
  const [clean, setClean] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const balls = waves[w];
  const total = waves.reduce((n, x) => n + x.length, 0);
  const before = waves.slice(0, w).reduce((n, x) => n + x.length, 0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const pop = (k: number) => {
    if (popped.includes(k)) return;
    const left = balls.map((_, j) => j).filter((j) => !popped.includes(j));
    const smaller = left.reduce((a, j) => (balls[j].value < balls[a].value ? j : a), k);
    if (smaller !== k) return setWrong((x) => ({ k, n: (x?.n ?? 0) + 1, smaller }));
    const now = [...popped, k];
    // A point for every balloon popped without a mistake just before it.
    const score = clean + (wrong ? 0 : 1);
    setClean(score);
    setWrong(null);
    setPopped(now);
    progress(before + now.length, total);
    if (now.length < balls.length) return;
    cheer();
    timer.current = setTimeout(() => {
      if (w + 1 >= waves.length) return finish(score, total);
      setW(w + 1);
      setPopped([]);
    }, 2400);
  };

  return (
    <div className="flex w-full flex-1 flex-col overflow-hidden rounded-3xl border-2 border-book-sky bg-linear-to-b from-[#d5effd] to-[#fff9ea] p-4 sm:p-6">
      <p className="text-center text-sm font-extrabold text-book-sky-ink uppercase">{play.wave.replace("{n}", `${w + 1}/${waves.length}`)}</p>
      <h2 className="mt-1 text-center text-xl font-black sm:text-2xl">{play.pop}</h2>

      <div className="flex min-h-80 flex-1 flex-wrap items-center justify-center gap-x-4 gap-y-8 py-8 sm:gap-x-6">
        <AnimatePresence mode="popLayout">
          {balls.map((b, k) =>
            popped.includes(k) ? (
              <span key={`${w}-${k}`} className="h-36 w-28 sm:h-52 sm:w-44" />
            ) : (
              <motion.div
                key={`${w}-${k}`}
                initial={{ opacity: 0, y: 160 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.6, transition: { duration: 0.18 } }}
                transition={{ type: "spring", stiffness: 90, damping: 14, delay: k * 0.07 }}
              >
                <motion.button
                  key={wrong?.k === k ? wrong.n : 0}
                  type="button"
                  onClick={() => pop(k)}
                  aria-label={plain(b.label)}
                  animate={wrong?.k === k ? { x: [0, -10, 10, -6, 6, 0] } : { y: [0, -12, 0] }}
                  transition={wrong?.k === k ? { duration: 0.4 } : { duration: 2.4 + k * 0.3, repeat: Infinity, ease: "easeInOut" }}
                  className={cn(
                    "relative grid h-32 w-28 place-items-center rounded-[50%] border-[3px] px-2 text-center font-black shadow-[inset_-8px_-12px_0_rgb(0_0_0/0.07)] sm:h-52 sm:w-44",
                    "after:absolute after:top-full after:left-1/2 after:h-8 after:w-px after:bg-ink-3",
                    skins[k % skins.length],
                    wrong?.k === k && "border-bad bg-bad-soft",
                    plain(b.label).length <= 5 ? "text-2xl sm:text-4xl" : plain(b.label).length <= 9 ? "text-xl sm:text-3xl" : "text-base sm:text-xl",
                  )}
                >
                  <span className="absolute top-4 left-5 h-6 w-3 rotate-30 rounded-full bg-white/70" />
                  <span className="relative tabular-nums"><Rich text={b.label} /></span>
                </motion.button>
              </motion.div>
            ),
          )}
        </AnimatePresence>
      </div>

      <div role="status" className="min-h-14 text-center font-extrabold">
        {wrong && (
          <p className="text-bad-ink">
            {play.popFail} <span className="whitespace-nowrap"><Rich text={balls[wrong.smaller].label} /> &lt; <Rich text={balls[wrong.k].label} /></span>
          </p>
        )}
        <p className="flex flex-wrap items-center justify-center gap-2">
          {popped.map((k, j) => (
            <span key={k} className="flex items-center gap-2">
              {j > 0 && "<"}
              <span className="rounded-full bg-white px-3 py-1 ring-2 ring-book-line tabular-nums"><Rich text={balls[k].label} /></span>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
