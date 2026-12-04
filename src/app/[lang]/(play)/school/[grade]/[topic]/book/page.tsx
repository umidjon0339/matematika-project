import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTopic } from "@/content/topics";
import { getDictionary, getLocale } from "@/i18n/server";
import { lessonFor, topicsWithContent } from "@/lessons";

/** Every topic that has an interactive textbook lesson. */
export async function generateStaticParams() {
  return topicsWithContent()
    .filter(({ grade, slug }) => lessonFor(grade, slug))
    .map(({ grade, slug }) => ({ grade: String(grade), topic: slug }));
}


async function readTopic(params: PageProps<"/[lang]/school/[grade]/[topic]/book">["params"]) {
  const { grade: g, topic: slug } = await params;
  const grade = Number(g);
  const topic = findTopic(grade, slug);
  const Lesson = lessonFor(grade, slug);
  if (!topic || !Lesson) notFound();
  return { grade, slug, topic, Lesson };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/school/[grade]/[topic]/book">): Promise<Metadata> {
  const [locale, { topic }] = await Promise.all([getLocale(), readTopic(params)]);
  return { title: (topic.subtitle ?? topic.title)[locale] };
}

export default async function TopicLessonPage({ params }: PageProps<"/[lang]/school/[grade]/[topic]/book">) {
  const [t, locale, { grade, slug, Lesson }] = await Promise.all([getDictionary(), getLocale(), readTopic(params)]);
  return <Lesson locale={locale} backHref={`/${locale}/school/${grade}/${slug}`} labels={t.lesson} />;
}
