"use client";

import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { LessonPlayer, type LessonLabels, type LessonStep } from "@/components/lesson/lesson-player";
import { FillStep } from "@/components/lesson/steps/fill-step";
import { ChoiceStep } from "@/components/lesson/steps/choice-step";
import { WordsStep } from "@/components/lesson/steps/words-step";
import { OrderStep } from "@/components/lesson/steps/order-step";
import { RoundStep } from "@/components/lesson/steps/round-step";
import { CounterBoard, DigitTiles, LetterBadge, NumberLine } from "@/components/lesson/figures";
import { book, bookDeep, digitsOf, formatNumber, places } from "@/components/lesson/places";
import { workbookExercise } from "@/content/workbook";

/*
 * Mashq daftari, 5-sinf, 1-qism · 1-bob · "Eslang" — 100 000 gacha boʻlgan sonlar.
 * Workbook pages 1–4, exercises 1–11, with the workbook's own numbers.
 */

const parts = ["a", "b", "c", "d"];

/** A fixed, non-trivial shuffle (same on server and client). */
function shuffled(len: number) {
  const k = [3, 5, 2, 7].find((x) => gcd(x, len) === 1) ?? 1;
  return Array.from({ length: len }, (_, i) => (i * k + 1) % len);
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

const copy = {
  uz: {
    eyebrow: "Mashq daftari · Eslang",
    source: "Mashq daftari · {p}-bet",
    back: "Topshiriqlarga qaytish",
    write: "Javobni yozing va «Tekshirish»ni bosing.",
    right: "Javob toʻgʻri.",
    ex1: { suffix: "soni", fail: "Har bir ustundagi tugmachalarni sanang. Tugmachasi yoʻq xonaga 0 yozing.", hint: "Tugmachalarni sanang va sonni yozing." },
    ex2: { words: ["yigirma toʻrt ming bir yuz oʻn olti", "oltmish toʻqqiz ming besh", "yuz ming"], fail: "Avval minglarni, keyin yuzlar, oʻnlar va birlarni yozing. Boʻsh xonaga 0 qoʻying." },
    ex3: {
      hint: "Soʻzlarni toʻgʻri tartibda bosing.",
      lists: [
        ["yigirma", "olti", "ming", "uch", "yuz", "ellik", "toʻrt"],
        ["yetmish", "toʻrt", "ming", "toʻqqiz", "yuz", "qirq"],
        ["sakson", "sakkiz", "ming", "toʻrt", "yuz", "besh"],
        ["toʻqson", "ming", "oltmish", "toʻqqiz"],
      ],
      labels: { digits: "Raqamlar bilan:", words: "Soʻzlar bilan:", fail: "Sonni chapdan oʻngga oʻqing: avval minglar, keyin qolgani." },
    },
    ex4: { fail: "Raqam qiymati = raqam × xona birligi. Masalan, oʻn minglardagi 7 → 70 000." },
    ex5: { pre: (d: number) => `${d} raqami`, post: "(soni)ni bildiradi.", fail: "Raqam qaysi xonada turibdi? Masalan, minglardagi 7 → 7000." },
    ex6: { q: (d: number) => `${d} raqami qaysi xonada joylashgan?`, hint: "Xonani tanlang.", fail: "Xonalarni oʻngdan chapga sanang: birlar, oʻnlar, yuzlar, minglar, oʻn minglar." },
    ex7: { fail: "Sonni xona qoʻshiluvchilariga ajrating: qaysi xona yetishmayapti?" },
    ex8: {
      asc: { title: "Sonlarni oʻsib borish tartibida joylashtiring.", hint: "Eng kichik sondan boshlab bosing.", order: "oʻsish tartibi" },
      desc: { title: "Sonlarni kamayib borish tartibida joylashtiring.", hint: "Eng katta sondan boshlab bosing.", order: "kamayish tartibi" },
      smallest: "eng kichik",
      largest: "eng katta",
      fail: "Xonama-xona solishtiring: sariq ustunga qarang.",
    },
    ex9: { fail: "Katta chiziqlar orasi 5000, kichik chiziqlar orasi 1000. Chiziqlarni sanang." },
    ex10: {
      hint: "Tushirib qoldirilgan sonlarni yozing.",
      fail: "Qoʻshni sonlar qanchaga farq qiladi? Qaysi xona oʻzgaryapti?",
      ruleTitle: "Qonuniyatni tanlang.",
      ruleHint: "Ketma-ketlik qanday tuzilgan?",
      rule: (n: number, more: boolean) => `Har bir son oldingisidan ${n} ga ${more ? "katta" : "kichik"}.`,
    },
    ex11: {
      labels: { number: "Son", nearest: "Eng yaqin", columns: ["Oʻnlar xonasigacha", "Yuzlar xonasigacha", "Minglar xonasigacha"], fail: "Keyingi raqamga qarang: 5 yoki undan katta boʻlsa — yuqoriga, kichik boʻlsa — pastga.", up: "yuqoriga", down: "pastga" },
      hint: "Son chiziqqa qarang va eng yaqin sonni tanlang.",
    },
  },
  ru: {
    eyebrow: "Рабочая тетрадь · Вспомните",
    source: "Рабочая тетрадь · с. {p}",
    back: "К заданиям",
    write: "Запишите ответ и нажмите «Проверить».",
    right: "Ответ верный.",
    ex1: { suffix: "", fail: "Посчитайте фишки в каждом столбце. Где фишек нет — пишите 0.", hint: "Посчитайте фишки и запишите число." },
    ex2: { words: ["двадцать четыре тысячи сто шестнадцать", "шестьдесят девять тысяч пять", "сто тысяч"], fail: "Сначала запишите тысячи, потом сотни, десятки и единицы. В пустой разряд ставьте 0." },
    ex3: {
      hint: "Нажимайте на слова в правильном порядке.",
      lists: [
        ["двадцать", "шесть", "тысяч", "триста", "пятьдесят", "четыре"],
        ["семьдесят", "четыре", "тысячи", "девятьсот", "сорок"],
        ["восемьдесят", "восемь", "тысяч", "четыреста", "пять"],
        ["девяносто", "тысяч", "шестьдесят", "девять"],
      ],
      labels: { digits: "Цифрами:", words: "Словами:", fail: "Читайте число слева направо: сначала тысячи, потом остальное." },
    },
    ex4: { fail: "Значение цифры = цифра × единица разряда. Например, 7 в десятках тысяч → 70 000." },
    ex5: { pre: (d: number) => `цифра ${d} обозначает`, post: "", fail: "В каком разряде стоит цифра? Например, 7 в разряде тысяч → 7000." },
    ex6: { q: (d: number) => `В каком разряде стоит цифра ${d}?`, hint: "Выберите разряд.", fail: "Считайте разряды справа налево: единицы, десятки, сотни, тысячи, десятки тысяч." },
    ex7: { fail: "Разложите число на разрядные слагаемые: какого разряда не хватает?" },
    ex8: {
      asc: { title: "Расположите числа в порядке возрастания.", hint: "Начните с наименьшего числа.", order: "порядок возрастания" },
      desc: { title: "Расположите числа в порядке убывания.", hint: "Начните с наибольшего числа.", order: "порядок убывания" },
      smallest: "наименьшее",
      largest: "наибольшее",
      fail: "Сравнивайте по разрядам: посмотрите на жёлтый столбец.",
    },
    ex9: { fail: "Между большими делениями 5000, между маленькими — 1000. Посчитайте деления." },
    ex10: {
      hint: "Запишите пропущенные числа.",
      fail: "На сколько отличаются соседние числа? Какой разряд меняется?",
      ruleTitle: "Выберите правило.",
      ruleHint: "По какому правилу составлена последовательность?",
      rule: (n: number, more: boolean) => `Каждое число на ${n} ${more ? "больше" : "меньше"} предыдущего.`,
    },
    ex11: {
      labels: { number: "Число", nearest: "Ближайшее", columns: ["До десятков", "До сотен", "До тысяч"], fail: "Смотрите на следующую цифру: 5 и больше — вверх, меньше — вниз.", up: "вверх", down: "вниз" },
      hint: "Посмотрите на числовую прямую и выберите ближайшее число.",
    },
  },
  en: {
    eyebrow: "Workbook · Recall",
    source: "Workbook · p. {p}",
    back: "Back to exercises",
    write: "Write the answer and press “Check”.",
    right: "That’s right.",
    ex1: { suffix: "", fail: "Count the counters in each column. Write 0 where there are none.", hint: "Count the counters and write the number." },
    ex2: { words: ["twenty-four thousand one hundred sixteen", "sixty-nine thousand five", "one hundred thousand"], fail: "Write the thousands first, then hundreds, tens and ones. Put 0 in an empty place." },
    ex3: {
      hint: "Tap the words in the right order.",
      lists: [
        ["twenty-six", "thousand", "three", "hundred", "fifty-four"],
        ["seventy-four", "thousand", "nine", "hundred", "forty"],
        ["eighty-eight", "thousand", "four", "hundred", "five"],
        ["ninety", "thousand", "sixty-nine"],
      ],
      labels: { digits: "In digits:", words: "In words:", fail: "Read from left to right: thousands first, then the rest." },
    },
    ex4: { fail: "Value of a digit = digit × its place. E.g. 7 in the ten-thousands place → 70,000." },
    ex5: { pre: (d: number) => `the digit ${d} stands for`, post: "", fail: "Which place is the digit in? E.g. 7 in the thousands place → 7,000." },
    ex6: { q: (d: number) => `Which place is the digit ${d} in?`, hint: "Choose the place.", fail: "Count places from the right: ones, tens, hundreds, thousands, ten thousands." },
    ex7: { fail: "Split the number into place values: which one is missing?" },
    ex8: {
      asc: { title: "Put the numbers in increasing order.", hint: "Start with the smallest number.", order: "increasing order" },
      desc: { title: "Put the numbers in decreasing order.", hint: "Start with the largest number.", order: "decreasing order" },
      smallest: "smallest",
      largest: "largest",
      fail: "Compare place by place — look at the yellow column.",
    },
    ex9: { fail: "Big marks are 5,000 apart, small marks 1,000. Count the marks." },
    ex10: {
      hint: "Write the missing numbers.",
      fail: "How much do neighbouring numbers differ? Which place changes?",
      ruleTitle: "Choose the rule.",
      ruleHint: "What rule is the sequence built on?",
      rule: (n: number, more: boolean) => `Each number is ${n.toLocaleString("en-US")} ${more ? "more" : "less"} than the previous one.`,
    },
    ex11: {
      labels: { number: "Number", nearest: "Nearest", columns: ["To tens", "To hundreds", "To thousands"], fail: "Look at the next digit: 5 or more rounds up, less rounds down.", up: "up", down: "down" },
      hint: "Look at the number line and choose the nearest number.",
    },
  },
};

/** A digit on its place-coloured tile, for "7 → ___" rows. */
function DigitChip({ digit, exp }: { digit: number; exp: number }) {
  const p = places[exp];
  return (
    <span className={cn("grid size-11 place-items-center rounded-xl text-2xl font-black ring-[2.5px] ring-inset", p.c.tint, p.c.ring, p.c.ink)}>
      {digit}
    </span>
  );
}

function Pill({ children, tone = "sky" }: { children: ReactNode; tone?: "sky" | "pink" }) {
  return (
    <span
      className={cn(
        "rounded-2xl px-4 py-2 text-center font-book text-xl font-black sm:text-2xl",
        tone === "sky" ? "bg-book-sky text-book-sky-ink" : "bg-book-pink text-book-pink-ink",
      )}
    >
      {children}
    </span>
  );
}

export function WorkbookEslang({
  n,
  locale,
  backHref,
  labels,
}: {
  n: number;
  locale: Locale;
  backHref: string;
  labels: LessonLabels;
}) {
  const raw = copy[locale];
  const c = bookDeep({ ...raw }) as typeof raw;
  const ex = workbookExercise(5, "recall-100000", n)!;
  const title = book(ex.title[locale]);
  const f = (v: number) => formatNumber(v, locale);
  const check = labels.check;
  const step = (s: Omit<LessonStep, "task" | "title"> & { title?: string }): LessonStep => ({ task: n, title, ...s });

  let steps: LessonStep[] = [];

  switch (n) {
    case 1: {
      const boards: { counts: number[]; answer: number }[] = [
        { counts: [2, 3, 5, 4, 6], answer: 23546 },
        { counts: [6, 4, 0, 7, 0], answer: 64070 },
      ];
      steps = boards.map((b, i) =>
        step({
          part: parts[i],
          hint: c.ex1.hint,
          success: `${f(b.answer)} — ${c.right.toLowerCase()}`,
          render: (api) => (
            <FillStep
              figure={<CounterBoard counts={b.counts} locale={locale} />}
              items={[{ answer: b.answer, suffix: c.ex1.suffix || undefined }]}
              locale={locale}
              labels={{ check, fail: c.ex1.fail }}
              api={api}
            />
          ),
        }),
      );
      break;
    }
    case 2: {
      const answers = [24116, 69005, 100000];
      steps = answers.map((a, i) =>
        step({
          part: parts[i],
          hint: c.write,
          success: `${c.ex2.words[i]} = ${f(a)}`,
          render: (api) => (
            <FillStep
              figure={<Pill tone="pink">{c.ex2.words[i]}</Pill>}
              items={[{ answer: a }]}
              locale={locale}
              labels={{ check, fail: c.ex2.fail }}
              api={api}
            />
          ),
        }),
      );
      break;
    }
    case 3: {
      const numbers = [26354, 74940, 88405, 90069];
      steps = numbers.map((num, i) =>
        step({
          part: parts[i],
          hint: c.ex3.hint,
          success: c.ex3.lists[i].join(" "),
          render: (api) => (
            <WordsStep
              target={num}
              locale={locale}
              words={c.ex3.lists[i]}
              order={shuffled(c.ex3.lists[i].length)}
              labels={c.ex3.labels}
              api={api}
            />
          ),
        }),
      );
      break;
    }
    case 4: {
      const num = 79482;
      steps = [
        step({
          hint: c.write,
          success: digitsOf(num).map((d) => f(d.digit * places[d.exp].value)).join(" + ") + ` = ${f(num)}`,
          render: (api) => (
            <FillStep
              figure={<DigitTiles value={num} />}
              items={digitsOf(num).map((d) => ({
                prefix: (
                  <>
                    <DigitChip digit={d.digit} exp={d.exp} />
                    <span className="text-ink-3">→</span>
                  </>
                ),
                answer: d.digit * places[d.exp].value,
              }))}
              locale={locale}
              labels={{ check, fail: c.ex4.fail }}
              api={api}
            />
          ),
        }),
      ];
      break;
    }
    case 5: {
      const num = 87064;
      const asks = [
        { digit: 7, answer: 7000 },
        { digit: 6, answer: 60 },
      ];
      steps = [
        step({
          hint: c.write,
          success: asks.map((a) => `${a.digit} → ${f(a.answer)}`).join(", "),
          render: (api) => (
            <FillStep
              figure={<DigitTiles value={num} />}
              items={asks.map((a, i) => ({
                prefix: <span>{`${parts[i]}) ${c.ex5.pre(a.digit)}`}</span>,
                suffix: c.ex5.post ? <span>{c.ex5.post}</span> : undefined,
                answer: a.answer,
              }))}
              locale={locale}
              labels={{ check, fail: c.ex5.fail }}
              api={api}
            />
          ),
        }),
      ];
      break;
    }
    case 6: {
      const num = 92358;
      const options = [4, 3, 2, 1, 0].map((e) => book(places[e].name[locale]).toLocaleLowerCase(locale));
      const asks = [
        { digit: 9, exp: 4 },
        { digit: 3, exp: 2 },
      ];
      steps = asks.map((a, i) =>
        step({
          part: parts[i],
          hint: c.ex6.hint,
          success: `${a.digit} — ${options[4 - a.exp]}`,
          render: (api) => (
            <ChoiceStep
              figure={<DigitTiles value={num} />}
              question={c.ex6.q(a.digit)}
              options={options}
              answer={options[4 - a.exp]}
              fail={c.ex6.fail}
              api={api}
            />
          ),
        }),
      );
      break;
    }
    case 7: {
      steps = [
        step({
          hint: c.write,
          success: `${f(73804)} = ${f(70000)} + ${f(3000)} + 800 + 4 · ${f(85931)} = ${f(80000)} + ${f(5000)} + 900 + 30 + 1`,
          render: (api) => (
            <FillStep
              items={[
                { prefix: <span>{`a) ${f(73804)} = ${f(70000)} +`}</span>, suffix: <span>+ 800 + 4</span>, answer: 3000 },
                { prefix: <span>{`b) ${f(85931)} =`}</span>, suffix: <span>{`+ ${f(5000)} + 900 + 30 + 1`}</span>, answer: 80000 },
              ]}
              locale={locale}
              labels={{ check, fail: c.ex7.fail }}
              api={api}
            />
          ),
        }),
      ];
      break;
    }
    case 8: {
      const sets = [
        { numbers: [72536, 72635, 72356], desc: false },
        { numbers: [64010, 60410, 64100, 60401], desc: true },
      ];
      steps = sets.map((s, i) => {
        const t = s.desc ? c.ex8.desc : c.ex8.asc;
        const sorted = [...s.numbers].sort((a, b) => (s.desc ? b - a : a - b));
        return step({
          part: parts[i],
          title: t.title,
          hint: t.hint,
          success: sorted.map(f).join(s.desc ? " > " : " < "),
          render: (api) => (
            <OrderStep
              numbers={s.numbers}
              descending={s.desc}
              locale={locale}
              labels={{ smallest: c.ex8.smallest, largest: c.ex8.largest, order: t.order, fail: c.ex8.fail }}
              api={api}
            />
          ),
        });
      });
      break;
    }
    case 9: {
      const marks = [
        { letter: "A", value: 33000 },
        { letter: "B", value: 41000 },
        { letter: "C", value: 49000 },
        { letter: "D", value: 54000 },
      ];
      steps = [
        step({
          hint: c.write,
          success: marks.map((m) => `${m.letter} = ${f(m.value)}`).join(", "),
          render: (api) => (
            <FillStep
              figure={<NumberLine from={30000} to={60000} minor={1000} major={5000} label={10000} marks={marks} locale={locale} />}
              items={marks.map((m, i) => ({ prefix: <LetterBadge letter={m.letter} index={i} />, answer: m.value }))}
              layout="grid"
              locale={locale}
              labels={{ check, fail: c.ex9.fail }}
              api={api}
            />
          ),
        }),
      ];
      break;
    }
    case 10: {
      const seqA = [27451, 28451, 29451, 30451, 31451, 32451];
      const seqB = [58350, 58250, 58150, 58050, 57950, 57850];
      // The same four rules are offered for both sequences.
      const rules: [number, boolean][] = [
        [1000, true],
        [100, true],
        [1000, false],
        [100, false],
      ];
      const ruleOptions = (right: [number, boolean]) => ({
        options: rules.map(([step, more]) => c.ex10.rule(step, more)),
        answer: c.ex10.rule(...right),
      });
      const seqPill = (seq: number[]) => (
        <div className="flex flex-wrap justify-center gap-2">
          {seq.map((v) => (
            <span key={v} className="rounded-full bg-book-sky px-3.5 py-1.5 font-book text-lg font-black text-book-sky-ink tabular-nums">
              {f(v)}
            </span>
          ))}
        </div>
      );
      const ruleA = ruleOptions([1000, true]);
      const ruleB = ruleOptions([100, false]);
      steps = [
        step({
          part: "a",
          hint: c.ex10.hint,
          success: seqA.map(f).join(", "),
          render: (api) => (
            <FillStep
              items={[
                { prefix: <span>{`${seqA.slice(0, 4).map(f).join(", ")},`}</span>, suffix: <span>,</span>, answer: seqA[4] },
                { answer: seqA[5] },
              ]}
              layout="inline"
              locale={locale}
              labels={{ check, fail: c.ex10.fail }}
              api={api}
            />
          ),
        }),
        step({
          part: "a",
          title: c.ex10.ruleTitle,
          hint: c.ex10.ruleHint,
          success: ruleA.answer,
          render: (api) => (
            <ChoiceStep figure={seqPill(seqA)} question="" options={ruleA.options} answer={ruleA.answer} fail={c.ex10.fail} api={api} />
          ),
        }),
        step({
          part: "b",
          hint: c.ex10.hint,
          success: seqB.map(f).join(", "),
          render: (api) => (
            <FillStep
              items={[
                { suffix: <span>,</span>, answer: seqB[0] },
                { suffix: <span>{`, ${seqB.slice(2).map(f).join(", ")}`}</span>, answer: seqB[1] },
              ]}
              layout="inline"
              locale={locale}
              labels={{ check, fail: c.ex10.fail }}
              api={api}
            />
          ),
        }),
        step({
          part: "b",
          title: c.ex10.ruleTitle,
          hint: c.ex10.ruleHint,
          success: ruleB.answer,
          render: (api) => (
            <ChoiceStep figure={seqPill(seqB)} question="" options={ruleB.options} answer={ruleB.answer} fail={c.ex10.fail} api={api} />
          ),
        }),
      ];
      break;
    }
    case 11: {
      steps = [
        step({
          hint: c.ex11.hint,
          success: c.right,
          render: (api) => (
            <RoundStep numbers={[3065, 4892, 15104, 37597]} steps={[10, 100, 1000]} locale={locale} labels={c.ex11.labels} api={api} />
          ),
        }),
      ];
      break;
    }
  }

  return (
    <LessonPlayer
      eyebrow={c.eyebrow}
      title={title}
      source={c.source.replace("{p}", String(ex.page))}
      introEmoji="books"
      backLabel={c.back}
      steps={steps}
      labels={labels}
      backHref={backHref}
    />
  );
}
