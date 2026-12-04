import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/uz";

export type PlayLabels = Dictionary["play"];

/** What every game gets from the player. */
export type GameProps = {
  locale: Locale;
  play: PlayLabels;
  /** Label of the "next" button. */
  next: string;
  /** Label of the "check" button. */
  check: string;
  /** Updates the progress bar: rounds finished out of all rounds. */
  progress: (done: number, total: number) => void;
  /** The game is over: `right` of `total` solved at the first try. */
  finish: (right: number, total: number, points?: number) => void;
};
