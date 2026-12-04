import { choices, deliveryOf, int, pick, shuffle, type Ctx, type Question, type Skill } from "../core";

/* Chapter 3 — common fractions. */

type F = { p: number; q: number };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const reduce = ({ p, q }: F): F => {
  const g = gcd(p, q) || 1;
  return { p: p / g, q: q / g };
};
const raw = (p: number, q: number) => `{${p}/${q}}`;
const mixedText = (w: number, p: number, q: number) => (p ? `${w ? w : ""}{${p}/${q}}` : String(w));
/** In lowest terms, with the whole part taken out. */
const nice = (f: F) => {
  const { p, q } = reduce(f);
  return mixedText(Math.floor(p / q), p % q, q);
};

/** A proper fraction in lowest terms. */
const proper = (max = 9): F => {
  for (;;) {
    const q = int(2, max);
    const p = int(1, q - 1);
    if (gcd(p, q) === 1) return { p, q };
  }
};
/** An improper fraction in lowest terms (not a whole number). */
const improper = (max = 7): F => {
  for (;;) {
    const q = int(2, max);
    const p = int(q + 1, q * 3);
    if (gcd(p, q) === 1) return { p, q };
  }
};

const rule = (example: string, text: string) => ({ example, text });

/** Balloons: fractions with one shared denominator per wave — only the tops differ. */
const sameDenominator = (c: Ctx) => {
  const q = [5, 7, 9, 11][c.wave % 4];
  const p = int(1, q - 1);
  return { label: raw(p, q), value: p / q };
};

const compareCard = (c: Ctx) =>
  rule("{3/5}  >  {1/5}", c.t("Maxrajlar teng boʻlsa, surati katta kasr kattaroq.", "При равных знаменателях больше та дробь, у которой больше числитель.", "Same bottom number: the bigger top number wins."));

type Sum = { text: string; result: F; wrong: F[]; hint: string; steps: string[] };

const calculate = (c: Ctx) => c.t("Hisoblang", "Вычислите", "Calculate");
const askAnswer = (c: Ctx) => c.t("Javob nechaga teng?", "Чему равен ответ?", "What is the answer?");

function calculation(make: (c: Ctx) => Sum, learn: (c: Ctx) => { example: string; text: string }): Skill {
  const quiz = (c: Ctx): Question => {
    const s = make(c);
    const right = nice(s.result);
    const { p, q } = s.result;
    const near: F[] = [{ p: p + 1, q }, { p, q: q + 1 }, { p: p + q, q }, { p: Math.max(1, p - 1), q }, { p: p + 2, q }];
    // Wrong options never equal the right value, even if written differently.
    const wrong = [...s.wrong, ...shuffle(near)].filter((f) => f.p > 0 && f.q > 0 && f.p * q !== p * f.q).map(nice);
    return {
      kicker: calculate(c),
      show: s.text,
      ask: askAnswer(c),
      hint: s.hint,
      ...choices(right, [...new Set(wrong)].filter((w) => w !== right).slice(0, 3)),
      why: `${s.text} = ${right}`,
      steps: s.steps,
    };
  };
  return {
    learn: (c) => [learn(c), compareCard(c)],
    quiz,
    sort: (c) => {
      const q = quiz(c);
      const right = q.options[q.answer];
      const bins = shuffle([right, ...shuffle(q.options.filter((o) => o !== right)).slice(0, 2)]);
      return { ...deliveryOf(q), context: undefined, bins, answer: bins.indexOf(right) };
    },
    pair: (c) => {
      const s = make(c);
      return [s.text, nice(s.result)];
    },
    ball: sameDenominator,
  };
}

const kindOfFraction = (c: Ctx, f: F) => ({
  context: c.t("Kasrni turiga qarab yetkazing", "Доставьте дробь по её виду", "Sort the fraction by its kind"),
  crate: raw(f.p, f.q),
  ask: c.t("Toʻgʻri kasrmi yoki notoʻgʻri kasr?", "Дробь правильная или неправильная?", "Is it proper or improper?"),
  bins: [c.t("Toʻgʻri kasr", "Правильная", "Proper"), c.t("Notoʻgʻri kasr", "Неправильная", "Improper")],
  answer: f.p < f.q ? 0 : 1,
  why:
    f.p < f.q
      ? c.t(`Surat maxrajdan kichik: ${f.p} < ${f.q}.`, `Числитель меньше знаменателя: ${f.p} < ${f.q}.`, `The numerator is smaller: ${f.p} < ${f.q}.`)
      : c.t(`Surat maxrajdan kichik emas: ${f.p} ≥ ${f.q}.`, `Числитель не меньше знаменателя: ${f.p} ≥ ${f.q}.`, `The numerator is not smaller: ${f.p} ≥ ${f.q}.`),
});

/* ---- division written as a fraction ---- */

export const divisionAsFraction: Skill = (() => {
  const nums = (c: Ctx) => {
    for (;;) {
      const a = int(1, c.by(5, 9, 15));
      const b = int(2, c.by(6, 9, 12));
      if (a % b) return [a, b] as const;
    }
  };
  const quiz = (c: Ctx): Question => {
    const [a, b] = nums(c);
    return {
      kicker: c.t("Boʻlishni kasr bilan yozing", "Запишите деление дробью", "Write the division as a fraction"),
      show: `${a} ${c.div} ${b}`,
      ask: c.t("Qaysi kasrga teng?", "Какой дроби это равно?", "Which fraction is it equal to?"),
      hint: c.t("Boʻlinuvchi — suratda, boʻluvchi — maxrajda.", "Делимое — в числителе, делитель — в знаменателе.", "The dividend goes on top, the divisor at the bottom."),
      ...choices(raw(a, b), [raw(b, a), raw(a, a + b), raw(b - (a % b), b), raw(a + 1, b), raw(a, b + 1)]),
      why: `${a} ${c.div} ${b} = {${a}/${b}}`,
      steps: [c.t(`Surat: ${a}, maxraj: ${b}`, `Числитель: ${a}, знаменатель: ${b}`, `Numerator: ${a}, denominator: ${b}`)],
    };
  };
  return {
    learn: (c) => [
      rule(`3 ${c.div} 4 = {3/4}`, c.t("Boʻlinuvchi tepaga, boʻluvchi pastga yoziladi.", "Делимое пишем сверху, делитель — снизу.", "The first number goes on top, the second below.")),
      compareCard(c),
    ],
    quiz,
    sort: (c) => {
      if (c.level > 1 && Math.random() < 0.5) {
        const [a, b] = nums(c);
        return kindOfFraction(c, { p: a, q: b });
      }
      return deliveryOf(quiz(c));
    },
    pair: (c) => {
      const [a, b] = nums(c);
      return [`${a} ${c.div} ${b}`, raw(a, b)];
    },
    ball: sameDenominator,
  };
})();

/* ---- common fraction → decimal ---- */

export const toDecimal: Skill = (() => {
  const frac = (c: Ctx) => {
    const q = pick(c.by([2, 10], [2, 4, 5, 10], [4, 5, 20, 100]));
    return { p: int(1, q - 1), q };
  };
  const value = (f: F) => Math.round((f.p / f.q) * 1000) / 1000;
  const quiz = (c: Ctx): Question => {
    const f = frac(c);
    const v = value(f);
    const base = f.q <= 10 ? 10 : 100;
    const k = base / f.q;
    return {
      kicker: c.t("Oʻnli kasrga aylantiring", "Переведите в десятичную дробь", "Change to a decimal"),
      show: raw(f.p, f.q),
      ask: c.t("Qaysi oʻnli kasrga teng?", "Какой десятичной дроби равна?", "Which decimal is it equal to?"),
      hint: c.t("Maxrajni 10 yoki 100 ga keltiring.", "Приведите знаменатель к 10 или 100.", "Make the denominator 10 or 100."),
      ...choices(c.dec(v), [v / 10, f.p / 10, (f.p * 10 + f.q) / 100, f.q / 100, v + 0.1, v + 0.05].filter((x) => x > 0).map((x) => c.dec(Math.round(x * 1000) / 1000))),
      why: `{${f.p}/${f.q}} = ${c.dec(v)}`,
      steps: k === 1 ? [`{${f.p}/${f.q}} = ${c.dec(v)}`] : [`{${f.p}/${f.q}} = {${f.p * k}/${base}}`, `{${f.p * k}/${base}} = ${c.dec(v)}`],
    };
  };
  return {
    learn: (c) => [
      rule(`{3/10} = ${c.dec(0.3)}`, c.t("Oʻndan uch — verguldan keyin 3.", "Три десятых — 3 после запятой.", "Three tenths: 3 after the point.")),
      rule(`{1/2} = {5/10} = ${c.dec(0.5)}`, c.t("Avval maxrajni 10 ga keltiramiz.", "Сначала приводим знаменатель к 10.", "First make the bottom number 10.")),
    ],
    quiz,
    sort: (c) => deliveryOf(quiz(c)),
    pair: (c) => {
      const f = frac(c);
      return [raw(f.p, f.q), c.dec(value(f))];
    },
    ball: (c) => {
      const v = int(1, c.by(9, 19, 39)) / 10;
      return { label: c.dec(v), value: v };
    },
  };
})();

/* ---- mixed numbers: adding and subtracting (same denominator) ---- */

export const mixedAddSubtract = calculation((c) => {
  const q = int(3, c.by(5, 7, 11));
  const minus = c.level > 1 && Math.random() < 0.5;
  let a = { w: int(1, c.by(2, 3, 6)), p: int(1, q - 1) };
  let b = { w: int(1, c.by(2, 3, 5)), p: int(1, q - 1) };
  const total = (x: typeof a) => x.w * q + x.p;
  if (minus && total(a) < total(b)) [a, b] = [b, a];
  if (minus && total(a) === total(b)) a = { ...a, w: a.w + 1 };
  const p = minus ? total(a) - total(b) : total(a) + total(b);
  const op = minus ? "−" : "+";
  return {
    text: `${mixedText(a.w, a.p, q)} ${op} ${mixedText(b.w, b.p, q)}`,
    result: { p, q },
    wrong: [{ p: p + q, q }, { p: Math.abs(p - q), q }, { p: minus ? (a.w - b.w) * q + Math.abs(a.p - b.p) : p, q: minus ? q : q * 2 }],
    hint: c.t("Butunlarni butunlar bilan, kasrlarni kasrlar bilan hisoblang.", "Считайте целые части с целыми, дроби с дробями.", "Work with the whole parts and the fraction parts separately."),
    steps: [
      `${mixedText(a.w, a.p, q)} = {${total(a)}/${q}},  ${mixedText(b.w, b.p, q)} = {${total(b)}/${q}}`,
      `{${total(a)}/${q}} ${op} {${total(b)}/${q}} = {${p}/${q}}`,
      `{${p}/${q}} = ${nice({ p, q })}`,
    ],
  };
}, (c) => rule("1{1/5} + 2{2/5} = 3{3/5}", c.t("Butunni butunga, kasrni kasrga qoʻshamiz.", "Целое складываем с целым, дробь — с дробью.", "Add wholes to wholes and fractions to fractions.")));

/* ---- multiplication ---- */

const naturalCard = (c: Ctx) =>
  rule("{2/7} × 3 = {6/7}", c.t("Faqat suratni koʻpaytiramiz, maxraj oʻzgarmaydi.", "Умножаем только числитель, знаменатель не меняется.", "Multiply only the top; the bottom stays."));
const productCard = (c: Ctx) =>
  rule("{1/2} × {3/4} = {3/8}", c.t("Tepani tepaga, pastni pastga koʻpaytiramiz.", "Верх умножаем на верх, низ — на низ.", "Multiply top by top and bottom by bottom."));

const timesNatural = (frac: (c: Ctx) => F) =>
  calculation((c) => {
    const f = frac(c);
    const k = int(2, c.by(3, 5, 9));
    const p = f.p * k;
    return {
      text: `{${f.p}/${f.q}} × ${k}`,
      result: { p, q: f.q },
      wrong: [{ p, q: f.q * k }, { p: f.p, q: f.q * k }, { p: f.p + k, q: f.q }],
      hint: c.t("Suratni natural songa koʻpaytiring, maxraj oʻzgarmaydi.", "Умножьте числитель на число, знаменатель не меняется.", "Multiply the numerator by the number; the denominator stays."),
      steps: [`{${f.p} × ${k}/${f.q}} = {${p}/${f.q}}`, `{${p}/${f.q}} = ${nice({ p, q: f.q })}`],
    };
  }, naturalCard);

const product = (first: (c: Ctx) => F, second: (c: Ctx) => F) =>
  calculation((c) => {
    const a = first(c);
    const b = second(c);
    const r = { p: a.p * b.p, q: a.q * b.q };
    return {
      text: `{${a.p}/${a.q}} × {${b.p}/${b.q}}`,
      result: r,
      wrong: [{ p: a.p + b.p, q: a.q + b.q }, { p: a.p * b.q, q: a.q * b.p }, { p: r.p, q: Math.max(a.q, b.q) }],
      hint: c.t("Suratni suratga, maxrajni maxrajga koʻpaytiring.", "Числитель умножьте на числитель, знаменатель — на знаменатель.", "Multiply top by top and bottom by bottom."),
      steps: [`{${a.p} × ${b.p}/${a.q} × ${b.q}} = {${r.p}/${r.q}}`, `{${r.p}/${r.q}} = ${nice(r)}`],
    };
  }, productCard);

/** Calculation skill whose delivery rounds also sort fractions by kind. */
const withKinds = (s: Skill): Skill => ({
  ...s,
  sort: (c) => (Math.random() < 0.25 ? kindOfFraction(c, Math.random() < 0.5 ? proper() : improper()) : s.sort(c)),
});

const small = (c: Ctx) => proper(c.by(4, 5, 7));
const big = (c: Ctx) => improper(c.by(3, 4, 5));

export const properTimesNatural = withKinds(timesNatural(small));
export const improperTimesNatural = withKinds(timesNatural(big));
export const properTimesProper = product(small, small);
export const properTimesImproper = withKinds(product(small, big));
export const improperTimesImproper = product(big, big);

export const mixedTimesNatural = calculation((c) => {
  const f = proper(c.by(4, 5, 7));
  const w = int(1, c.by(2, 3, 4));
  const k = int(2, c.by(3, 4, 5));
  const top = w * f.q + f.p;
  return {
    text: `${mixedText(w, f.p, f.q)} × ${k}`,
    result: { p: top * k, q: f.q },
    wrong: [{ p: w * k * f.q + f.p, q: f.q }, { p: w * f.q + f.p * k, q: f.q }, { p: top * k, q: f.q * k }],
    hint: c.t("Avval aralash sonni notoʻgʻri kasrga aylantiring.", "Сначала переведите смешанное число в неправильную дробь.", "First change the mixed number into an improper fraction."),
    steps: [`${mixedText(w, f.p, f.q)} = {${top}/${f.q}}`, `{${top}/${f.q}} × ${k} = {${top * k}/${f.q}}`, `{${top * k}/${f.q}} = ${nice({ p: top * k, q: f.q })}`],
  };
}, (c) => rule("1{1/3} = {4/3}", c.t("Avval aralash sonni notoʻgʻri kasrga aylantiramiz: 1 × 3 + 1 = 4.", "Сначала переводим в неправильную дробь: 1 × 3 + 1 = 4.", "First make an improper fraction: 1 × 3 + 1 = 4.")));

/* ---- word problems on parts ---- */

function story(make: (c: Ctx) => { text: string; value: number; steps: string[]; wrong: number[] }, base: Skill): Skill {
  const quiz = (c: Ctx): Question => {
    const s = make(c);
    return {
      kicker: c.t("Masala", "Задача", "Word problem"),
      show: s.text,
      ask: askAnswer(c),
      hint: c.t("Butunni maxrajga boʻling, suratga koʻpaytiring.", "Разделите целое на знаменатель и умножьте на числитель.", "Divide the whole by the denominator, then multiply by the numerator."),
      ...choices(c.n(s.value), [...new Set([...s.wrong, s.value + 2, s.value + 5, s.value + 10])].filter((w) => w >= 0 && Number.isInteger(w) && w !== s.value).slice(0, 3).map(c.n)),
      why: s.steps[s.steps.length - 1],
      steps: s.steps,
    };
  };
  const learn: Skill["learn"] = (c) => [
    rule(`{2/3} × 12 → 12 ${c.div} 3 × 2 = 8`, c.t("Butunni pastki songa boʻlamiz, tepadagisiga koʻpaytiramiz.", "Целое делим на знаменатель и умножаем на числитель.", "Divide the whole by the bottom, multiply by the top.")),
  ];
  return { learn, quiz, sort: (c) => deliveryOf(quiz(c)), pair: base.pair, ball: base.ball };
}

export const partOfRemainder = story((c) => {
  const a = proper(c.by(3, 4, 5));
  const b = proper(c.by(3, 4, 5));
  const total = a.q * b.q * int(2, c.by(2, 3, 5));
  const first = (total / a.q) * a.p;
  const left = total - first;
  const second = (left / b.q) * b.p;
  return {
    text: c.t(
      `Kitobda ${total} bet bor. Birinchi kuni {${a.p}/${a.q}} qismi, ikkinchi kuni qolganining {${b.p}/${b.q}} qismi oʻqildi. Ikkinchi kuni necha bet oʻqilgan?`,
      `В книге ${total} страниц. В первый день прочитали {${a.p}/${a.q}} книги, во второй — {${b.p}/${b.q}} остатка. Сколько страниц прочитали во второй день?`,
      `A book has ${total} pages. {${a.p}/${a.q}} was read on day one, then {${b.p}/${b.q}} of the rest on day two. How many pages were read on day two?`,
    ),
    value: second,
    wrong: [(total / b.q) * b.p, first, left, left - second],
    steps: [
      `${total} ${c.div} ${a.q} × ${a.p} = ${first}`,
      `${total} − ${first} = ${left}`,
      `${left} ${c.div} ${b.q} × ${b.p} = ${second}`,
    ],
  };
}, properTimesProper);

export const fractionStories = story((c) => {
  const f = proper(c.by(4, 5, 8));
  const total = f.q * int(2, c.by(4, 6, 10));
  const part = (total / f.q) * f.p;
  const rest = Math.random() < 0.5;
  return {
    text: rest
      ? c.t(`Sinfda ${total} ta oʻquvchi bor. Ularning {${f.p}/${f.q}} qismi qizlar. Oʻgʻil bolalar nechta?`, `В классе ${total} учеников. {${f.p}/${f.q}} из них — девочки. Сколько мальчиков?`, `A class has ${total} pupils. {${f.p}/${f.q}} of them are girls. How many are boys?`)
      : c.t(`Savatda ${total} ta olma bor edi. Ularning {${f.p}/${f.q}} qismi yeyildi. Nechta olma yeyildi?`, `В корзине было ${total} яблок. Съели {${f.p}/${f.q}} всех яблок. Сколько яблок съели?`, `A basket had ${total} apples. {${f.p}/${f.q}} of them were eaten. How many apples were eaten?`),
    value: rest ? total - part : part,
    wrong: [rest ? part : total - part, total / f.q, total - f.p],
    steps: [`${total} ${c.div} ${f.q} × ${f.p} = ${part}`, ...(rest ? [`${total} − ${part} = ${total - part}`] : [])],
  };
}, properTimesNatural);

/** Chapter 3 problem task: which number makes the equality true? */
export const fractionPuzzles: Skill = (() => {
  const base = story((c) => {
    const f = proper(c.by(4, 5, 8));
    const k = int(2, c.by(4, 6, 10));
    return {
      text: c.t(`Sonning {${f.p}/${f.q}} qismi ${f.p * k} ga teng. Shu sonni toping.`, `{${f.p}/${f.q}} числа равны ${f.p * k}. Найдите это число.`, `{${f.p}/${f.q}} of a number is ${f.p * k}. Find the number.`),
      value: f.q * k,
      wrong: [f.p * k * f.q, f.p * k, k],
      steps: [`${f.p * k} ${c.div} ${f.p} = ${k}`, `${k} × ${f.q} = ${f.q * k}`],
    };
  }, mixedTimesNatural);
  return {
    ...base,
    learn: (c) => [rule("{1/3} → 4,  {3/3} → 12", c.t("Uchdan biri 4 boʻlsa, butun son 4 × 3 = 12.", "Если треть равна 4, всё число 4 × 3 = 12.", "If one third is 4, the whole is 4 × 3 = 12."))],
    quiz: (c) => ({
      ...base.quiz(c),
      kicker: c.t("Oʻylab koʻring", "Подумайте", "Think it over"),
      hint: c.t("Avval bitta ulushni toping.", "Сначала найдите одну долю.", "Find one part first."),
    }),
  };
})();
