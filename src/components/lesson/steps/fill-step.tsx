"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { formatNumber } from "../places";
import { Panel } from "../parts";
import { GhostHand, Nudge, useGuide } from "../guide";

export type FillItem = { prefix?: ReactNode; suffix?: ReactNode; answer: number };

type State = "idle" | "right" | "wrong";

/**
 * Workbook-style "write the answer": one or more number boxes and a
 * "Tekshirish" (check) button. Correct boxes turn green and lock; wrong ones
 * turn red and shake, with a hint in the feedback bar.
 *
 * layout: "rows" — one item per line · "inline" — items flow in one sentence
 *         "grid" — two columns (short items like A, B, C, D)
 */
export function FillStep({
  figure,
  items,
  layout = "rows",
  locale,
  labels,
  api,
}: {
  figure?: ReactNode;
  items: FillItem[];
  layout?: "rows" | "inline" | "grid";
  locale: Locale;
  labels: { check: string; fail: string };
  api: StepApi;
}) {
  const [values, setValues] = useState(() => items.map(() => ""));
  const [states, setStates] = useState<State[]>(() => items.map(() => "idle"));
  const [shake, setShake] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const solved = states.every((s) => s === "right");
  const filled = values.every((v, i) => states[i] === "right" || v.trim() !== "");
  const firstEmpty = values.findIndex((v, i) => states[i] !== "right" && v.trim() === "");
  const guide = useGuide({ enabled: !solved && firstEmpty === 0 && values.every((v) => v === "") });

  const parse = (v: string) => Number(v.replace(/[^\d]/g, ""));
  // Every box in a step gets the same width, so its size never hints at the answer.
  const boxWidth = Math.max(5, ...items.map((it) => formatNumber(it.answer, locale).length + 1));

  const check = () => {
    if (!filled || solved) return;
    guide.poke();
    const next = items.map((it, i) => (states[i] === "right" || parse(values[i]) === it.answer ? "right" : "wrong") as State);
    setStates(next);
    if (next.every((s) => s === "right")) {
      api.done();
    } else {
      setShake((s) => s + 1);
      api.fail(labels.fail);
      const firstWrong = next.findIndex((s) => s === "wrong");
      inputs.current[firstWrong]?.focus();
    }
  };

  const box = (i: number) => {
    const st = states[i];
    const width = boxWidth;
    return (
      <motion.span
        key={`${i}-${st === "wrong" ? shake : 0}`}
        animate={st === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
        transition={{ duration: 0.4 }}
        className="relative inline-flex"
      >
        <input
          ref={(el) => {
            inputs.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          aria-label={String(i + 1)}
          value={st === "right" ? formatNumber(items[i].answer, locale) : values[i]}
          readOnly={st === "right"}
          onChange={(e) => {
            const v = e.target.value.replace(/[^\d\s,]/g, "");
            setValues((vs) => vs.map((x, j) => (j === i ? v : x)));
            if (st === "wrong") setStates((ss) => ss.map((x, j) => (j === i ? "idle" : x)));
            guide.poke();
          }}
          onKeyDown={(e) => e.key === "Enter" && check()}
          style={{ width: `${width + 1.5}ch` }}
          className={cn(
            "h-12 rounded-xl border-2 bg-white px-2 text-center font-book text-xl font-black tabular-nums outline-none transition-colors sm:h-14 sm:text-2xl",
            "focus:border-book-orange focus:ring-4 focus:ring-book-orange/15",
            st === "idle" && "border-book-line",
            st === "wrong" && "border-bad bg-bad-soft text-bad-ink",
            st === "right" && "border-good bg-good-soft text-good-ink",
          )}
        />
        {st === "right" && (
          <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-good text-white">
            <CheckIcon size={11} weight="bold" />
          </span>
        )}
        {i === 0 && <GhostHand show={guide.show} />}
      </motion.span>
    );
  };

  const item = (it: FillItem, i: number) => (
    <div
      key={i}
      className={cn(
        "flex flex-wrap items-center gap-2 font-book text-lg font-extrabold text-ink tabular-nums sm:text-xl",
        layout === "inline" ? "contents" : "justify-center",
      )}
    >
      {it.prefix}
      {box(i)}
      {it.suffix}
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <Panel className="items-center gap-6 py-6 sm:py-8">
        {figure}
        <div
          className={cn(
            layout === "rows" && "flex flex-col items-center gap-4",
            layout === "inline" && "flex flex-wrap items-center justify-center gap-2 font-book text-lg font-extrabold sm:text-xl",
            layout === "grid" && "grid grid-cols-2 gap-x-6 gap-y-4",
          )}
        >
          {items.map(item)}
        </div>
      </Panel>

      <div className="mt-6 flex justify-center">
        <span className="relative">
          <Button variant="game" size="game" onClick={check} disabled={!filled || solved} className="min-w-48">
            <CheckIcon weight="bold" />
            {labels.check}
          </Button>
          <Nudge show={filled && !solved} className="rounded-2xl" />
        </span>
      </div>
    </div>
  );
}
