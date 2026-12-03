"use client";

import { useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, type PanInfo } from "motion/react";
import NumberFlow from "@number-flow/react";
import { ArrowDownIcon } from "@phosphor-icons/react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { formatNumber, places } from "../places";
import { Coin, Panel } from "../parts";
import { GhostHand, useGuide } from "../guide";

const COUNT = 10;

/**
 * Textbook task 1: drag (or tap) ten coins of one place into the box. The box
 * shows the value built so far — 10 ming, 20 ming … — and at ten the coins
 * merge into one coin of the next place (100 ming).
 */
export function GroupStep({
  exp,
  locale,
  unit,
  api,
}: {
  exp: number;
  locale: Locale;
  /** Value label, e.g. "{n} ming" → "30 ming". */
  unit: string;
  api: StepApi;
}) {
  const [taken, setTaken] = useState<number[]>([]);
  const [merged, setMerged] = useState(false);
  const [over, setOver] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const guide = useGuide({ enabled: !merged && taken.length < COUNT });
  const firstCoin = Array.from({ length: COUNT }, (_, i) => i).find((i) => !taken.includes(i));

  const label = formatNumber(places[exp].value, locale);
  const next = places[exp + 1];
  const step = places[exp].value / 1000; // 10 000 → "10 ming"
  const [before, after] = unit.split("{n}");

  const take = (i: number) => {
    if (taken.includes(i) || merged) return;
    guide.poke();
    const list = [...taken, i];
    setTaken(list);
    if (list.length === COUNT) {
      setTimeout(() => {
        setMerged(true);
        api.done();
      }, 700);
    }
  };

  const overBox = (info: PanInfo) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return false;
    const x = info.point.x - window.scrollX;
    const y = info.point.y - window.scrollY;
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  return (
    <LayoutGroup>
      <div className="mx-auto max-w-xl">
        {/* Tray */}
        <Panel className="overflow-visible">
          <div className="grid grid-cols-5 justify-items-center gap-2 sm:gap-3">
            {Array.from({ length: COUNT }, (_, i) =>
              taken.includes(i) ? (
                <span key={i} className="size-12 rounded-full border-2 border-dashed border-book-line sm:size-16" />
              ) : (
                <motion.button
                  key={i}
                  type="button"
                  layoutId={`coin-${i}`}
                  drag
                  dragSnapToOrigin
                  dragElastic={0.9}
                  dragMomentum={false}
                  onDragStart={() => {
                    dragged.current = true;
                    guide.poke();
                  }}
                  onDrag={(_, info) => setOver(overBox(info))}
                  onDragEnd={(_, info) => {
                    setOver(false);
                    if (overBox(info)) take(i);
                    // Runs after the click that may follow the drag.
                    setTimeout(() => {
                      dragged.current = false;
                    }, 0);
                  }}
                  onClick={() => {
                    // A drag also ends with a click — ignore that one.
                    if (dragged.current) {
                      dragged.current = false;
                      return;
                    }
                    take(i);
                  }}
                  whileHover={{ y: -4, rotate: -4 }}
                  whileTap={{ scale: 0.9 }}
                  whileDrag={{ scale: 1.15, rotate: 0, zIndex: 50, cursor: "grabbing" }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  aria-label={label}
                  className="relative cursor-grab touch-none rounded-full"
                >
                  <Coin exp={exp} label={label} />
                  {i === firstCoin && <GhostHand show={guide.show} />}
                </motion.button>
              ),
            )}
          </div>
        </Panel>

        <div className="my-3 flex justify-center">
          <span className="grid size-10 place-items-center rounded-full bg-book-sky text-book-sky-ink">
            <ArrowDownIcon size={20} weight="bold" />
          </span>
        </div>

        {/* Box */}
        <motion.div
          ref={box}
          animate={{ scale: over ? 1.02 : 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className={cn(
            "flex min-h-52 flex-col items-center gap-4 rounded-3xl border-[3px] border-dashed p-4 transition-colors duration-300 sm:min-h-60 sm:p-5",
            merged
              ? cn(next.c.border, next.c.soft)
              : over
                ? cn(places[exp].c.border, places[exp].c.soft)
                : "border-book-line bg-white/60",
          )}
        >
          {/* What has been built so far: 10 ming, 20 ming … 100 ming */}
          <p
            aria-live="polite"
            className={cn(
              "font-book text-3xl font-black tabular-nums transition-colors sm:text-4xl",
              merged ? next.c.ink : taken.length ? places[exp].c.ink : "text-[#cfc4a8]",
            )}
          >
            {before}
            <NumberFlow value={taken.length * step} />
            {after}
          </p>

          <div className="grid flex-1 place-items-center">
            <AnimatePresence mode="popLayout">
              {!merged ? (
                <motion.div
                  key="coins"
                  exit={{ scale: 0.3, opacity: 0, filter: "blur(4px)", transition: { duration: 0.35 } }}
                  className="grid grid-cols-5 gap-2 sm:gap-3"
                >
                  {taken.map((i) => (
                    <motion.div key={i} layoutId={`coin-${i}`} transition={{ type: "spring", stiffness: 380, damping: 30 }}>
                      <Coin exp={exp} label={label} />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="merged"
                  initial={{ scale: 0.2, opacity: 0, rotate: -30 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 240, damping: 13, delay: 0.1 }}
                >
                  <Coin exp={exp + 1} size="lg" label={formatNumber(next.value, locale)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </LayoutGroup>
  );
}
