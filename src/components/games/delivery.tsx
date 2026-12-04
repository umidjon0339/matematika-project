"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownIcon, CheckIcon } from "@phosphor-icons/react";
import type { Delivery } from "@/games/core";
import { cheer } from "@/components/lesson/celebrate";
import { cn } from "@/lib/cn";
import { Rich, plain } from "./rich";
import type { GameProps } from "./types";

const trucks = [
  { head: "bg-pv4-ink", ring: "border-pv4-ink", ink: "text-pv4-ink" },
  { head: "bg-uni", ring: "border-uni", ink: "text-uni" },
  { head: "bg-pv2-ink", ring: "border-pv2-ink", ink: "text-pv2-ink" },
  { head: "bg-school", ring: "border-school", ink: "text-school" },
];

/** Drag (or tap) the crate to the right truck. */
export function DeliveryGame({ rounds, play, progress, finish }: GameProps & { rounds: Delivery[] }) {
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [delivered, setDelivered] = useState<{ x: number; y: number } | null>(null);
  const bins = useRef<(HTMLButtonElement | null)[]>([]);
  const crate = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const r = rounds[i];
  // Many trucks (the place-value columns): two rows on a phone, one on a wide screen.
  const many = r.bins.length > 3;

  useEffect(() => () => clearTimeout(timer.current), []);

  const drop = (k: number) => {
    if (delivered || missed.includes(k)) return;
    if (k !== r.answer) return setMissed((m) => [...m, k]);
    const from = crate.current!.getBoundingClientRect();
    const to = bins.current[k]!.getBoundingClientRect();
    setDelivered({ x: to.x + to.width / 2 - (from.x + from.width / 2), y: to.y + to.height / 2 - (from.y + from.height / 2) });
    const score = right + (missed.length ? 0 : 1);
    setRight(score);
    progress(i + 1, rounds.length);
    cheer();
    timer.current = setTimeout(() => {
      if (i + 1 >= rounds.length) return finish(score, rounds.length);
      setI(i + 1);
      setMissed([]);
      setDelivered(null);
    }, 2200);
  };

  return (
    <div className="relative flex min-h-[30rem] w-full flex-1 flex-col overflow-hidden rounded-3xl border-2 border-book-sky bg-linear-to-b from-[#ddf3fc] to-[#f0fbff]">
      <span aria-hidden="true" className="absolute top-20 left-[8%] h-8 w-28 rounded-full bg-white/80 before:absolute before:-top-4 before:left-6 before:size-14 before:rounded-full before:bg-white/80" />
      <span aria-hidden="true" className="absolute top-36 right-[9%] h-6 w-20 rounded-full bg-white/80 before:absolute before:-top-3 before:left-4 before:size-10 before:rounded-full before:bg-white/80" />

      <div className="relative px-4 pt-4 text-center">
        <p className="text-base font-extrabold text-book-sky-ink sm:text-2xl"><Rich text={r.ask} /></p>
        {r.context && <p className="mt-3 text-2xl font-black text-balance tabular-nums sm:text-5xl lg:text-6xl"><Rich text={r.context} /></p>}
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center py-6">
        <motion.div
          key={i}
          initial={{ opacity: 0, y: -80 }}
          animate={delivered ? { ...delivered, scale: 0.4, opacity: 0 } : { opacity: 1, x: 0, y: 0, scale: 1 }}
          transition={delivered ? { duration: 0.55, ease: "easeIn" } : { type: "spring", stiffness: 160, damping: 16 }}
        >
          <motion.div
            ref={crate}
            drag={!delivered}
            dragSnapToOrigin
            whileDrag={{ scale: 1.08, rotate: -4 }}
            onDragEnd={(e) => {
              const p = e as PointerEvent;
              const k = bins.current.findIndex((b) => {
                const box = b?.getBoundingClientRect();
                return box && p.clientX >= box.left && p.clientX <= box.right && p.clientY >= box.top && p.clientY <= box.bottom;
              });
              if (k >= 0 && k < r.bins.length) drop(k);
            }}
            className="relative grid min-h-24 max-w-[24rem] min-w-24 sm:min-h-36 sm:min-w-36 cursor-grab touch-none place-items-center rounded-2xl border-[3px] border-[#a8701f] bg-linear-to-br from-[#ffe19a] to-[#f2b84b] px-5 py-3 text-center text-[#4a3000] shadow-[0_6px_0_#b57c2c] select-none active:cursor-grabbing"
          >
            <span aria-hidden="true" className="absolute -top-2.5 h-2.5 w-8 rounded-t-md bg-[#a8701f]" />
            <span className={cn("font-black tabular-nums", plain(r.crate).length <= 14 ? "text-4xl sm:text-6xl" : "text-lg sm:text-2xl")}>
              <Rich text={r.crate} />
            </span>
          </motion.div>
        </motion.div>
      </div>

      <p role="status" className="relative min-h-12 px-4 text-center text-sm font-extrabold sm:text-base">
        {delivered ? <span className="text-good-ink"><Rich text={r.why} /></span> : missed.length > 0 && <span className="text-bad-ink">{play.tryIt}</span>}
      </p>

      <div className="relative bg-linear-to-b from-[#b4d99a] to-[#8fbf72] px-2 pt-0 pb-3 sm:px-3">
        <div
          className={cn("grid gap-2", many ? "grid-cols-3 gap-y-6 sm:grid-cols-[repeat(var(--trucks),minmax(0,1fr))]" : "sm:gap-3")}
          style={many ? ({ "--trucks": r.bins.length } as React.CSSProperties) : { gridTemplateColumns: `repeat(${r.bins.length}, minmax(0, 1fr))` }}
        >
          {r.bins.map((b, k) => {
            const t = trucks[k % trucks.length];
            const won = delivered && k === r.answer;
            const lost = missed.includes(k);
            return (
              <motion.button
                key={`${i}-${k}`}
                initial={false}
                ref={(el) => void (bins.current[k] = el)}
                type="button"
                onClick={() => drop(k)}
                disabled={!!delivered || lost}
                animate={lost ? { x: [0, -7, 7, -4, 4, 0] } : won ? { y: [0, -10, 0] } : undefined}
                className={cn("-mt-4 flex min-w-0 flex-col overflow-hidden rounded-2xl border-[3px] bg-[#fffdf2] shadow-[0_5px_0_rgb(0_0_0/0.12)] enabled:hover:-translate-y-1", won ? "border-good" : t.ring, lost && "opacity-45 grayscale")}
              >
                <span className={cn("grid min-h-16 place-items-center px-1 py-2 font-black break-words text-white tabular-nums", many ? "text-sm leading-tight sm:min-h-24 sm:text-xl" : "text-lg sm:min-h-24 sm:text-4xl", won ? "bg-good" : t.head)}>
                  <span><Rich text={b} /></span>
                </span>
                <span className={cn("flex flex-col items-center gap-1 text-xs font-extrabold", many ? "py-2 sm:py-5" : "py-3 sm:py-5 sm:text-base")}>
                  <span className={cn("grid size-10 place-items-center rounded-lg border-2 border-dashed border-book-line text-xl font-black", t.ink)}>
                    {won ? <CheckIcon weight="bold" className="text-good" /> : "?"}
                  </span>
                  {!many && play.deliver}
                  <ArrowDownIcon weight="bold" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
      <div aria-hidden="true" className="relative h-7 bg-[#6f8585] after:absolute after:inset-x-3 after:top-1/2 after:border-t-2 after:border-dashed after:border-white" />
    </div>
  );
}
