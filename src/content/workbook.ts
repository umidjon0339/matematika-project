import type { Localized } from "@/i18n/config";

/**
 * Workbook ("Mashq daftari") exercises per topic, keyed "<grade>/<topic slug>".
 * Follows the state workbook "AHA! Matematika", 5-sinf, 1-qism; `page` is the
 * workbook page.
 */
export type WorkbookExercise = { n: number; page: number; title: Localized };

export const workbook: Record<string, WorkbookExercise[]> = {
  // 5-sinf · 1-bob · Eslang — 100 000 gacha boʻlgan sonlar (workbook pp. 1–4)
  "5/recall-100000": [
    { n: 1, page: 1, title: { uz: "Sonli tugmachalarda ifodalangan sonni yozing.", ru: "Запишите число, показанное фишками.", en: "Write the number shown by the counters." } },
    { n: 2, page: 1, title: { uz: "Sonlarni raqamlar bilan yozing.", ru: "Запишите числа цифрами.", en: "Write the numbers in digits." } },
    { n: 3, page: 2, title: { uz: "Sonlarni soʻzlar bilan yozing.", ru: "Запишите числа словами.", en: "Write the numbers in words." } },
    { n: 4, page: 2, title: { uz: "Sondagi har bir raqamning u turgan xonaga mos qiymatini yozing.", ru: "Запишите значение каждой цифры числа по её разряду.", en: "Write the value of each digit by its place." } },
    { n: 5, page: 2, title: { uz: "87 064 sonidagi raqamlar nimani bildiradi?", ru: "Что обозначают цифры в числе 87 064?", en: "What do the digits in 87,064 stand for?" } },
    { n: 6, page: 3, title: { uz: "92 358 sonidagi raqamlar qaysi xonada joylashgan?", ru: "В каком разряде стоят цифры числа 92 358?", en: "Which place are the digits of 92,358 in?" } },
    { n: 7, page: 3, title: { uz: "Tushirib qoldirilgan sonni yozing.", ru: "Запишите пропущенное число.", en: "Write the missing number." } },
    { n: 8, page: 3, title: { uz: "Sonlarni taqqoslab, tartib bilan yozing.", ru: "Сравните числа и запишите их по порядку.", en: "Compare the numbers and put them in order." } },
    { n: 9, page: 3, title: { uz: "Sonlar oʻqida A, B, C va D ga mos sonlarni toping.", ru: "Найдите числа, отмеченные на числовой прямой буквами A, B, C и D.", en: "Find the numbers at A, B, C and D on the number line." } },
    { n: 10, page: 4, title: { uz: "Tushirib qoldirilgan sonlarni toping va qonuniyatni yozing.", ru: "Найдите пропущенные числа и запишите правило.", en: "Find the missing numbers and write the rule." } },
    { n: 11, page: 4, title: { uz: "Quyidagi sonlarni yaxlitlang.", ru: "Округлите числа.", en: "Round the numbers." } },
  ],
};

export const workbookKey = (grade: number, slug: string) => `${grade}/${slug}`;

export const workbookFor = (grade: number, slug: string) => workbook[workbookKey(grade, slug)];

export const workbookExercise = (grade: number, slug: string, n: number) =>
  workbookFor(grade, slug)?.find((e) => e.n === n);
