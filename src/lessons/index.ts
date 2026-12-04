import type { ComponentType } from "react";
import type { Locale } from "@/i18n/config";
import type { LessonLabels } from "@/components/lesson/lesson-player";
import { gradeTopics } from "@/content/topics";
import { workbookFor } from "@/content/workbook";
import { hasGames } from "@/games";
import { Recall100000 } from "./grade-5/recall-100000";
import { WorkbookEslang } from "./grade-5/workbook-eslang";

export type LessonProps = { locale: Locale; backHref: string; labels: LessonLabels };
export type WorkbookProps = LessonProps & { n: number };

const key = (grade: number, slug: string) => `${grade}/${slug}`;

/** Interactive textbook lessons, keyed "<grade>/<topic slug>". */
export const lessons: Record<string, ComponentType<LessonProps>> = {
  "5/recall-100000": Recall100000,
};

/** Interactive workbook exercises, keyed "<grade>/<topic slug>" (one player renders every exercise). */
export const workbookPlayers: Record<string, ComponentType<WorkbookProps>> = {
  "5/recall-100000": WorkbookEslang,
};

export const lessonFor = (grade: number, slug: string) => lessons[key(grade, slug)];
export const workbookPlayerFor = (grade: number, slug: string) =>
  workbookFor(grade, slug) ? workbookPlayers[key(grade, slug)] : undefined;

/** A topic opens (to its textbook / workbook / games hub) once it has any content. */
export const hasTopic = (grade: number, slug?: string) =>
  !!slug && (!!lessonFor(grade, slug) || !!workbookPlayerFor(grade, slug) || hasGames(grade, slug));

/** All topics with content, for static generation. */
export const topicsWithContent = () =>
  Object.entries(gradeTopics).flatMap(([g, chapters]) =>
    (chapters ?? [])
      .flatMap((c) => c.lessons)
      .filter((l) => hasTopic(Number(g), l.slug))
      .map((l) => ({ grade: Number(g), slug: l.slug! })),
  );
