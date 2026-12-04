"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRightIcon, ArrowsClockwiseIcon, EraserIcon, HammerIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cheer } from "@/components/lesson/celebrate";
import { book, digitsOf, formatNumber, places } from "@/components/lesson/places";
import { cn } from "@/lib/cn";
import { BlockShape, shapes } from "./block-shape";
import type { GameProps } from "./types";

/** Most blocks one column can hold while automatic trading is off. */
const LIMIT = 19;

type Point = { x: number; y: number; scale: number };
type Flyer = { id: number; exp: number; path: Point[]; times: number[]; delay: number };

/** Seconds one block is in the air, and the delay between one block and the next. */
const FLIGHT = 1.6;
const STAGGER = 0.05;
const AIR = (FLIGHT + 9 * STAGGER) * 1000 + 80;

/** Lets React put new blocks on the page, so that they can be measured. */
const painted = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

/**
 * Where small block number `i` (0–9) sits inside the bigger block drawn in `box`
 * (the block of place `big`). `apart` > 1 pulls the ten pieces away from each other.
 */
function piece(big: number, i: number, box: { x: number; y: number; width: number }, apart = 1): Point {
  const b = shapes[big];
  const small = shapes[big - 1];
  const k = box.width / (b.w + b.d); // pixels per drawing unit
  const middle = { x: box.x + ((b.w + b.d) * k) / 2, y: box.y + ((b.h + b.d) * k) / 2 };
  let x = middle.x;
  let y = middle.y;
  let scale = 1;
  if (big % 3 === 1) {
    // A rod: the pieces stand on top of each other (a thousand shrinks to one cell).
    y = box.y + (b.d + (i + 0.5) * 10) * k;
    if (small.w > 10) scale = 10 / small.w;
  } else if (big % 3 === 2) {
    // A flat: rods side by side.
    x = box.x + (i + 0.5) * 10 * k;
  } else {
    // A cube: flats one behind another, the first one at the back.
    const back = (1 - i / 9) * (b.d - small.d);
    x = box.x + ((small.w + small.d) / 2 + back) * k;
    y = box.y + (b.d - back - small.d + (small.h + small.d) / 2) * k;
  }
  return { x: middle.x + (x - middle.x) * apart, y: middle.y + (y - middle.y) * apart, scale };
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

const millions = { uz: "Millionlar", ru: "Миллионы", en: "Millions" };
const soft = (exp: number) => places[exp]?.c.soft ?? "bg-white";
const ink = (exp: number) => places[exp]?.c.ink ?? "text-ink";
const border = (exp: number) => places[exp]?.c.border ?? "border-ink-3";

/**
 * Base-ten blocks. The smallest place is on the right. Ten blocks of one kind
 * gather and fly to the next place; a big block breaks into ten smaller ones.
 */
export function BlocksGame({ columns, tasks, locale, play, next, progress, finish }: GameProps & { columns: number; tasks: number[] }) {
  /** Block ids per place; index = power of ten. */
  const [cols, setCols] = useState<number[][]>(() => Array.from({ length: columns }, () => []));
  const [auto, setAuto] = useState(true);
  const [show, setShow] = useState(true);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  /** Blocks that are in the air: hidden in their column. */
  const [flying, setFlying] = useState<number[]>([]);
  /** Blocks still on their way: not counted yet. */
  const [pending, setPending] = useState<number[]>([]);
  const [landed, setLanded] = useState<number | null>(null);
  /** null = free play. */
  const [task, setTask] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const board = useRef<HTMLDivElement>(null);
  const ids = useRef(0);
  const alive = useRef(true);
  const calm = useReducedMotion();
  const t = play.blocks;

  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);

  const name = (exp: number) => book(places[exp]?.name[locale] ?? millions[locale]);
  const here = cols.map((c) => c.filter((id) => !pending.includes(id)));
  const value = here.reduce((sum, c, e) => sum + c.length * 10 ** e, 0);
  const max = 10 ** columns - 1;
  const target = task === null ? null : tasks[task];
  const solved = target !== null && value === target && !busy;
  const fresh = (n: number) => Array.from({ length: n }, () => ++ids.current);

  const column = (exp: number) => board.current?.querySelector<HTMLElement>(`[data-col="${exp}"]`);
  /** An element's rectangle, measured from the board. */
  const boxOf = (el: Element) => {
    const a = el.getBoundingClientRect();
    const b = board.current!.getBoundingClientRect();
    return { x: a.x - b.x, y: a.y - b.y, width: a.width, height: a.height };
  };
  const centre = (el: Element) => {
    const r = boxOf(el);
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, scale: 1 };
  };
  const drawing = (id: number) => board.current?.querySelector(`[data-block="${id}"] svg`);

  const land = () => {
    setFlyers([]);
    setFlying([]);
    setPending([]);
  };

  /**
   * Ten blocks of `exp` line up, travel to the next place on the left and fit
   * together there into exactly one bigger block.
   */
  const trade = async (state: number[][], exp: number) => {
    const moving = state[exp].slice(-10);
    const born = ++ids.current;
    const waiting = state.map((c, e) => (e === exp + 1 ? [...c, born] : c));
    setMessage(t.joining.replace("{a}", name(exp)).replace("{b}", name(exp + 1)));
    if (!calm) {
      // The new block takes its place unseen, so the pieces know where to go.
      setPending([born]);
      setFlying([born]);
      setCols(waiting);
      await painted();
      const slot = drawing(born);
      const home = column(exp);
      const from = moving.map(drawing);
      if (alive.current && slot && home && from.every(Boolean)) {
        const goal = boxOf(slot);
        const here = boxOf(home);
        const mine = { x: here.x + here.width / 2 - goal.width / 2, y: goal.y, width: goal.width };
        setFlying([born, ...moving]);
        setFlyers(
          from.map((el, i) => ({
            id: moving[i],
            exp,
            path: [centre(el!), piece(exp + 1, i, mine, 1.25), piece(exp + 1, i, goal, 1.35), piece(exp + 1, i, goal)],
            times: [0, 0.3, 0.75, 1],
            delay: i * STAGGER,
          })),
        );
        await pause(AIR);
      }
    }
    if (!alive.current) return state;
    const result = waiting.map((c, e) => (e === exp ? c.slice(0, -10) : c));
    setCols(result);
    land();
    setLanded(born);
    await pause(calm ? 100 : 600);
    return result;
  };

  /** Puts one block into a column, then trades upwards for as long as ten are together. */
  const add = async (exp: number) => {
    setBusy(true);
    setMessage("");
    let state = cols.map((c, e) => (e === exp ? [...c, ++ids.current] : c));
    setCols(state);
    if (auto) {
      for (let e = exp; e < columns - 1 && alive.current; e++) {
        if (state[e].length < 10) continue;
        await pause(450);
        state = await trade(state, e);
      }
    }
    if (alive.current) setBusy(false);
    if (target !== null && state.reduce((s, c, e) => s + c.length * 10 ** e, 0) === target) cheer();
  };

  const manualTrade = async (exp: number) => {
    setBusy(true);
    await trade(cols, exp);
    if (alive.current) setBusy(false);
  };

  /** One big block comes apart into ten, which travel one place to the right. */
  const breakOne = async (exp: number) => {
    setBusy(true);
    setLanded(null);
    setMessage(t.breaking.replace("{a}", name(exp)).replace("{b}", name(exp - 1)));
    const id = cols[exp][cols[exp].length - 1];
    const born = fresh(10);
    const waiting = cols.map((c, e) => (e === exp - 1 ? [...c, ...born] : c));
    if (!calm) {
      setPending(born);
      setFlying(born);
      setCols(waiting);
      await painted();
      const big = drawing(id);
      const to = born.map(drawing);
      if (alive.current && big && to.every(Boolean)) {
        const box = boxOf(big);
        setFlying([id, ...born]);
        setFlyers(
          born.map((b, i) => ({
            id: b,
            exp: exp - 1,
            path: [piece(exp, i, box), piece(exp, i, box, 1.35), centre(to[i]!)],
            times: [0, 0.3, 1],
            delay: i * STAGGER,
          })),
        );
        await pause(AIR);
      }
    }
    if (!alive.current) return;
    setCols(waiting.map((c, e) => (e === exp ? c.filter((x) => x !== id) : c)));
    land();
    setBusy(false);
  };

  const remove = (exp: number, id = cols[exp][cols[exp].length - 1]) => {
    if (busy) return;
    setMessage("");
    const state = cols.map((c, e) => (e === exp ? c.filter((x) => x !== id) : c));
    setCols(state);
    if (target !== null && state.reduce((s, c, e) => s + c.length * 10 ** e, 0) === target) cheer();
  };

  const build = (n: number) => {
    const digits = new Map(digitsOf(n).map((d) => [d.exp, d.digit]));
    setCols(Array.from({ length: columns }, (_, e) => fresh(digits.get(e) ?? 0)));
  };

  const clear = () => {
    setTyped("");
    setMessage("");
    setLanded(null);
    build(0);
  };

  const mode = (to: number | null) => {
    clear();
    setTask(to);
    progress(to ?? 0, tasks.length);
  };

  const forward = () => {
    const done = task! + 1;
    progress(done, tasks.length);
    if (done >= tasks.length) return finish(tasks.length, tasks.length);
    clear();
    setTask(done);
  };

  const sentence = here
    .map((c, e) => ({ n: c.length, e }))
    .filter(({ e }) => value >= 10 ** e || e === 0)
    .reverse()
    .map(({ n, e }) => `${n} — ${name(e).toLowerCase()}`)
    .join(", ");

  const chip = "flex h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-book-line bg-white px-3 text-sm font-extrabold";

  return (
    <div className="my-auto w-full">
      {/* Free play or tasks */}
      <div className="mx-auto flex w-fit gap-1 rounded-2xl border-2 border-book-line bg-white p-1">
        {([null, 0] as const).map((to) => {
          const on = (task === null) === (to === null);
          return (
          <button
            key={String(to)}
            type="button"
            aria-pressed={on}
            disabled={busy}
            onClick={() => !on && mode(to)}
            className={cn("h-10 rounded-xl px-4 text-sm font-extrabold sm:text-base", on ? "bg-book-orange text-white" : "text-ink-2 hover:bg-book")}
          >
            {to === null ? t.free : t.tasks}
          </button>
          );
        })}
      </div>

      {target !== null && (
        <p className="mt-3 text-center text-lg font-extrabold">
          {t.make} <span className="ml-1 rounded-2xl bg-book-sky px-4 py-1 text-2xl font-black text-book-sky-ink tabular-nums sm:text-3xl">{formatNumber(target, locale)}</span>
          <span className="ml-2 text-sm text-ink-3 tabular-nums">{task! + 1}/{tasks.length}</span>
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {target === null && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (busy) return;
              setMessage("");
              build(Number(typed || 0));
            }}
            className="flex gap-2"
          >
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value.replace(/\D/g, "").slice(0, columns))}
              inputMode="numeric"
              aria-label={t.number}
              placeholder={t.number}
              className="h-11 w-36 rounded-xl border-2 border-book-line bg-white px-3 text-lg font-black tabular-nums outline-none focus:border-book-orange"
            />
            <Button type="submit" variant="game" size="game-icon" aria-label={t.build} title={t.build} disabled={busy || !typed}>
              <ArrowRightIcon weight="bold" />
            </Button>
          </form>
        )}
        <label className={chip}>
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="size-5 accent-book-orange" />
          {t.auto}
        </label>
        <label className={chip}>
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="size-5 accent-book-orange" />
          {t.show}
        </label>
        <button type="button" onClick={clear} disabled={busy} className={chip}>
          <EraserIcon weight="bold" size={18} />
          {t.clear}
        </button>
      </div>

      <div ref={board} className="relative mt-4">
        <div
          className={cn(
            "grid grid-cols-3 gap-2 [--u:6px] sm:[--u:9px]",
            columns > 6 ? "grid-cols-4 lg:grid-cols-7 lg:[--u:8px] xl:[--u:9px]" : "lg:grid-cols-6 lg:[--u:9.5px] xl:[--u:11px]",
          )}
        >
          {Array.from({ length: columns }, (_, i) => columns - 1 - i).map((e, i) => {
            const blocks = cols[e];
            const full = auto ? value + 10 ** e > max : blocks.length >= LIMIT;
            return (
              <section
                key={e}
                aria-label={name(e)}
                // With 7 places the phone layout is 4 + 3: keep the ones on the right.
                className={cn("flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-white", border(e), columns > 6 && i === 4 && "col-start-2 lg:col-start-auto")}
              >
                <header className={cn("px-1 py-2 text-center", soft(e), ink(e))}>
                  <h2 className="flex min-h-8 items-center justify-center text-xs leading-tight font-black uppercase">{name(e)}</h2>
                  <p className="h-8 text-2xl font-black tabular-nums">{show ? here[e].length : "?"}</p>
                </header>
                <div
                  data-col={e}
                  className={cn(
                    "flex min-h-[calc(var(--u)*17)] flex-1 items-start justify-center p-1.5 pt-3 lg:min-h-[calc(var(--u)*24)]",
                    // Small cubes stack into a column of ten, rods stand side by side, flats and cubes pile up.
                    e === 0 ? "max-h-[calc(var(--u)*12)] flex-col flex-wrap content-center justify-start gap-x-2 lg:max-h-none" : e % 3 === 1 ? "flex-wrap content-start gap-[calc(var(--u)*0.35)]" : "flex-col items-center justify-start",
                  )}
                >
                  <AnimatePresence mode="popLayout">
                    {blocks.map((id, n) => (
                      <motion.button
                        key={id}
                        data-block={id}
                        type="button"
                        onClick={() => remove(e, id)}
                        disabled={busy}
                        aria-label={`${name(e)} −1`}
                        // A block that is still on its way is placed at once, unseen.
                        initial={flying.includes(id) ? false : { scale: 0, y: -30 }}
                        animate={{ scale: id === landed ? [1, 1.18, 1] : 1, y: 0, opacity: flying.includes(id) ? 0 : 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.1 } }}
                        transition={{ duration: id === landed ? 0.5 : 0.25, opacity: { duration: 0 } }}
                        // In a pile, a white edge keeps each block apart from the one beneath.
                        className={cn("block shrink-0 leading-none", e > 1 && e % 3 !== 1 && "drop-shadow-[0_-3px_0_white]")}
                        style={
                          e > 1 && e % 3 !== 1 && n > 0
                            ? { marginTop: `calc(var(--u) * ${2.5 - (shapes[e].h + shapes[e].d) / 10})` }
                            : undefined
                        }
                      >
                        <BlockShape exp={e} />
                      </motion.button>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="flex flex-col gap-1.5 border-t-2 border-book-line p-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <Button variant="game-soft" size="game-icon" className="w-full" onClick={() => add(e)} disabled={busy || full} aria-label={`${name(e)} +1`}>
                      <PlusIcon weight="bold" />
                    </Button>
                    <Button variant="game-soft" size="game-icon" className="w-full" onClick={() => remove(e)} disabled={busy || !blocks.length} aria-label={`${name(e)} −1`}>
                      <MinusIcon weight="bold" />
                    </Button>
                  </div>
                  {!auto && blocks.length >= 10 && e < columns - 1 ? (
                    <Button variant="game" size="game-icon" className="h-9 w-full gap-1 text-xs" onClick={() => manualTrade(e)} disabled={busy}>
                      <ArrowsClockwiseIcon weight="bold" />
                      {t.trade}
                    </Button>
                  ) : e > 0 ? (
                    <Button variant="game-soft" size="game-icon" className="h-9 w-full gap-1 text-xs" onClick={() => breakOne(e)} disabled={busy || !blocks.length || cols[e - 1].length > LIMIT - 10}>
                      <HammerIcon weight="bold" />
                      {t.breakOne}
                    </Button>
                  ) : (
                    <span className="h-9" />
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Blocks in the air */}
        <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 z-20 [--u:6px] sm:[--u:9px]", columns > 6 ? "lg:[--u:8px] xl:[--u:9px]" : "lg:[--u:9.5px] xl:[--u:11px]")}>
          {flyers.map((f) => (
            <motion.div
              key={f.id}
              className="absolute top-0 left-0 size-0"
              initial={f.path[0]}
              animate={{ x: f.path.map((p) => p.x), y: f.path.map((p) => p.y), scale: f.path.map((p) => p.scale) }}
              transition={{ duration: FLIGHT, times: f.times, ease: "easeInOut", delay: f.delay }}
            >
              <span className="absolute -translate-1/2">
                <BlockShape exp={f.exp} />
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      <p role="status" className="mt-3 min-h-7 text-center text-base font-extrabold text-book-orange sm:text-lg">
        {solved ? <span className="text-good-ink">{play.correct}</span> : message}
      </p>
      {show && (
        <p className="mt-1 rounded-2xl border-2 border-book-line bg-white px-4 py-3 text-center font-extrabold">
          <span className="block text-3xl font-black tabular-nums">{formatNumber(value, locale)}</span>
          <span className="text-sm text-ink-2 sm:text-base">{sentence}</span>
        </p>
      )}
      {solved ? (
        <Button variant="game" size="game" onClick={forward} className="mx-auto mt-4 flex w-full max-w-sm">
          {next}
          <ArrowRightIcon weight="bold" />
        </Button>
      ) : (
        <p className="mt-3 text-center text-sm font-semibold text-ink-3">{t.help}</p>
      )}
    </div>
  );
}
