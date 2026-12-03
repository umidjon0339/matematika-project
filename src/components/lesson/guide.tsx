"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircleIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Emoji } from "./emoji";

/*
 * Three small helpers that make every step self-explanatory:
 *  - <Nudge/>     a pulsing ring around the ONE thing to press next
 *  - <GhostHand/> an animated hand that shows the action (on start / when idle)
 *  - <Caption/>   one short line telling what the last action did
 */

/** Pulsing ring. Put it inside a `relative` element; it follows its corners. */
export function Nudge({ show = true, className }: { show?: boolean; className?: string }) {
  if (!show) return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute -inset-1.5 animate-nudge rounded-[inherit] border-[3px] border-book-orange motion-reduce:hidden",
        className,
      )}
    />
  );
}

/** Tapping hand. Put it inside a `relative` element; the fingertip lands on its centre. */
export function GhostHand({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16, transition: { duration: 0.2 } }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none absolute top-1/2 left-1/2 z-30 -ml-3 motion-reduce:hidden"
        >
          <motion.span
            className="block drop-shadow-[0_6px_6px_rgb(14_27_44/0.25)]"
            animate={{ y: [10, 0, 0, 10], scale: [1, 1, 0.86, 1] }}
            transition={{ duration: 1.1, times: [0, 0.35, 0.55, 1], repeat: Infinity, repeatDelay: 0.25 }}
          >
            <Emoji name="pointer" className="size-11 sm:size-12" />
          </motion.span>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/**
 * When to show the ghost hand: shortly after the step opens (`first` ms), and
 * again whenever the learner has been idle for `idle` ms. Call `poke()` on every
 * interaction to hide it and restart the idle timer.
 */
export function useGuide({ enabled = true, first = 700, idle = 6000 } = {}) {
  const [show, setShow] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let hide: ReturnType<typeof setTimeout> | undefined;
    const t = setTimeout(
      () => {
        setShow(true);
        hide = setTimeout(() => {
          setShow(false);
          setRound((r) => r + 1);
        }, 3000);
      },
      round === 0 ? first : idle,
    );
    return () => {
      clearTimeout(t);
      clearTimeout(hide);
    };
  }, [enabled, round, first, idle]);

  const poke = () => {
    setShow(false);
    setRound((r) => r + 1);
  };

  return { show: enabled && show, poke };
}

/** One-line explanation of the last action. Changes animate in. */
export function Caption({ children, id, className }: { children?: ReactNode; id: string | number; className?: string }) {
  return (
    <div className={cn("flex min-h-10 justify-center", className)} aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {children && (
          <motion.p
            key={id}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[15px] font-bold text-ink shadow-[0_3px_0_var(--color-book-line)] ring-2 ring-book-line sm:text-base"
          >
            <CheckCircleIcon size={20} weight="fill" className="shrink-0 text-good" />
            <span>{children}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
