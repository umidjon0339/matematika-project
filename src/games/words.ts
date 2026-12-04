import type { Locale } from "@/i18n/config";

/* Whole numbers in words, up to 10 million, as written in the textbooks. */

const UZ_ONES = ["", "bir", "ikki", "uch", "toʻrt", "besh", "olti", "yetti", "sakkiz", "toʻqqiz"];
const UZ_TENS = ["", "oʻn", "yigirma", "oʻttiz", "qirq", "ellik", "oltmish", "yetmish", "sakson", "toʻqson"];

const RU_ONES = ["", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"];
const RU_TEENS = ["десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"];
const RU_TENS = ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"];
const RU_HUNDREDS = ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"];

const EN_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function uz3(n: number) {
  const h = Math.floor(n / 100);
  return [h ? `${UZ_ONES[h]} yuz` : "", UZ_TENS[Math.floor((n % 100) / 10)], UZ_ONES[n % 10]];
}

function ru3(n: number, feminine: boolean) {
  const rest = n % 100;
  const one = (d: number) => (feminine && d === 1 ? "одна" : feminine && d === 2 ? "две" : RU_ONES[d]);
  const tail = rest >= 10 && rest < 20 ? [RU_TEENS[rest - 10]] : [RU_TENS[Math.floor(rest / 10)], one(rest % 10)];
  return [RU_HUNDREDS[Math.floor(n / 100)], ...tail];
}

const ruForm = (n: number, one: string, few: string, many: string) => {
  if (n % 100 >= 11 && n % 100 <= 14) return many;
  if (n % 10 === 1) return one;
  return n % 10 >= 2 && n % 10 <= 4 ? few : many;
};

function en3(n: number) {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const tail = rest < 20 ? EN_ONES[rest] : [EN_TENS[Math.floor(rest / 10)], EN_ONES[rest % 10]].filter(Boolean).join("-");
  return [h ? `${EN_ONES[h]} hundred` : "", tail];
}

export function numberWords(n: number, locale: Locale) {
  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor(n / 1000) % 1000;
  const ones = n % 1000;
  let parts: string[];
  if (locale === "uz")
    parts = [
      ...(millions ? [...uz3(millions), "million"] : []),
      ...(thousands ? [...uz3(thousands), "ming"] : []),
      ...uz3(ones),
    ];
  else if (locale === "ru")
    parts = [
      ...(millions ? [...ru3(millions, false), ruForm(millions, "миллион", "миллиона", "миллионов")] : []),
      ...(thousands ? [...ru3(thousands, true), ruForm(thousands, "тысяча", "тысячи", "тысяч")] : []),
      ...ru3(ones, false),
    ];
  else
    parts = [
      ...(millions ? [...en3(millions), "million"] : []),
      ...(thousands ? [...en3(thousands), "thousand"] : []),
      ...en3(ones),
    ];
  return parts.filter(Boolean).join(" ");
}
