import type { Localized } from "@/i18n/config";

/**
 * Table of contents per grade, following the state textbook.
 * `page` is the textbook page number. `kind` marks the special review /
 * problem-task sections so they can be styled differently from lessons.
 */
export type Lesson = {
  title: Localized;
  page: number;
  kind?: "review" | "problem";
  /** URL segment of the topic page, e.g. /uz/school/5/recall-100000 */
  slug?: string;
  /** What the topic is about, when the title alone is generic ("Eslang"). */
  subtitle?: Localized;
};
export type Chapter = { title: Localized; page: number; lessons: Lesson[] };

const review = (page: number, slug?: string, subtitle?: Localized): Lesson => ({
  title: { uz: "Eslang", ru: "Вспомните", en: "Recall" },
  page,
  slug,
  subtitle,
  kind: "review",
});

const problem = (page: number): Lesson => ({
  title: {
    uz: "Oʻylab koʻring. Muammoli topshiriq",
    ru: "Подумайте. Проблемная задача",
    en: "Think it over. Problem task",
  },
  page,
  kind: "problem",
});

const wordProblems = (page: number): Lesson => ({
  title: { uz: "Matnli masalalar", ru: "Текстовые задачи", en: "Word problems" },
  page,
});

export const gradeTopics: Partial<Record<number, Chapter[]>> = {
  5: [
    {
      title: { uz: "Natural sonlar", ru: "Натуральные числа", en: "Natural numbers" },
      page: 1,
      lessons: [
        review(2, "recall-100000", { uz: "100 000 gacha boʻlgan sonlar", ru: "Числа до 100 000", en: "Numbers up to 100,000" }),
        { title: { uz: "1 milliongacha boʻlgan sonlar", ru: "Числа до 1 миллиона", en: "Numbers up to 1 million" }, page: 4 },
        { title: { uz: "10 milliongacha boʻlgan sonlar", ru: "Числа до 10 миллионов", en: "Numbers up to 10 million" }, page: 8 },
        problem(12),
      ],
    },
    {
      title: { uz: "Sonlar ustida toʻrt amal", ru: "Четыре действия над числами", en: "Four operations on numbers" },
      page: 13,
      lessons: [
        { title: { uz: "Sonni 10, 100 va 1000 ga koʻpaytirish", ru: "Умножение числа на 10, 100 и 1000", en: "Multiplying by 10, 100 and 1000" }, page: 14 },
        { title: { uz: "Sonni oʻnlik, yuzlik va mingliklarga koʻpaytirish", ru: "Умножение числа на десятки, сотни и тысячи", en: "Multiplying by tens, hundreds and thousands" }, page: 19 },
        { title: { uz: "Sonni 10, 100 va 1000 ga boʻlish", ru: "Деление числа на 10, 100 и 1000", en: "Dividing by 10, 100 and 1000" }, page: 21 },
        { title: { uz: "Sonni oʻnlik, yuzlik va mingliklarga boʻlish", ru: "Деление числа на десятки, сотни и тысячи", en: "Dividing by tens, hundreds and thousands" }, page: 26 },
        { title: { uz: "Qavssiz ifodalarda amallarni bajarish tartibi", ru: "Порядок действий в выражениях без скобок", en: "Order of operations without brackets" }, page: 29 },
        { title: { uz: "Qavsli ifodalarda amallarni bajarish tartibi", ru: "Порядок действий в выражениях со скобками", en: "Order of operations with brackets" }, page: 37 },
        wordProblems(39),
        problem(44),
      ],
    },
    {
      title: { uz: "Oddiy kasrlar", ru: "Обыкновенные дроби", en: "Common fractions" },
      page: 45,
      lessons: [
        { title: { uz: "Sonlarni boʻlishni kasr koʻrinishida ifodalash", ru: "Запись деления чисел в виде дроби", en: "Writing division as a fraction" }, page: 46 },
        { title: { uz: "Oddiy kasrni oʻnli kasrga aylantirish", ru: "Перевод обыкновенной дроби в десятичную", en: "Converting a common fraction to a decimal" }, page: 52 },
        review(56),
        { title: { uz: "Aralash sonlarni qoʻshish va ayirish", ru: "Сложение и вычитание смешанных чисел", en: "Adding and subtracting mixed numbers" }, page: 58 },
        review(64),
        { title: { uz: "Toʻgʻri kasrni natural songa koʻpaytirish", ru: "Умножение правильной дроби на натуральное число", en: "Multiplying a proper fraction by a natural number" }, page: 65 },
        { title: { uz: "Notoʻgʻri kasrni natural songa koʻpaytirish", ru: "Умножение неправильной дроби на натуральное число", en: "Multiplying an improper fraction by a natural number" }, page: 69 },
        { title: { uz: "Ikkita toʻgʻri kasrni koʻpaytirish", ru: "Умножение двух правильных дробей", en: "Multiplying two proper fractions" }, page: 70 },
        { title: { uz: "Toʻgʻri va notoʻgʻri kasrlarni koʻpaytirish", ru: "Умножение правильной и неправильной дробей", en: "Multiplying proper and improper fractions" }, page: 75 },
        { title: { uz: "Ikkita notoʻgʻri kasrni koʻpaytirish", ru: "Умножение двух неправильных дробей", en: "Multiplying two improper fractions" }, page: 76 },
        { title: { uz: "Aralash sonlarni natural songa koʻpaytirish", ru: "Умножение смешанного числа на натуральное число", en: "Multiplying a mixed number by a natural number" }, page: 79 },
        { title: { uz: "Qolgan qismning qismi", ru: "Часть от оставшейся части", en: "A part of the remainder" }, page: 82 },
        wordProblems(83),
        problem(88),
      ],
    },
  ],
};

export const gradesWithTopics = Object.keys(gradeTopics).map(Number);

/** A topic of a grade by its URL slug. */
export const findTopic = (grade: number, slug: string) =>
  gradeTopics[grade]?.flatMap((c) => c.lessons).find((l) => l.slug === slug);
