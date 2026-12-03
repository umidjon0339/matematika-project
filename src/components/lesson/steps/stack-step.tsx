"use client";

import { Fragment, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { book, digitsOf, formatNumber, places } from "../places";
import { Panel } from "../parts";
import { Caption, GhostHand, Nudge, useGuide } from "../guide";

/**
 * Textbook task 2 (cards). The place-value cards 50 000, 3000, 400, 60, 2 are
 * placed one by one — biggest first — into the result row. Each smaller card
 * covers zeros of the bigger ones, and a caption shows the running total.
 */
export function StackStep({ target, locale, api }: { target: number; locale: Locale; api: StepApi }) {
  const digits = digitsOf(target);
  const len = digits.length;
  const [placed, setPlaced] = useState(0);
  const guide = useGuide({ enabled: placed < len });

  const valueOf = (i: number) => digits[i].digit * places[digits[i].exp].value;
  const total = digits.slice(0, placed).reduce((s, _, i) => s + valueOf(i), 0);

  const place = (i: number) => {
    if (i !== placed) return;
    guide.poke();
    setPlaced(i + 1);
    if (i + 1 === len) api.done();
  };

  // Tap the last placed card to take it back.
  const unplace = (i: number) => {
    if (i !== placed - 1 || placed === len) return;
    guide.poke();
    setPlaced(i);
  };

  const card = (i: number) => {
    const p = places[digits[i].exp];
    return cn(
      "absolute flex rounded-xl font-book font-black tabular-nums ring-[2.5px] ring-inset",
      p.c.tint,
      p.c.ring,
      p.c.ink,
    );
  };
  const cells = (i: number) =>
    String(valueOf(i))
      .split("")
      .map((ch, k) => (
        <span key={k} className="grid size-(--cell) place-items-center text-2xl sm:text-[2rem]">
          {ch}
        </span>
      ));

  return (
    <LayoutGroup>
      <div className="mx-auto max-w-2xl">
        <Panel className="items-center gap-0 py-5 [--cell:2.9rem] [--gap:0.6rem] sm:py-7 sm:[--cell:3.9rem]">
          {/* Result row: place labels + slots */}
          <div style={{ width: `calc(${len} * var(--cell))` }}>
            <div className="flex">
              {digits.map(({ exp }) => (
                <span
                  key={exp}
                  className={cn(
                    "mx-0.5 mb-1.5 grid h-7 flex-1 place-items-center rounded-md text-xs font-black text-ink sm:text-sm",
                    places[exp].c.base,
                  )}
                >
                  {book(places[exp].short[locale])}
                </span>
              ))}
            </div>
            <div className="relative h-(--cell)">
              {digits.map(({ exp }, k) => (
                <span
                  key={exp}
                  className="absolute top-0 size-(--cell) rounded-xl border-2 border-dashed border-book-line"
                  style={{ left: `calc(${k} * var(--cell))` }}
                />
              ))}
              {digits.slice(0, placed).map(({ exp }, i) => (
                <motion.button
                  key={exp}
                  type="button"
                  layoutId={`card-${exp}`}
                  onClick={() => unplace(i)}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  aria-label={formatNumber(valueOf(i), locale)}
                  className={card(i)}
                  style={{ left: `calc(${i} * var(--cell))`, top: 0, zIndex: i + 1 }}
                >
                  {cells(i)}
                </motion.button>
              ))}
            </div>
          </div>

          {/* What the last card did */}
          <Caption id={placed} className="mt-4">
            {placed > 0 &&
              (placed === 1
                ? formatNumber(total, locale)
                : `+ ${formatNumber(valueOf(placed - 1), locale)} → ${formatNumber(total, locale)}`)}
          </Caption>

          <div className="my-4 h-0.5 w-full rounded-full bg-book-line/70" />

          {/* Cards to place (staircase, as in the textbook) */}
          <div
            className="relative"
            style={{
              width: `calc(${len} * var(--cell))`,
              height: `calc(${len} * var(--cell) + ${len - 1} * var(--gap))`,
            }}
          >
            {digits.map(({ exp }, i) =>
              i < placed ? (
                <span
                  key={exp}
                  aria-hidden="true"
                  className="absolute rounded-xl border-2 border-dashed border-book-line"
                  style={{
                    left: `calc(${i} * var(--cell))`,
                    top: `calc(${i} * (var(--cell) + var(--gap)))`,
                    width: `calc(${len - i} * var(--cell))`,
                    height: "var(--cell)",
                  }}
                />
              ) : (
                <motion.button
                  key={exp}
                  type="button"
                  layoutId={`card-${exp}`}
                  onClick={() => place(i)}
                  disabled={i !== placed}
                  animate={{ opacity: i === placed ? 1 : 0.4 }}
                  whileHover={i === placed ? { y: -3 } : undefined}
                  whileTap={i === placed ? { scale: 0.96 } : undefined}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  aria-label={formatNumber(valueOf(i), locale)}
                  className={cn(
                    card(i),
                    i === placed && "shadow-[0_4px_0_rgb(14_27_44/0.14)]",
                  )}
                  style={{ left: `calc(${i} * var(--cell))`, top: `calc(${i} * (var(--cell) + var(--gap)))` }}
                >
                  {cells(i)}
                  <Nudge show={i === placed} />
                  {i === placed && <GhostHand show={guide.show} />}
                </motion.button>
              ),
            )}
          </div>
        </Panel>

        {/* Expanded form, filling in as cards are placed */}
        <div className="mt-6 flex justify-center">
          <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-3xl bg-book-sky px-4 py-2.5 font-book text-lg font-black text-book-sky-ink tabular-nums sm:gap-x-2 sm:rounded-full sm:px-6 sm:text-2xl">
            {digits.map(({ exp }, i) => (
              <Fragment key={exp}>
                {i > 0 && <span className="opacity-60">+</span>}
                <motion.span animate={{ opacity: i < placed ? 1 : 0.28 }} className={i < placed ? places[exp].c.ink : undefined}>
                  {formatNumber(valueOf(i), locale)}
                </motion.span>
              </Fragment>
            ))}
            <AnimatePresence>
              {placed === len && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className="flex items-center gap-1.5 max-sm:basis-full max-sm:justify-center sm:gap-2"
                >
                  <span className="opacity-60">=</span>
                  <span className="rounded-full bg-white px-3 py-0.5 text-ink">{formatNumber(target, locale)}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </p>
        </div>
      </div>
    </LayoutGroup>
  );
}
