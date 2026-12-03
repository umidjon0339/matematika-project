"use client";

import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { book, digitsOf, formatNumber, places } from "./places";
import { Coin } from "./parts";

/**
 * Read-only "sonli tugmachalar" board from the workbook: coins of each place
 * in their columns. `counts` goes from the highest place down.
 */
export function CounterBoard({ counts, locale }: { counts: number[]; locale: Locale }) {
  const top = counts.length - 1;
  return (
    <div className="grid w-full grid-cols-5 gap-1.5 rounded-2xl bg-[#f4f8e1] p-2.5 sm:gap-3 sm:p-4">
      {counts.map((n, i) => {
        const exp = top - i;
        const p = places[exp];
        return (
          <div key={exp} className="flex flex-col items-center">
            <span className={cn("mb-2 grid h-7 w-full place-items-center rounded-lg text-xs font-black text-ink sm:text-sm", p.c.base)}>
              {book(p.short[locale])}
            </span>
            <div className="grid min-h-20 grid-cols-2 content-start gap-1 sm:min-h-32 sm:gap-1.5">
              {Array.from({ length: n }, (_, k) => (
                <span key={k}>
                  <Coin exp={exp} size="xs" className="sm:hidden" />
                  <Coin exp={exp} size="sm" label={formatNumber(p.value, locale)} className="hidden sm:grid" />
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A number with each digit on a coloured place tile. */
export function DigitTiles({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("flex justify-center gap-1.5 sm:gap-2", className)} aria-label={String(value)}>
      {digitsOf(value).map(({ digit, exp }) => (
        <span
          key={exp}
          className={cn(
            "grid h-14 w-11 place-items-center rounded-xl font-book text-3xl font-black ring-[2.5px] ring-inset sm:h-16 sm:w-13 sm:text-4xl",
            places[exp].c.tint,
            places[exp].c.ring,
            places[exp].c.ink,
          )}
        >
          {digit}
        </span>
      ))}
    </div>
  );
}

const letterColors = ["bg-pv4", "bg-pv3", "bg-pv2", "bg-pv1", "bg-pv0"];
const letterFills = ["fill-pv4", "fill-pv3", "fill-pv2", "fill-pv1", "fill-pv0"];

/**
 * Number line from the workbook: ticks every `minor`, longer ticks every
 * `major`, labels every `label`, and lettered arrows at `marks`.
 */
export function NumberLine({
  from,
  to,
  minor,
  major,
  label,
  marks,
  locale,
}: {
  from: number;
  to: number;
  minor: number;
  major: number;
  label: number;
  marks: { letter: string; value: number }[];
  locale: Locale;
}) {
  const W = 640;
  const pad = 40;
  const x = (v: number) => pad + ((v - from) / (to - from)) * (W - 2 * pad);
  const ticks = Array.from({ length: Math.round((to - from) / minor) + 1 }, (_, i) => from + i * minor);

  return (
    <svg viewBox={`0 0 ${W} 134`} className="w-full max-w-2xl font-book" role="img" aria-label={`${formatNumber(from, locale)} – ${formatNumber(to, locale)}`}>
      <defs>
        <marker id="nl-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" className="fill-ink" />
        </marker>
      </defs>
      <line x1="8" x2={W - 8} y1="80" y2="80" strokeWidth="3" markerStart="url(#nl-arrow)" markerEnd="url(#nl-arrow)" className="stroke-ink" />
      {ticks.map((v) => {
        const big = v % major === 0;
        return (
          <line key={v} x1={x(v)} x2={x(v)} y1={big ? 64 : 71} y2={big ? 96 : 89} strokeWidth={big ? 4 : 2.2} className="stroke-ink" strokeLinecap="round" />
        );
      })}
      {ticks
        .filter((v) => v % label === 0)
        .map((v) => (
          <text key={v} x={x(v)} y="126" textAnchor="middle" className="fill-ink text-[22px] font-extrabold">
            {formatNumber(v, locale)}
          </text>
        ))}
      {marks.map((m, i) => (
        <g key={m.letter}>
          <line x1={x(m.value)} x2={x(m.value)} y1="38" y2="60" strokeWidth="3" className="stroke-ink" markerEnd="url(#nl-arrow)" />
          <circle cx={x(m.value)} cy="20" r="18" className={letterFills[i % letterFills.length]} />
          <text x={x(m.value)} y="27" textAnchor="middle" className="fill-ink text-[20px] font-black">
            {m.letter}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Coloured letter badge matching the NumberLine marks. */
export function LetterBadge({ letter, index }: { letter: string; index: number }) {
  return (
    <span className={cn("grid size-9 place-items-center rounded-full font-book text-lg font-black text-ink", letterColors[index % letterColors.length])}>
      {letter}
    </span>
  );
}
