import { choices, deliveryOf, int, pick, shuffle, type Ctx, type Pair, type Question, type Skill } from "../core";

/* Chapter 2 — multiplying and dividing by round numbers, order of operations. */

const kick = (c: Ctx) => c.t("Hisoblang", "Вычислите", "Calculate");
const ask = (c: Ctx) => c.t("Javob nechaga teng?", "Чему равен ответ?", "What is the answer?");

type Sum = { text: string; value: number; hint: string; steps: string[]; wrong: number[] };

/** A skill built from a single "make me a calculation" function. */
function calculation(make: (c: Ctx) => Sum, learn: Skill["learn"]): Skill {
  const quiz = (c: Ctx): Question => {
    const s = make(c);
    const near = [s.value + 1, s.value + 10, Math.max(0, s.value - 1), s.value * 10];
    const wrong = [...new Set([...s.wrong, ...shuffle(near)])].filter((w) => w >= 0 && w !== s.value && Number.isInteger(w));
    return {
      kicker: kick(c),
      show: s.text,
      ask: ask(c),
      hint: s.hint,
      ...choices(c.n(s.value), wrong.slice(0, 3).map(c.n)),
      why: `${s.text} = ${c.n(s.value)}`,
      steps: s.steps,
    };
  };
  return {
    learn,
    quiz,
    sort: (c) => {
      const q = quiz(c);
      const right = q.options[q.answer];
      const bins = shuffle([right, ...shuffle(q.options.filter((o) => o !== right)).slice(0, 2)]);
      return { ...deliveryOf(q), context: undefined, bins, answer: bins.indexOf(right) };
    },
    pair: (c): Pair => {
      const s = make(c);
      return [s.text, c.n(s.value)];
    },
    ball: (c) => {
      const s = make(c);
      return { label: s.text, value: s.value };
    },
  };
}

const zeros = (k: number) => String(k).length - String(k).replace(/0+$/, "").length;

const rule = (example: string, text: string) => ({ example, text });

const multiply = (factor: (c: Ctx) => number, first: (c: Ctx) => number, learn: Skill["learn"]) =>
  calculation((c) => {
    const a = first(c);
    const b = factor(c);
    const z = zeros(b);
    const head = b / 10 ** z;
    return {
      text: `${c.n(a)} × ${c.n(b)}`,
      value: a * b,
      wrong: [(a * b) / 10, a * b * 10, a + b, a * head],
      hint:
        head === 1
          ? c.t(`Songa ${z} ta nol qoʻshib yozing.`, `Припишите к числу столько нулей: ${z}.`, `Write ${z} zero${z > 1 ? "s" : ""} after the number.`)
          : c.t("Avval noldan farqli raqamga koʻpaytiring, keyin nollarni qoʻshing.", "Сначала умножьте на цифру без нулей, потом припишите нули.", "Multiply by the non-zero digit first, then add the zeros."),
      steps:
        head === 1
          ? [`${c.n(a)} × ${c.n(b)} = ${c.n(a * b)}`]
          : [`${c.n(b)} = ${head} × ${c.n(10 ** z)}`, `${c.n(a)} × ${head} = ${c.n(a * head)}`, `${c.n(a * head)} × ${c.n(10 ** z)} = ${c.n(a * b)}`],
    };
  }, learn);

const divide = (divisor: (c: Ctx) => number, quotient: (c: Ctx) => number, learn: Skill["learn"]) =>
  calculation((c) => {
    const b = divisor(c);
    const q = quotient(c);
    const a = q * b;
    const z = zeros(b);
    const head = b / 10 ** z;
    return {
      text: `${c.n(a)} ${c.div} ${c.n(b)}`,
      value: q,
      wrong: [q * 10, Math.floor(q / 10), a / 10 ** z, q * 100],
      hint:
        head === 1
          ? c.t(`Boʻlinuvchining oxiridan ${z} ta nolni oʻchiring.`, `Уберите в конце делимого нулей: ${z}.`, `Remove ${z} zero${z > 1 ? "s" : ""} from the end of the number.`)
          : c.t("Ikkala sondan bir xil miqdorda nol oʻchiring, keyin boʻling.", "Уберите у обоих чисел поровну нулей, потом разделите.", "Remove the same number of zeros from both, then divide."),
      steps:
        head === 1
          ? [`${c.n(a)} ${c.div} ${c.n(b)} = ${c.n(q)}`]
          : [`${c.n(a)} ${c.div} ${c.n(10 ** z)} = ${c.n(a / 10 ** z)}`, `${c.n(a / 10 ** z)} ${c.div} ${head} = ${c.n(q)}`],
    };
  }, learn);

export const multiplyBy10 = multiply(
  (c) => c.by(10, pick([10, 100]), pick([10, 100, 1000])),
  (c) => int(2, c.by(9, 30, 99)),
  (c) => [
    rule("7 × 10 = 70", c.t("10 ga koʻpaytirsak, oxiriga 1 ta nol yozamiz.", "Умножая на 10, приписываем 1 нуль.", "Times 10: write 1 zero at the end.")),
    rule(`7 × 100 = 700`, c.t("100 da 2 ta nol — oxiriga 2 ta nol yozamiz.", "В числе 100 два нуля — приписываем 2 нуля.", "100 has 2 zeros, so write 2 zeros.")),
  ],
);
export const multiplyByRound = multiply(
  (c) => int(2, c.by(3, 5, 9)) * c.by(10, 10, pick([10, 100])),
  (c) => int(2, c.by(5, 9, 30)),
  (c) => [rule("4 × 30 = 120", c.t("Avval 4 × 3 = 12, keyin 1 ta nol qoʻshamiz.", "Сначала 4 × 3 = 12, потом приписываем нуль.", "First 4 × 3 = 12, then add the zero."))],
);
export const divideBy10 = divide(
  (c) => c.by(10, pick([10, 100]), pick([10, 100, 1000])),
  (c) => int(2, c.by(9, 30, 99)),
  (c) => [rule(`70 ${c.div} 10 = 7`, c.t("10 ga boʻlsak, oxiridan 1 ta nol oʻchiramiz.", "Деля на 10, убираем 1 нуль в конце.", "Divide by 10: remove 1 zero from the end."))],
);
export const divideByRound = divide(
  (c) => int(2, c.by(3, 5, 9)) * c.by(10, 10, pick([10, 100])),
  (c) => int(2, c.by(5, 9, 30)),
  (c) => [rule(`120 ${c.div} 30 = 4`, c.t("Ikkala sondan bittadan nol oʻchiramiz: 12 : 3 = 4.", "Убираем по одному нулю: 12 : 3 = 4.", "Remove one zero from both: 12 ÷ 3 = 4."))],
);

/* ---- order of operations ---- */

type Part = { first: string; text: string; value: number; steps: string[]; naive: number };

function plain(c: Ctx): Part {
  const b = int(2, c.by(4, 6, 9));
  const d = int(2, c.by(5, 6, 9));
  const kind = c.by(0, int(0, 1), int(0, 3));
  if (kind === 0) {
    const a = int(2, c.by(10, 20, 40));
    return { first: `${b} × ${d}`, text: `${a} + ${b} × ${d}`, value: a + b * d, naive: (a + b) * d, steps: [`${b} × ${d} = ${b * d}`, `${a} + ${b * d} = ${a + b * d}`] };
  }
  if (kind === 1) {
    const q = int(2, 12);
    const a = int(q + 5, 90);
    return { first: `${q * b} ${c.div} ${b}`, text: `${a} − ${q * b} ${c.div} ${b}`, value: a - q, naive: Math.abs(Math.floor((a - q * b) / b)), steps: [`${q * b} ${c.div} ${b} = ${q}`, `${a} − ${q} = ${a - q}`] };
  }
  if (kind === 2) {
    const e = int(2, 9);
    const f = int(2, 9);
    return { first: `${b} × ${d}`, text: `${b} × ${d} + ${e} × ${f}`, value: b * d + e * f, naive: (b * d + e) * f, steps: [`${b} × ${d} = ${b * d}`, `${e} × ${f} = ${e * f}`, `${b * d} + ${e * f} = ${b * d + e * f}`] };
  }
  const q = int(3, 12);
  const a = int(20, 70);
  const s = int(2, 15);
  return { first: `${q * b} ${c.div} ${b}`, text: `${a} + ${q * b} ${c.div} ${b} − ${s}`, value: a + q - s, naive: Math.abs(Math.floor((a + q * b) / b) - s), steps: [`${q * b} ${c.div} ${b} = ${q}`, `${a} + ${q} = ${a + q}`, `${a + q} − ${s} = ${a + q - s}`] };
}

function brackets(c: Ctx): Part {
  const k = int(2, c.by(3, 5, 9));
  const kind = c.by(0, int(0, 1), int(0, 3));
  if (kind === 0) {
    const a = int(2, c.by(6, 12, 25));
    const b = int(2, c.by(6, 12, 25));
    return { first: `${a} + ${b}`, text: `(${a} + ${b}) × ${k}`, value: (a + b) * k, naive: a + b * k, steps: [`${a} + ${b} = ${a + b}`, `${a + b} × ${k} = ${(a + b) * k}`] };
  }
  if (kind === 1) {
    const b = int(5, 40);
    const d = int(3, 12);
    return { first: `${b + d} − ${b}`, text: `${k} × (${b + d} − ${b})`, value: k * d, naive: Math.abs(k * (b + d) - b), steps: [`${b + d} − ${b} = ${d}`, `${k} × ${d} = ${k * d}`] };
  }
  if (kind === 2) {
    const q = int(3, 15);
    const a = int(1, q * k - 1);
    const b = q * k - a;
    return { first: `${a} + ${b}`, text: `(${a} + ${b}) ${c.div} ${k}`, value: q, naive: a + Math.floor(b / k), steps: [`${a} + ${b} = ${a + b}`, `${a + b} ${c.div} ${k} = ${q}`] };
  }
  const b = int(2, 15);
  const d = int(2, 15);
  const a = b + d + int(5, 40);
  return { first: `${b} + ${d}`, text: `${a} − (${b} + ${d})`, value: a - b - d, naive: a - b + d, steps: [`${b} + ${d} = ${b + d}`, `${a} − ${b + d} = ${a - b - d}`] };
}

function order(make: (c: Ctx) => Part, hint: (c: Ctx) => string, learn: Skill["learn"]): Skill {
  const base = calculation((c) => {
    const p = make(c);
    return { text: p.text, value: p.value, wrong: [p.naive, p.value + 2], hint: hint(c), steps: p.steps };
  }, learn);
  const firstAction = (c: Ctx): Question => {
    const p = make(c);
    // Every pair of neighbouring numbers: "(5 + 3) × 4" gives "5 + 3" and "3 × 4".
    const pairs = [...p.text.replace(/[()]/g, "").matchAll(/(?=(?<!\d)(\d+ [+−×÷:] \d+))/g)].map((m) => m[1]);
    const strong = /[×÷:]/;
    // A second × or ÷ is left out, so the question never has two defensible answers.
    const wrong = pairs.filter((x) => x !== p.first && !(strong.test(p.first) && strong.test(x)));
    return {
      kicker: c.t("Amallar tartibi", "Порядок действий", "Order of operations"),
      show: p.text,
      ask: c.t("Birinchi boʻlib qaysi amal bajariladi?", "Какое действие выполняется первым?", "Which operation is done first?"),
      hint: hint(c),
      ...choices(p.first, wrong, 3),
      why: c.t(`Avval ${p.first} bajariladi.`, `Сначала выполняется ${p.first}.`, `${p.first} is done first.`),
      steps: p.steps,
    };
  };
  return {
    ...base,
    // First learn which step comes first, then calculate.
    quiz: (c) => (c.level === 1 || Math.random() < 0.3 ? firstAction(c) : base.quiz(c)),
    sort: (c) => {
      if (c.level === 3) return base.sort(c);
      const q = firstAction(c);
      return { context: q.show, crate: c.t("1-amal", "1-е действие", "1st step"), ask: q.ask, bins: q.options, answer: q.answer, why: q.why };
    },
  };
}

export const orderNoBrackets = order(plain, (c) =>
  c.t("Avval koʻpaytirish va boʻlish, keyin qoʻshish va ayirish.", "Сначала умножение и деление, потом сложение и вычитание.", "Multiply and divide first, then add and subtract."),
  (c) => [rule("2 + [3] × [4] = 14", c.t("Avval 3 × 4 = 12, keyin 2 + 12 = 14.", "Сначала 3 × 4 = 12, потом 2 + 12 = 14.", "First 3 × 4 = 12, then 2 + 12 = 14."))],
);

export const orderBrackets = order(
  (c) => (Math.random() < 0.8 ? brackets(c) : plain(c)),
  (c) => c.t("Avval qavs ichidagi amal bajariladi.", "Сначала выполняется действие в скобках.", "Work out the brackets first."),
  (c) => [rule("(2 + 3) × 4 = 20", c.t("Avval qavs ichi: 2 + 3 = 5, keyin 5 × 4 = 20.", "Сначала скобки: 2 + 3 = 5, потом 5 × 4 = 20.", "Brackets first: 2 + 3 = 5, then 5 × 4 = 20."))],
);

/* ---- word problems ---- */

type Story = { text: string; value: number; steps: string[]; wrong: number[] };

const stories: ((c: Ctx) => Story)[] = [
  (c) => {
    const a = int(2, c.by(5, 9, 20));
    const k = c.by(10, 10, 100);
    return {
      text: c.t(`Bir qutida ${k} ta qalam bor. ${a} ta qutida nechta qalam bor?`, `В одной коробке ${k} карандашей. Сколько карандашей в коробках: ${a}?`, `One box holds ${k} pencils. How many pencils are in ${a} boxes?`),
      value: a * k, wrong: [a + k, a * k * 10, (a * k) / 10], steps: [`${a} × ${k} = ${c.n(a * k)}`],
    };
  },
  (c) => {
    const each = int(2, c.by(5, 9, 20));
    const k = c.by(10, 10, 20);
    return {
      text: c.t(`${c.n(each * k)} ta daftar ${k} ta oʻquvchiga teng boʻlib berildi. Har biriga nechtadan tegdi?`, `${c.n(each * k)} тетрадей раздали поровну ${k} ученикам. Сколько тетрадей получил каждый?`, `${c.n(each * k)} notebooks were shared equally among ${k} pupils. How many did each get?`),
      value: each, wrong: [each * 10, each * k - k, each + 10], steps: [`${c.n(each * k)} ${c.div} ${k} = ${each}`],
    };
  },
  (c) => {
    const price = int(2, 9) * 1000;
    const k = int(2, 6);
    const pay = price * k + int(1, 9) * 1000;
    return {
      text: c.t(`Anvar ${k} ta kitob oldi, har biri ${c.n(price)} soʻm. U ${c.n(pay)} soʻm berdi. Qaytim qancha?`, `Анвар купил книги (${k} шт.) по ${c.n(price)} сумов и дал ${c.n(pay)} сумов. Какая сдача?`, `Anvar bought ${k} books at ${c.n(price)} soums each and paid ${c.n(pay)} soums. How much change?`),
      value: pay - price * k, wrong: [pay - price, price * k, pay - price * k + 1000], steps: [`${c.n(price)} × ${k} = ${c.n(price * k)}`, `${c.n(pay)} − ${c.n(price * k)} = ${c.n(pay - price * k)}`],
    };
  },
  (c) => {
    const a = int(2, c.by(6, 12, 25));
    const b = int(2, c.by(6, 12, 25));
    const rows = int(2, c.by(2, 3, 5));
    const total = (a + b) * rows;
    return {
      text: c.t(`Bogʻga har qatorga ${a} tup olma va ${b} tup oʻrik ekildi. Qatorlar ${rows} ta. Jami nechta daraxt?`, `В саду рядов: ${rows}. В каждом ряду ${a} яблонь и ${b} абрикосов. Сколько всего деревьев?`, `An orchard has ${rows} rows, each with ${a} apple and ${b} apricot trees. How many trees altogether?`),
      value: total, wrong: [a + b * rows, a * rows + b, a + b + rows], steps: [`${a} + ${b} = ${a + b}`, `${a + b} × ${rows} = ${total}`],
    };
  },
  (c) => {
    const per = int(4, 9) * 10;
    const hours = int(2, c.by(3, 4, 6));
    return {
      text: c.t(`Mashina ${hours} soatda ${c.n(per * hours)} km yurdi. U 1 soatda necha km yurgan?`, `Машина проехала ${c.n(per * hours)} км за ${hours} ч. Сколько километров она проезжала за 1 час?`, `A car travelled ${c.n(per * hours)} km in ${hours} hours. How far did it go in 1 hour?`),
      value: per, wrong: [per * hours - hours, per + 10, per * 10], steps: [`${c.n(per * hours)} ${c.div} ${hours} = ${per}`],
    };
  },
];

export const wordOperations: Skill = (() => {
  const quiz = (c: Ctx): Question => {
    const s = pick(stories)(c);
    return {
      kicker: c.t("Masala", "Задача", "Word problem"),
      show: s.text,
      ask: ask(c),
      hint: c.t("Avval nima berilgan va nima soʻralayotganini aniqlang.", "Сначала поймите, что дано и что нужно найти.", "First find what is given and what is asked."),
      ...choices(c.n(s.value), s.wrong.filter((w) => w >= 0 && Number.isInteger(w)).concat(s.value + 5, s.value + 100).slice(0, 3).map(c.n)),
      why: s.steps[s.steps.length - 1],
      steps: s.steps,
    };
  };
  const base = orderBrackets;
  const learn: Skill["learn"] = (c) => [
    rule("? → +  −  ×  " + c.div, c.t("Masalani ikki marta oʻqing: nima berilgan, nima soʻralyapti?", "Прочитайте задачу дважды: что дано и что спрашивают?", "Read twice: what is given, and what is asked?")),
    rule("3 × 10 = 30", c.t("3 ta qutida 10 tadan qalam — koʻpaytiramiz.", "В 3 коробках по 10 карандашей — умножаем.", "3 boxes with 10 pencils each: multiply.")),
  ];
  return { learn, quiz, sort: (c) => deliveryOf(quiz(c)), pair: base.pair, ball: base.ball };
})();

/* ---- problem task: find the missing number ---- */

export const missingNumber: Skill = calculation((c) => {
  const k = c.by(10, pick([10, 100]), pick([100, 20, 50]));
  const x = int(2, c.by(9, 20, 40));
  const times = Math.random() < 0.5;
  return {
    text: times ? `? × ${c.n(k)} = ${c.n(x * k)}` : `? ${c.div} ${c.n(k)} = ${x}`,
    value: times ? x : x * k,
    wrong: times ? [x * 10, x * k, x + 1] : [x, (x * k) / 10, x + k],
    hint: c.t("Teskari amaldan foydalaning.", "Используйте обратное действие.", "Use the inverse operation."),
    steps: [times ? `${c.n(x * k)} ${c.div} ${c.n(k)} = ${x}` : `${x} × ${c.n(k)} = ${c.n(x * k)}`],
  };
}, (c) => [rule(`? × 10 = 70  →  70 ${c.div} 10 = 7`, c.t("Nomaʼlum koʻpaytuvchini topish uchun boʻlamiz.", "Чтобы найти неизвестный множитель, делим.", "To find the missing factor, divide."))]);
