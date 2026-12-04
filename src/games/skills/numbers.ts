import { digitsOf } from "@/components/lesson/places";
import { choices, int, pick, shuffle, type Claim, type Ctx, type Question, type Skill } from "../core";
import { numberWords } from "../words";

/* Chapter 1 — natural numbers: place value, words, comparing, rounding, sequences. */

type Names = { name: [string, string, string]; unit: (c: Ctx, k: number) => string };

const ruForm = (n: number, one: string, few: string, many: string) => {
  if (n % 100 >= 11 && n % 100 <= 14) return many;
  if (n % 10 === 1) return one;
  return n % 10 >= 2 && n % 10 <= 4 ? few : many;
};

const unit = (uz: string, ru: [string, string, string], en: string): Names["unit"] => (c, k) =>
  c.t(`${k} ta ${uz}`, `${k} ${ruForm(k, ...ru)}`, `${k} ${en}${k === 1 ? "" : "s"}`);

const PLACES: Names[] = [
  { name: ["birlar", "единиц", "ones"], unit: unit("bir", ["единица", "единицы", "единиц"], "one") },
  { name: ["oʻnlar", "десятков", "tens"], unit: unit("oʻnlik", ["десяток", "десятка", "десятков"], "ten") },
  { name: ["yuzlar", "сотен", "hundreds"], unit: unit("yuzlik", ["сотня", "сотни", "сотен"], "hundred") },
  { name: ["minglar", "тысяч", "thousands"], unit: unit("minglik", ["тысяча", "тысячи", "тысяч"], "thousand") },
  { name: ["oʻn minglar", "десятков тысяч", "ten thousands"], unit: unit("oʻn minglik", ["десяток тысяч", "десятка тысяч", "десятков тысяч"], "ten thousand") },
  { name: ["yuz minglar", "сотен тысяч", "hundred thousands"], unit: unit("yuz minglik", ["сотня тысяч", "сотни тысяч", "сотен тысяч"], "hundred thousand") },
  { name: ["millionlar", "миллионов", "millions"], unit: unit("million", ["миллион", "миллиона", "миллионов"], "million") },
];

const placeName = (c: Ctx, exp: number) => c.t(...PLACES[exp].name);
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

export function numbers(max: number): Skill {
  const top = String(max).length - 1; // digits of the numbers below `max`
  /** Digits grow with the level: 4, 5, then 6 (5, 6, 7 for numbers up to 10 million). */
  const columns = Math.max(top, 6);
  const size = (c: Ctx) => columns - 3 + c.level;
  const withDigits = (k: number) => int(10 ** (k - 1) + 1, 10 ** k - 1);
  const random = (c: Ctx) => withDigits(size(c));
  /** A number that is easy to say: only `count` places are not zero. */
  const simple = (k: number, count: number) =>
    [k - 1, ...shuffle(Array.from({ length: k - 1 }, (_, i) => i)).slice(0, count - 1)].reduce((s, e) => s + int(1, 9) * 10 ** e, 0);

  /** The number with one non-zero digit highlighted. */
  const marked = (c: Ctx) => {
    const n = random(c);
    const digits = digitsOf(n);
    const at = pick(digits.map((d, i) => (d.digit ? i : -1)).filter((i) => i >= 0));
    const text = c.n(n);
    let seen = -1;
    const show = [...text].map((ch) => (/\d/.test(ch) && ++seen === at ? `[${ch}]` : ch)).join("");
    return { n, show, ...digits[at], digits };
  };

  const digitValue = (c: Ctx): Question => {
    const m = marked(c);
    const value = m.digit * 10 ** m.exp;
    const wrong = [0, 1, 2, 3, 4, 5, 6].filter((e) => e < size(c)).map((e) => c.n(m.digit * 10 ** e));
    return {
      kicker: c.t("Raqamning qiymati", "Значение цифры", "Value of a digit"),
      show: m.show,
      ask: c.t("Rangli raqamning qiymati qancha?", "Каково значение выделенной цифры?", "What is the value of the orange digit?"),
      hint: c.t("Xonalarni oʻngdan chapga sanang: birlar, oʻnlar, yuzlar…", "Считайте разряды справа налево: единицы, десятки, сотни…", "Count the places from the right: ones, tens, hundreds…"),
      ...choices(c.n(value), wrong),
      why: c.t(
        `${m.digit} raqami ${placeName(c, m.exp)} xonasida, shuning uchun qiymati ${c.n(value)}.`,
        `Цифра ${m.digit} стоит в разряде ${placeName(c, m.exp)}, поэтому её значение ${c.n(value)}.`,
        `The ${m.digit} is in the ${placeName(c, m.exp)} place, so it is worth ${c.n(value)}.`,
      ),
      steps: [
        `${c.t("Xona", "Разряд", "Place")}: ${placeName(c, m.exp)}`,
        `${m.digit} × ${c.n(10 ** m.exp)} = ${c.n(value)}`,
      ],
    };
  };

  const make = (c: Ctx): Question => {
    const k = size(c);
    const count = Math.min(k, c.by(2, 3, 3));
    const sorted = [k - 1, ...shuffle(Array.from({ length: k - 1 }, (_, i) => i)).slice(0, count - 1)].sort((a, b) => b - a);
    const digits = sorted.map(() => int(1, 9));
    const value = sorted.reduce((s, e, i) => s + digits[i] * 10 ** e, 0);
    const parts = sorted.map((e, i) => PLACES[e].unit(c, digits[i]));
    const swapped = digits.map((_, i) => {
      const d = [...digits];
      const j = (i + 1) % d.length;
      [d[i], d[j]] = [d[j], d[i]];
      return sorted.reduce((s, e, k) => s + d[k] * 10 ** e, 0);
    });
    const glued = Number(digits.join(""));
    return {
      kicker: c.t("Shu sonni tuzing", "Составьте это число", "Make this number"),
      show: parts.join(", "),
      ask: c.t("Bu qaysi son?", "Какое это число?", "Which number is it?"),
      hint: c.t("Yoʻq xonaga 0 yoziladi.", "В пустом разряде пишут 0.", "Write 0 in a missing place."),
      ...choices(c.n(value), [...swapped, glued, value + 10 ** sorted[0], value * 10].map(c.n)),
      why: `${sorted.map((e, i) => c.n(digits[i] * 10 ** e)).join(" + ")} = ${c.n(value)}`,
      steps: sorted.map((e, i) => `${PLACES[e].unit(c, digits[i])} = ${c.n(digits[i] * 10 ** e)}`),
    };
  };

  const words = (c: Ctx): Question => {
    const n = simple(size(c), c.by(2, 3, 3));
    const d = digitsOf(n).map((x) => x.digit);
    const swaps = d.slice(1).map((_, i) => {
      const s = [...d];
      [s[i], s[i + 1]] = [s[i + 1], s[i]];
      return Number(s.join(""));
    });
    return {
      kicker: c.t("Soʻzlardan songa", "От слов к числу", "From words to digits"),
      show: numberWords(n, c.locale),
      ask: c.t("Raqamlar bilan qanday yoziladi?", "Как записать это цифрами?", "How is it written in digits?"),
      hint: c.t("Avval millionlar va minglarni, keyin qolganini yozing.", "Сначала миллионы и тысячи, потом остальное.", "Write the millions and thousands first, then the rest."),
      ...choices(c.n(n), [...swaps, n + 100, n + 1000].map(c.n)),
      why: `${c.n(n)} — ${numberWords(n, c.locale)}.`,
      steps: digitsOf(n)
        .filter((x) => x.digit)
        .map((x) => `${capital(placeName(c, x.exp))}: ${x.digit}`),
    };
  };

  const rounding = (c: Ctx): Question => {
    const exp = c.by(1, 2, 3);
    const n = random(c);
    const step = 10 ** exp;
    const value = Math.round(n / step) * step;
    const next = Math.floor(n / (step / 10)) % 10;
    return {
      kicker: c.t("Yaxlitlang", "Округлите", "Round"),
      show: `${c.n(n)} ≈ ?`,
      ask: c.t(`${capital(placeName(c, exp))} xonasigacha yaxlitlang.`, `Округлите до ${placeName(c, exp)}.`, `Round to the nearest ${placeName(c, exp)}.`),
      hint: c.t("Keyingi raqam 5 yoki undan katta boʻlsa — yuqoriga.", "Если следующая цифра 5 или больше — вверх.", "If the next digit is 5 or more, round up."),
      ...choices(c.n(value), [value + step, value - step, Math.round(n / (step * 10)) * step * 10, Math.round(n / (step / 10)) * (step / 10), value + 2 * step].filter((x) => x >= 0).map(c.n)),
      why: c.t(`Keyingi raqam ${next}, javob ${c.n(value)}.`, `Следующая цифра ${next}, ответ ${c.n(value)}.`, `The next digit is ${next}, so the answer is ${c.n(value)}.`),
      steps: [
        `${c.n(Math.floor(n / step) * step)} < ${c.n(n)} < ${c.n((Math.floor(n / step) + 1) * step)}`,
        next >= 5 ? `${next} ≥ 5 → ${c.n(value)}` : `${next} < 5 → ${c.n(value)}`,
      ],
    };
  };

  const sequence = (c: Ctx): Question => {
    const k = size(c);
    const step = 10 ** (k - 2);
    const down = c.level === 3 && Math.random() < 0.5;
    const start = int(15, 85) * step;
    const terms = [0, 1, 2, 3, 4].map((i) => start + (down ? -i : i) * step);
    const last = terms[4];
    return {
      kicker: c.t("Ketma-ketlik", "Последовательность", "Sequence"),
      show: `${terms.slice(0, 4).map(c.n).join(";  ")};  ?`,
      ask: c.t("Keyingi son qaysi?", "Какое число следующее?", "What comes next?"),
      hint: c.t("Qaysi xonadagi raqam oʻzgaryapti?", "В каком разряде меняется цифра?", "Which place is changing?"),
      ...choices(c.n(last), [last + step, last - step, terms[3] + (down ? -1 : 1) * step * 10, terms[3] - (down ? -1 : 1) * step].filter((x) => x > 0).map(c.n)),
      why: `${c.n(terms[3])} ${down ? "−" : "+"} ${c.n(step)} = ${c.n(last)}`,
      steps: [`${c.n(terms[0])} ${down ? "−" : "+"} ${c.n(step)} = ${c.n(terms[1])}`, `${c.n(terms[3])} ${down ? "−" : "+"} ${c.n(step)} = ${c.n(last)}`],
    };
  };

  /** "567 893: the 6 is in the hundreds place" — true or false? */
  const placeClaim = (c: Ctx): Claim => {
    const k = size(c);
    // Different digits, so "the 6" can only mean one of them. The easiest ones are round: 40 000.
    const set = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
    const n = c.level === 1 ? set[0] * 10 ** (k - 1) : Number(set.join(""));
    const digits = digitsOf(n).filter((d) => d.digit);
    const { digit, exp } = pick(digits);
    const truth = Math.random() < 0.5;
    const said = truth ? exp : pick(Array.from({ length: columns }, (_, e) => e).filter((e) => e !== exp && Math.abs(e - exp) <= 2));
    const statement = c.t(
      `${digit} raqami ${placeName(c, said)} xonasida turibdi.`,
      `Цифра ${digit} стоит в разряде ${placeName(c, said)}.`,
      `The digit ${digit} is in the ${placeName(c, said)} place.`,
    );
    const why = c.t(
      `${digit} raqami ${placeName(c, exp)} xonasida turibdi.`,
      `Цифра ${digit} стоит в разряде ${placeName(c, exp)}.`,
      `The digit ${digit} is in the ${placeName(c, exp)} place.`,
    );
    return {
      truth,
      question: {
        kicker: c.t("Xonani tekshiring", "Проверьте разряд", "Check the place"),
        show: c.n(n),
        ask: statement,
        hint: "",
        options: [],
        answer: 0,
        why,
        steps: [],
      },
    };
  };

  const placeCards = (c: Ctx) => [
    {
      example: `[4]${c.n(40000).slice(1)}`,
      text: c.t("4 raqami oʻn minglar xonasida turibdi.", "Цифра 4 стоит в разряде десятков тысяч.", "The 4 is in the ten thousands place."),
    },
    {
      example: c.n(567893),
      text: c.t(
        "Oʻngdan sanaymiz: 3 — birlar, 9 — oʻnlar, 8 — yuzlar, 7 — minglar, 6 — oʻn minglar, 5 — yuz minglar.",
        "Считаем справа: 3 — единицы, 9 — десятки, 8 — сотни, 7 — тысячи, 6 — десятки тысяч, 5 — сотни тысяч.",
        "Count from the right: 3 ones, 9 tens, 8 hundreds, 7 thousands, 6 ten thousands, 5 hundred thousands.",
      ),
    },
  ];
  const writeCards = (c: Ctx) =>
    [18000, 3041].map((n) => ({
      example: c.n(n),
      text: `${numberWords(n, c.locale)} = ${c.n(n)}`,
    }));
  const compareCards = (c: Ctx) => [
    {
      example: `${c.n(12500)}  >  ${c.n(9800)}`,
      text: c.t("Raqamlari koʻp son kattaroq: 5 ta raqam 4 ta raqamdan koʻp.", "Где больше цифр, то число больше: 5 цифр больше, чем 4.", "More digits means a bigger number: 5 digits beat 4."),
    },
    {
      example: `[7]${c.n(72000).slice(1)}  >  [3]${c.n(38000).slice(1)}`,
      text: c.t("Raqamlar soni teng boʻlsa, chapdagi birinchi raqamga qarang: 7 > 3.", "Если цифр поровну, смотрите на первую цифру слева: 7 > 3.", "Same number of digits? Look at the first digit on the left: 7 > 3."),
    },
  ];

  return {
    learn: (c, game) => {
      if (game === "blocks")
        return [
          { example: "10 × 1  →  10", text: c.t("10 ta birlik 1 ta oʻnlikka aylanadi.", "10 единиц превращаются в 1 десяток.", "10 ones turn into 1 ten.") },
          { example: "10 × 10  →  100", text: c.t("10 ta oʻnlik — 1 ta yuzlik. Har safar chapga bir xona oʻtamiz.", "10 десятков — 1 сотня. Каждый раз переходим на разряд левее.", "10 tens make 1 hundred. Each trade moves one place to the left.") },
          { example: `${c.n(1000)}  →  10 × 100`, text: c.t("Katta kubikni sindirsak, 10 ta kichigi hosil boʻladi.", "Если разбить большой блок, получится 10 меньших.", "Break a big block and you get 10 smaller ones.") },
        ];
      if (game === "balloons") return compareCards(c);
      if (game === "memory") return writeCards(c);
      if (game === "delivery" || game === "detective") return placeCards(c);
      return [...placeCards(c), writeCards(c)[0]];
    },
    quiz: (c) => pick(c.by([digitValue, make, words], [digitValue, make, words, sequence], [digitValue, words, rounding, sequence]))(c),
    // Deliver the orange digit to its place. Every place has its truck, all the time.
    sort: (c) => {
      const m = marked(c);
      const bins = Array.from({ length: columns }, (_, i) => columns - 1 - i);
      return {
        fixed: true,
        context: m.show,
        crate: String(m.digit),
        ask: c.t("Raqamni oʻz xonasiga yetkazing", "Доставьте цифру в её разряд", "Deliver the digit to its place"),
        bins: bins.map((e) => capital(placeName(c, e))),
        answer: bins.indexOf(m.exp),
        why: c.t(`${m.digit} — ${placeName(c, m.exp)} xonasida.`, `${m.digit} — в разряде ${placeName(c, m.exp)}.`, `${m.digit} is in the ${placeName(c, m.exp)} place.`),
      };
    },
    blocks: {
      columns,
      // Small digits, so building a number never takes many taps.
      task: (c) => {
        const k = c.by(4, 5, 6);
        const places = [k - 1, ...shuffle(Array.from({ length: k - 1 }, (_, i) => i)).slice(0, c.by(2, 2, 2))];
        return places.reduce((s, e) => s + int(1, c.by(3, 3, 4)) * 10 ** e, 0);
      },
    },
    // From 1 000 to 1 000 000, kept easy to say.
    written: (c) => {
      const value = c.by(
        () => simple(4, 2),
        () => int(11, 99) * 1000 + pick([0, 0, int(1, 9) * 100]),
        () => (Math.random() < 0.15 ? 1_000_000 : int(11, 99) * 10_000),
      )();
      return { words: numberWords(value, c.locale), value };
    },
    claim: placeClaim,
    pair: (c) => {
      const n = random(c);
      return [c.n(n), numberWords(n, c.locale)];
    },
    ball: (c) => {
      const v = random(c);
      return { label: c.n(v), value: v };
    },
  };
}

/** Chapter 1 problem task: riddles about numbers up to 10 million. */
export const numberRiddles: Skill = {
  ...numbers(10_000_000),
  quiz: (c) => {
    const digits = c.by(3, 4, 5);
    const biggest = Math.random() < 0.5;
    const kind = c.level === 1 ? 1 : int(0, 2);
    if (kind === 0) {
      const set = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, digits - 1).concat(0);
      const asc = [...set].sort((a, b) => a - b);
      const min = [asc[1], asc[0], ...asc.slice(2)];
      const desc = [...asc].reverse();
      const right = Number((biggest ? desc : min).join(""));
      return {
        kicker: c.t("Oʻylab koʻring", "Подумайте", "Think it over"),
        show: shuffle(set).join(",  "),
        ask: biggest
          ? c.t("Shu raqamlarning har biridan bir marta foydalanib, eng katta sonni tuzing.", "Составьте самое большое число из этих цифр, каждую по одному разу.", "Using each digit once, make the greatest number.")
          : c.t("Shu raqamlarning har biridan bir marta foydalanib, eng kichik sonni tuzing.", "Составьте самое маленькое число из этих цифр, каждую по одному разу.", "Using each digit once, make the smallest number."),
        hint: c.t("Son 0 raqami bilan boshlanmaydi.", "Число не начинается с нуля.", "A number cannot start with 0."),
        ...choices(c.n(right), [Number(desc.join("")), Number(min.join("")), Number([desc[1], desc[0], ...desc.slice(2)].join("")), Number([asc[2], asc[0], asc[1], ...asc.slice(3)].join("")), Number([...desc.slice(0, -2), desc[digits - 1], desc[digits - 2]].join(""))].map(c.n)),
        why: c.n(right),
        steps: [biggest ? desc.join(" > ") : min.join(", ")],
      };
    }
    if (kind === 1) {
      const nines = 10 ** digits - 1;
      const low = 10 ** (digits - 1);
      const right = biggest ? nines : low;
      return {
        kicker: c.t("Oʻylab koʻring", "Подумайте", "Think it over"),
        show: c.t(`${digits} xonali son`, `Число, в котором цифр: ${digits}`, `A ${digits}-digit number`),
        ask: biggest ? c.t("Eng kattasi qaysi?", "Какое самое большое?", "Which is the greatest one?") : c.t("Eng kichigi qaysi?", "Какое самое маленькое?", "Which is the smallest one?"),
        hint: c.t("Xonalar sonini sanang.", "Сосчитайте количество цифр.", "Count the digits."),
        ...choices(c.n(right), [nines, low, nines + 1, low - 1].map(c.n)),
        why: c.n(right),
        steps: [`${c.n(low)} … ${c.n(nines)}`],
      };
    }
    return numbers(10_000_000).quiz(c);
  },
};
