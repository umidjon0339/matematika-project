"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { digitsOf, places } from "./places";

/** Place-value coin, drawn like the textbook's counters. */
export function Coin({
  exp,
  label,
  size = "md",
  className,
}: {
  exp: number;
  label?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const p = places[exp];
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full font-book font-extrabold tabular-nums ring-[2.5px] ring-inset",
        "shadow-[inset_0_-3px_0_rgb(0_0_0/0.08),0_2px_3px_-1px_rgb(14_27_44/0.18)]",
        p.c.tint,
        p.c.ring,
        p.c.ink,
        size === "xs" && "size-6 ring-2 sm:size-7",
        size === "sm" && "size-9 text-[8px] sm:size-11 sm:text-[9px]",
        size === "md" && "size-12 text-[10px] sm:size-16 sm:text-[13px]",
        size === "lg" && "size-24 text-lg sm:size-32 sm:text-2xl",
        className,
      )}
    >
      <span className="absolute top-[14%] left-[22%] h-[22%] w-[28%] -rotate-30 rounded-full bg-white/60" />
      {label && <span className="relative">{label}</span>}
    </span>
  );
}

/** Orange numbered circle, as the textbook marks its tasks. */
export function TaskBadge({ n, className }: { n: number; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-book-orange font-book text-lg font-black text-white shadow-[0_3px_0_var(--color-book-orange-deep)] sm:size-10 sm:text-xl",
        className,
      )}
    >
      {n}
    </span>
  );
}

/** Sky-blue number pill from the textbook. */
export function NumberPill({
  children,
  tone = "sky",
  className,
}: {
  children: React.ReactNode;
  tone?: "sky" | "pink" | "white";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full px-4 py-1.5 font-book font-extrabold tabular-nums",
        tone === "sky" && "bg-book-sky text-book-sky-ink",
        tone === "pink" && "bg-book-pink text-book-pink-ink",
        tone === "white" && "bg-white text-ink ring-2 ring-book-line",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A number with every digit in its place colour: 5 3 462. */
export function ColoredNumber({ value, className }: { value: number; className?: string }) {
  const digits = digitsOf(value);
  return (
    <p
      className={cn("flex justify-center font-book font-black tracking-tight tabular-nums", className)}
      aria-label={String(value)}
    >
      {digits.map(({ digit, exp }) => (
        <span
          key={exp}
          className={cn(places[exp].c.ink, exp % 3 === 2 && exp !== digits.length - 1 && "ml-[0.28em]")}
        >
          {digit}
        </span>
      ))}
    </p>
  );
}

/** Lesson card (shadcn/ui Card) with the textbook's warm outline. */
export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <Card
      className={cn(
        "gap-0 rounded-3xl border-2 border-book-line bg-white p-3 text-base ring-0 shadow-[0_4px_0_var(--color-book-line)] sm:p-5",
        className,
      )}
    >
      {children}
    </Card>
  );
}
