"use client";

import type { Locale } from "@/i18n/config";
import { LessonPlayer, type LessonLabels, type LessonStep } from "@/components/lesson/lesson-player";
import { GroupStep } from "@/components/lesson/steps/group-step";
import { BuildStep } from "@/components/lesson/steps/build-step";
import { StackStep } from "@/components/lesson/steps/stack-step";
import { DigitsStep } from "@/components/lesson/steps/digits-step";
import { WordsStep } from "@/components/lesson/steps/words-step";
import { OrderStep } from "@/components/lesson/steps/order-step";
import { SequenceStep } from "@/components/lesson/steps/sequence-step";
import { RoundStep } from "@/components/lesson/steps/round-step";
import { bookDeep } from "@/components/lesson/places";

/*
 * 5-sinf · 1-bob · "Eslang" — 100 000 gacha boʻlgan sonlar.
 * Follows the textbook ("AHA! Matematika", 5-sinf, 1-qism) pages 2–3, task by task,
 * then sends the learner to workbook tasks 1–4.
 */

const NUMBER = 53462;
const ORDER = [43029, 43209, 43092];
const SEQUENCE = [74395, 73395, 72395, 71395, 70395];
const ROUND = [2085, 15562, 192759];

const copy = {
  uz: {
    eyebrow: "Eslang",
    title: "100 000 gacha boʻlgan sonlar",
    t1: { title: "100 mingni hosil qiling", hint: "Tangalarni qutiga torting yoki ustiga bosing.", success: "10 ta oʻn ming = 100 ming", unit: "{n} ming" },
    t2a: { title: "53 462 sonini yasang", hint: "Har bir xonaga kerakli miqdorda tanga qoʻshing.", success: "5 ta oʻn ming, 3 ta ming, 4 ta yuz, 6 ta oʻn va 2 ta bir.", built: "Siz yasagan son:" },
    t2b: { title: "Xona birliklarini birlashtiring", hint: "Yonib turgan kartani bosing — u natija qatoriga tushadi.", success: "50 000 + 3000 + 400 + 60 + 2 = 53 462" },
    t2c: { title: "Har bir raqam qaysi xonada?", hint: "Raqamlarni birma-bir bosing.", success: "Har bir raqamning xonasi va qiymatini bilasiz." },
    t2d: {
      title: "Sonni soʻzlar bilan yozing", hint: "Soʻzlarni toʻgʻri tartibda bosing.", success: "ellik uch ming toʻrt yuz oltmish ikki",
      words: ["ellik", "uch", "ming", "toʻrt", "yuz", "oltmish", "ikki"], order: [5, 2, 0, 6, 3, 1, 4],
      labels: { digits: "Raqamlar bilan:", words: "Soʻzlar bilan:", fail: "Sonni chapdan oʻngga oʻqing: avval minglar, keyin qolgani." },
    },
    t3: {
      title: "43 029, 43 209 va 43 092 sonlarini oʻsish tartibida joylashtiring.", hint: "Eng kichik sondan boshlab bosing.", success: "43 029 < 43 092 < 43 209",
      labels: { smallest: "eng kichik", largest: "eng katta", order: "oʻsish tartibi", fail: "Xonama-xona solishtiring: sariq ustunga qarang." },
    },
    t4: {
      title: "Sonli ketma-ketlikning keyingi hadini toping.", hint: "Ketma-ketlik qanday qonuniyat asosida tuzilgan?", success: "Ketma-ketlikning keyingi hadi 69 395 ga teng.",
      labels: { ruleTitle: "Qonuniyat:", rule: "keyingi hadni topish uchun oldingisidan 1000 ni ayiring.", fail: "Qaysi xona oʻzgaryapti? Minglar xonasiga qarang." },
    },
    t5: {
      title: "Quyidagi sonlarni yaxlitlang.", hint: "Son chiziqqa qarang va eng yaqin sonni tanlang.", success: "Barcha sonlar toʻgʻri yaxlitlandi.",
      labels: { number: "Son", nearest: "Eng yaqin", columns: ["Oʻnliklargacha", "Yuzliklargacha", "Mingliklargacha"], fail: "Keyingi raqamga qarang: 5 yoki undan katta boʻlsa — yuqoriga, kichik boʻlsa — pastga.", up: "yuqoriga", down: "pastga" },
    },
  },
  ru: {
    eyebrow: "Вспомните",
    title: "Числа до 100 000",
    t1: { title: "Получите 100 тысяч", hint: "Перетащите монеты в коробку или нажмите на них.", success: "10 десятков тысяч = 100 тысяч", unit: "{n} тысяч" },
    t2a: { title: "Составьте число 53 462", hint: "Добавьте в каждый разряд нужное количество монет.", success: "5 десятков тысяч, 3 тысячи, 4 сотни, 6 десятков и 2 единицы.", built: "Вы составили:" },
    t2b: { title: "Соедините разрядные слагаемые", hint: "Нажмите на мигающую карточку — она встанет в строку ответа.", success: "50 000 + 3000 + 400 + 60 + 2 = 53 462" },
    t2c: { title: "В каком разряде каждая цифра?", hint: "Нажмите на цифры по очереди.", success: "Вы знаете разряд и значение каждой цифры." },
    t2d: {
      title: "Запишите число словами", hint: "Нажимайте на слова в правильном порядке.", success: "пятьдесят три тысячи четыреста шестьдесят два",
      words: ["пятьдесят", "три", "тысячи", "четыреста", "шестьдесят", "два"], order: [3, 0, 5, 2, 4, 1],
      labels: { digits: "Цифрами:", words: "Словами:", fail: "Читайте число слева направо: сначала тысячи, потом остальное." },
    },
    t3: {
      title: "Расположите числа 43 029, 43 209 и 43 092 в порядке возрастания.", hint: "Начните с наименьшего числа.", success: "43 029 < 43 092 < 43 209",
      labels: { smallest: "наименьшее", largest: "наибольшее", order: "порядок возрастания", fail: "Сравнивайте по разрядам: посмотрите на жёлтый столбец." },
    },
    t4: {
      title: "Найдите следующий член числовой последовательности.", hint: "По какому правилу составлена последовательность?", success: "Следующий член последовательности — 69 395.",
      labels: { ruleTitle: "Правило:", rule: "чтобы найти следующий член, из предыдущего вычитают 1000.", fail: "Какой разряд меняется? Посмотрите на тысячи." },
    },
    t5: {
      title: "Округлите числа.", hint: "Посмотрите на числовую прямую и выберите ближайшее число.", success: "Все числа округлены верно.",
      labels: { number: "Число", nearest: "Ближайшее", columns: ["До десятков", "До сотен", "До тысяч"], fail: "Смотрите на следующую цифру: 5 и больше — вверх, меньше — вниз.", up: "вверх", down: "вниз" },
    },
  },
  en: {
    eyebrow: "Recall",
    title: "Numbers up to 100,000",
    t1: { title: "Make 100 thousand", hint: "Drag the coins into the box or tap them.", success: "10 ten-thousands = 100 thousand", unit: "{n} thousand" },
    t2a: { title: "Build the number 53,462", hint: "Add the right number of coins to each place.", success: "5 ten-thousands, 3 thousands, 4 hundreds, 6 tens and 2 ones.", built: "You built:" },
    t2b: { title: "Combine the place values", hint: "Tap the glowing card — it moves into the answer row.", success: "50,000 + 3,000 + 400 + 60 + 2 = 53,462" },
    t2c: { title: "Which place is each digit in?", hint: "Tap the digits one by one.", success: "You know the place and value of every digit." },
    t2d: {
      title: "Write the number in words", hint: "Tap the words in the right order.", success: "fifty-three thousand four hundred sixty-two",
      words: ["fifty-three", "thousand", "four", "hundred", "sixty-two"], order: [3, 0, 4, 1, 2],
      labels: { digits: "In digits:", words: "In words:", fail: "Read from left to right: thousands first, then the rest." },
    },
    t3: {
      title: "Put 43,029, 43,209 and 43,092 in increasing order.", hint: "Start with the smallest number.", success: "43,029 < 43,092 < 43,209",
      labels: { smallest: "smallest", largest: "largest", order: "increasing order", fail: "Compare place by place — look at the yellow column." },
    },
    t4: {
      title: "Find the next term of the sequence.", hint: "What rule is the sequence built on?", success: "The next term is 69,395.",
      labels: { ruleTitle: "Rule:", rule: "to get the next term, subtract 1,000 from the previous one.", fail: "Which place is changing? Look at the thousands." },
    },
    t5: {
      title: "Round the numbers.", hint: "Look at the number line and choose the nearest number.", success: "Every number is rounded correctly.",
      labels: { number: "Number", nearest: "Nearest", columns: ["To tens", "To hundreds", "To thousands"], fail: "Look at the next digit: 5 or more rounds up, less rounds down.", up: "up", down: "down" },
    },
  },
} satisfies Record<Locale, unknown>;

export function Recall100000({
  locale,
  backHref,
  labels,
}: {
  locale: Locale;
  backHref: string;
  labels: LessonLabels;
}) {
  const c = bookDeep(copy[locale]);

  const steps: LessonStep[] = [
    { task: 1, ...c.t1, render: (api) => <GroupStep exp={4} locale={locale} unit={c.t1.unit} api={api} /> },
    { task: 2, ...c.t2a, render: (api) => <BuildStep target={NUMBER} locale={locale} built={c.t2a.built} api={api} /> },
    { task: 2, ...c.t2b, render: (api) => <StackStep target={NUMBER} locale={locale} api={api} /> },
    { task: 2, ...c.t2c, render: (api) => <DigitsStep target={NUMBER} locale={locale} api={api} /> },
    {
      task: 2,
      ...c.t2d,
      render: (api) => (
        <WordsStep target={NUMBER} locale={locale} words={c.t2d.words} order={c.t2d.order} labels={c.t2d.labels} api={api} />
      ),
    },
    { task: 3, ...c.t3, render: (api) => <OrderStep numbers={ORDER} locale={locale} labels={c.t3.labels} api={api} /> },
    {
      task: 4,
      ...c.t4,
      render: (api) => (
        <SequenceStep
          terms={SEQUENCE}
          answer={69395}
          options={[60395, 69395, 70385]}
          exp={3}
          locale={locale}
          labels={c.t4.labels}
          api={api}
        />
      ),
    },
    {
      task: 5,
      ...c.t5,
      render: (api) => <RoundStep numbers={ROUND} steps={[10, 100, 1000]} locale={locale} labels={c.t5.labels} api={api} />,
    },
  ];

  return (
    <LessonPlayer
      eyebrow={c.eyebrow}
      title={c.title}
      bookPages="2–3"
      workbook="1–4"
      steps={steps}
      labels={labels}
      backHref={backHref}
    />
  );
}
