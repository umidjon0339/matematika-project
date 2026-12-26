import type { Chapter, Lesson } from "./topics";

/**
 * Calendar plans (taqvim-mavzu reja) of the 2026–2027 school year, grades 1–4,
 * quarters 1 and 2. Every lesson hour is one row, in the plan's own order, so
 * a row's position is its lesson number and titles repeat as they do there.
 * `page` is the textbook page the plan gives for the lesson; project work,
 * tests and grade 1 (past lesson 5) have none. Quarters 1 and 2 use different
 * textbook parts, so pages start over.
 */

type Row = (page?: number, slug?: string) => Lesson;

/** A topic; call it with the page of each lesson hour it takes. */
const topic =
  (uz: string, ru: string, en: string): Row =>
  (page, slug) => ({ title: { uz, ru, en }, page, slug });

/** Revision of a named earlier topic: "Takrorlash." + what is revised. */
const recall =
  (uz: string, ru: string, en: string): Row =>
  (page) => ({
    title: { uz: `Takrorlash. ${uz}`, ru: `Повторение. ${ru}`, en: `Revision. ${en}` },
    page,
    kind: "review",
  });

const revision =
  (uz: string, ru: string, en: string): Row =>
  (page) => ({ title: { uz, ru, en }, page, kind: "review" });

const quarter = (n: 1 | 2, lessons: Lesson[]): Chapter => ({
  title: { uz: `${n}-chorak`, ru: `${n}-я четверть`, en: `Quarter ${n}` },
  plan: true,
  lessons,
});

const review = revision("Oʻrganilganlarni takrorlash", "Повторение изученного", "Reviewing what we learned");
const strengthen = revision("Oʻrganilganlarni mustahkamlash", "Закрепление изученного", "Consolidating what we learned");
const mistakes = revision("Xatolar ustida ishlash", "Работа над ошибками", "Working on mistakes");
const test = (n: number) => topic(`${n}-nazorat ishi`, `Контрольная работа № ${n}`, `Test ${n}`)();
const finalLesson = topic("Yakuniy dars", "Итоговый урок", "Final lesson");
const exercises = topic("Misol va masalalar yechish", "Решение примеров и задач", "Solving exercises and problems");
const roundNumbers = topic("Yaxlit sonlar", "Круглые числа", "Round numbers");
const compare = topic("Sonlarni taqqoslash", "Сравнение чисел", "Comparing numbers");
const readMultiDigit = topic("Koʻp xonali sonlarning oʻqilishi va yozilishi", "Чтение и запись многозначных чисел", "Reading and writing multi-digit numbers");
const addSubtractMultiDigit = topic("Koʻp xonali sonlarni qoʻshish va ayirish", "Сложение и вычитание многозначных чисел", "Adding and subtracting multi-digit numbers");

/* ---------------------------------- 1-sinf --------------------------------- */

const digit = (n: number) => topic(`${n} soni va raqami`, `Число и цифра ${n}`, `The number and digit ${n}`)();
const pairOf = (a: number, b: number) => topic(`${a} va ${b} sonlari`, `Числа ${a} и ${b}`, `The numbers ${a} and ${b}`)();
const gameLesson = topic("Oʻyin-dars", "Урок-игра", "Game lesson");
const add20 = topic("20 gacha boʻlgan sonlarni qoʻshish", "Сложение чисел в пределах 20", "Adding numbers up to 20");
const subtract20 = topic("20 gacha boʻlgan sonlarni ayirish", "Вычитание чисел в пределах 20", "Subtracting numbers up to 20");
const brackets = topic("Qavslar", "Скобки", "Brackets");
const read100 = topic("21 dan 100 gacha boʻlgan sonlarning oʻqilishi va yozilishi", "Чтение и запись чисел от 21 до 100", "Reading and writing numbers from 21 to 100");
const compareTwoDigit = topic("Ikki xonali sonlarni taqqoslash", "Сравнение двузначных чисел", "Comparing two-digit numbers");
const addTwoDigit = topic("Ikki xonali sonlarni qoʻshish", "Сложение двузначных чисел", "Adding two-digit numbers");
const subtractTwoDigit = topic("Ikki xonali sonlarni ayirish", "Вычитание двузначных чисел", "Subtracting two-digit numbers");
const addSubtractLink = topic("Qoʻshish bilan ayirish orasidagi bogʻlanish", "Связь сложения и вычитания", "The link between addition and subtraction");
const reviewPast = revision("Oʻtilganlarni takrorlash", "Повторение пройденного", "Reviewing past lessons");
const strengthenPast = revision("Oʻtilganlarni mustahkamlash", "Закрепление пройденного", "Consolidating past lessons");

const grade1: Chapter[] = [
  quarter(1, [
    topic("Predmetlarning xossalari", "Свойства предметов", "Properties of objects")(4, "object-properties"),
    topic("Oʻxshashlik va farq", "Сходство и различие", "Similarity and difference")(6, "similarity-difference"),
    topic("Predmetlarning joylashishi", "Расположение предметов", "Position of objects")(8, "object-positions"),
    topic("Predmetlar sanogʻi", "Счёт предметов", "Counting objects")(10, "counting-objects"),
    topic("Yassi va hajmli shakllar", "Плоские и объёмные фигуры", "Flat and solid shapes")(12, "flat-solid-shapes"),
    topic("Vaqt boʻyicha ketma-ketlik", "Последовательность во времени", "Order in time")(),
    topic("Predmetlar guruhi", "Группа предметов", "Groups of objects")(),
    topic("Predmetlar guruhlarini taqqoslash", "Сравнение групп предметов", "Comparing groups of objects")(),
    gameLesson(),
    topic("1 dan 10 gacha boʻlgan sonlar", "Числа от 1 до 10", "Numbers from 1 to 10")(),
    topic("Predmetlar sanogʻi", "Счёт предметов", "Counting objects")(),
    topic("Qoʻshish", "Сложение", "Addition")(),
    topic("Ayirish", "Вычитание", "Subtraction")(),
    compare(),
    digit(1),
    digit(2),
    digit(3),
    digit(4),
    digit(5),
    topic("1 dan 5 gacha boʻlgan sonlar", "Числа от 1 до 5", "Numbers from 1 to 5")(),
    topic("1 dan 5 gacha boʻlgan sonlar bilan amallar bajarish", "Действия с числами от 1 до 5", "Operations with numbers from 1 to 5")(),
    digit(6),
    digit(7),
    digit(8),
    digit(9),
    digit(0),
    topic("10 soni", "Число 10", "The number 10")(),
    topic("1 dan 10 gacha boʻlgan sonlar. Sonlarni taqqoslash", "Числа от 1 до 10. Сравнение чисел", "Numbers from 1 to 10. Comparing numbers")(),
    topic("Natural sonlar", "Натуральные числа", "Natural numbers")(),
    topic("Juft va toq sonlar", "Чётные и нечётные числа", "Even and odd numbers")(),
    topic("Nuqta. Toʻgʻri va egri chiziq", "Точка. Прямая и кривая линия", "Point. Straight and curved lines")(),
    topic("Toʻgʻri chiziq kesmasi. Siniq chiziq", "Отрезок прямой. Ломаная линия", "Line segment. Broken line")(),
    topic("Qoʻshish komponentlari", "Компоненты сложения", "Parts of an addition")(),
    topic("Ayirish komponentlari", "Компоненты вычитания", "Parts of a subtraction")(),
    topic("Ifodalar", "Выражения", "Expressions")(),
    topic("Nomaʼlum qoʻshiluvchini topish", "Нахождение неизвестного слагаемого", "Finding an unknown addend")(),
    topic("Nomaʼlum kamayuvchini topish", "Нахождение неизвестного уменьшаемого", "Finding an unknown minuend")(),
    topic("Nomaʼlum ayriluvchini topish", "Нахождение неизвестного вычитаемого", "Finding an unknown subtrahend")(),
    topic("Qoʻshish bilan ayirish orasidagi oʻzaro bogʻliqlik", "Взаимосвязь сложения и вычитания", "How addition and subtraction are related")(),
    topic("Qoʻshishning oʻrin almashtirish xossasi", "Переместительное свойство сложения", "Commutative property of addition")(),
    topic("Qoʻshish jadvali", "Таблица сложения", "Addition table")(),
    topic("Taqqoslash xossasi", "Свойство сравнения", "Property of comparison")(),
    gameLesson(),
    reviewPast(),
    reviewPast(),
  ]),
  quarter(2, [
    topic("11 dan 20 gacha boʻlgan sonlar", "Числа от 11 до 20", "Numbers from 11 to 20")(),
    topic("11 dan 20 gacha boʻlgan sonlarning oʻnlikda yozilishi", "Запись чисел от 11 до 20 через десяток", "Writing numbers from 11 to 20 with a ten")(),
    pairOf(11, 12),
    pairOf(13, 14),
    pairOf(15, 16),
    pairOf(17, 18),
    pairOf(19, 20),
    compare(),
    brackets(),
    brackets(),
    add20(),
    add20(),
    add20(),
    subtract20(),
    subtract20(),
    subtract20(),
    subtract20(),
    subtract20(),
    roundNumbers(),
    topic("21 dan 100 gacha boʻlgan sonlar", "Числа от 21 до 100", "Numbers from 21 to 100")(),
    read100(),
    read100(),
    compareTwoDigit(),
    compareTwoDigit(),
    addTwoDigit(),
    addTwoDigit(),
    subtractTwoDigit(),
    subtractTwoDigit(),
    addSubtractLink(),
    addSubtractLink(),
    topic("Qoʻshishning guruhlash xossasi", "Сочетательное свойство сложения", "Associative property of addition")(),
    topic("Bir nechta sonni qoʻshish", "Сложение нескольких чисел", "Adding several numbers")(),
    exercises(),
    strengthenPast(),
    strengthenPast(),
  ]),
];

/* ---------------------------------- 2-sinf --------------------------------- */

const addLike = (sum: string) => topic(`Sonlarni (${sum}) koʻrinishda qoʻshish`, `Сложение чисел вида (${sum})`, `Adding numbers like (${sum})`);
const subtractLike = (sum: string) => topic(`Sonlarni (${sum}) koʻrinishda ayirish`, `Вычитание чисел вида (${sum})`, `Subtracting numbers like (${sum})`);
const columnSubtract = topic("Ustun koʻrinishida ayirish", "Вычитание столбиком", "Column subtraction");
const sumMinusNumber = topic("Yigʻindidan sonni ayirish", "Вычитание числа из суммы", "Subtracting a number from a sum");
const numberMinusSum = topic("Sondan yigʻindini ayirish", "Вычитание суммы из числа", "Subtracting a sum from a number");
const readThreeDigit = topic("Uch xonali sonlarning oʻqilishi va yozilishi", "Чтение и запись трёхзначных чисел", "Reading and writing three-digit numbers");
const add1000 = topic("1000 gacha boʻlgan sonlarni qoʻshish", "Сложение чисел в пределах 1000", "Adding numbers up to 1000");
const subtract1000 = topic("1000 gacha boʻlgan sonlarni ayirish", "Вычитание чисел в пределах 1000", "Subtracting numbers up to 1000");

const grade2: Chapter[] = [
  quarter(1, [
    recall("1 dan 10 gacha boʻlgan sonlar", "Числа от 1 до 10", "Numbers from 1 to 10")(5),
    recall("1 dan 100 gacha boʻlgan sonlar", "Числа от 1 до 100", "Numbers from 1 to 100")(7),
    recall("Toʻgʻri va egri chiziqlar", "Прямые и кривые линии", "Straight and curved lines")(9),
    recall("Toʻgʻri toʻrtburchak va kvadrat", "Прямоугольник и квадрат", "Rectangle and square")(11),
    recall("Sonli va harfiy ifodalar", "Числовые и буквенные выражения", "Number and letter expressions")(13),
    recall("Tenglamalar", "Уравнения", "Equations")(15),
    recall("Oʻzaro teskari masalalar", "Взаимно обратные задачи", "Inverse problems")(17),
    topic("Sonlarni qoʻshish va ayirish", "Сложение и вычитание чисел", "Adding and subtracting numbers")(19),
    addLike("31 + 9")(21),
    review(23),
    subtractLike("40 – 2")(25),
    review(27),
    addLike("12 + 28")(29),
    review(31),
    subtractLike("50 – 32")(33),
    review(35),
    subtractLike("50 – 32")(37),
    review(39),
    test(1),
    mistakes(),
    addLike("25 + 6")(41),
    addLike("25 + 6")(43),
    review(45),
    subtractLike("33 – 7")(47),
    review(49),
    subtractLike("33 – 7")(51),
    review(53),
    topic("Ustun koʻrinishida qoʻshish va ayirish", "Сложение и вычитание столбиком", "Column addition and subtraction")(55),
    topic("Oʻnlikdan oʻtish bilan ustun koʻrinishida qoʻshish", "Сложение столбиком с переходом через десяток", "Column addition with carrying")(57),
    topic("Ustun koʻrinishida qoʻshish", "Сложение столбиком", "Column addition")(59),
    columnSubtract(61),
    columnSubtract(63),
    review(65),
    topic("Qoʻshish xossalari", "Свойства сложения", "Properties of addition")(67),
    sumMinusNumber(69),
    sumMinusNumber(71),
    numberMinusSum(73),
    numberMinusSum(75),
    review(77),
    review(79),
    review(81),
    review(83),
    test(2),
    mistakes(),
    finalLesson(),
  ]),
  quarter(2, [
    topic("Yuz. Yuztalab sanash", "Сотня. Счёт сотнями", "A hundred. Counting in hundreds")(5),
    readThreeDigit(7),
    readThreeDigit(9),
    readThreeDigit(11),
    review(13),
    topic("Uch xonali sonlarni taqqoslash", "Сравнение трёхзначных чисел", "Comparing three-digit numbers")(15),
    topic("1000 gacha boʻlgan sonlarni taqqoslash", "Сравнение чисел в пределах 1000", "Comparing numbers up to 1000")(17),
    review(19),
    add1000(21),
    add1000(23),
    add1000(25),
    review(27),
    subtract1000(29),
    subtract1000(31),
    review(33),
    review(35),
    test(3),
    mistakes(),
    topic("“Kasblarda matematika” loyihasi", "Проект «Математика в профессиях»", "Project: “Maths in professions”")(),
    topic("Yaxlit sondan ayirish", "Вычитание из круглого числа", "Subtracting from a round number")(37),
    review(39),
    topic("Bir nechta sonni ustun koʻrinishida qoʻshish", "Сложение нескольких чисел столбиком", "Column addition of several numbers")(41),
    review(43),
    review(45),
    topic("Metr, detsimetr, santimetr", "Метр, дециметр, сантиметр", "Metre, decimetre, centimetre")(47),
    review(49),
    review(51),
    review(53),
    topic("Detsimetr, santimetr, millimetr", "Дециметр, сантиметр, миллиметр", "Decimetre, centimetre, millimetre")(55),
    review(57),
    review(59),
    test(4),
    mistakes(),
    topic("“Matematik tadqiqotlar” loyihasi", "Проект «Математические исследования»", "Project: “Mathematical investigations”")(),
    finalLesson(),
  ]),
];

/* ---------------------------------- 3-sinf --------------------------------- */

const divideTwoByOne = topic("Ikki xonali sonni bir xonali songa boʻlish", "Деление двузначного числа на однозначное", "Dividing a two-digit number by a one-digit number");
const longDivideTwoByOne = topic("Ikki xonali sonni bir xonali songa burchak usulida boʻlish", "Деление двузначного числа на однозначное уголком", "Long division of a two-digit number by a one-digit number");
const longDivideThreeByOne = topic("Uch xonali sonni bir xonali songa burchak usulida boʻlish", "Деление трёхзначного числа на однозначное уголком", "Long division of a three-digit number by a one-digit number");

const grade3: Chapter[] = [
  quarter(1, [
    recall("1 dan 100 gacha boʻlgan sonlar", "Числа от 1 до 100", "Numbers from 1 to 100")(5),
    recall("1 dan 1000 gacha boʻlgan sonlar", "Числа от 1 до 1000", "Numbers from 1 to 1000")(7),
    recall("Amallar tartibi", "Порядок действий", "Order of operations")(9),
    recall("Uzunlik va perimetr", "Длина и периметр", "Length and perimeter")(11),
    recall("Masalalar yechish", "Решение задач", "Solving problems")(13),
    topic("Minglar", "Тысячи", "Thousands")(15),
    topic("Koʻp xonali sonlar", "Многозначные числа", "Multi-digit numbers")(17),
    review(19),
    readMultiDigit(21),
    readMultiDigit(23),
    readMultiDigit(25),
    topic("Koʻp xonali sonlarni taqqoslash", "Сравнение многозначных чисел", "Comparing multi-digit numbers")(27),
    review(29),
    roundNumbers(31),
    topic("Xona qoʻshiluvchilari yigʻindisi", "Сумма разрядных слагаемых", "Sum of place values")(33),
    topic("Koʻp xonali sonlarni qoʻshish", "Сложение многозначных чисел", "Adding multi-digit numbers")(35),
    review(37),
    review(39),
    topic("Koʻp xonali sonlarni ayirish", "Вычитание многозначных чисел", "Subtracting multi-digit numbers")(41),
    review(43),
    review(45),
    addSubtractMultiDigit(47),
    review(49),
    test(1),
    mistakes(),
    topic("Sonlarni 10, 100, 1000 ga koʻpaytirish", "Умножение чисел на 10, 100, 1000", "Multiplying by 10, 100 and 1000")(51),
    review(53),
    topic("Sonlarni 10, 100, 1000 ga boʻlish", "Деление чисел на 10, 100, 1000", "Dividing by 10, 100 and 1000")(55),
    review(57),
    topic("Koʻpaytirishning guruhlash xossasi", "Сочетательное свойство умножения", "Associative property of multiplication")(59),
    review(61),
    review(63),
    topic("Yaxlit sonlarni koʻpaytirish", "Умножение круглых чисел", "Multiplying round numbers")(65),
    review(67),
    review(69),
    topic("Yaxlit sonlarni bir xonali songa boʻlish", "Деление круглых чисел на однозначное число", "Dividing round numbers by a one-digit number")(71),
    review(73),
    topic("Yaxlit sonlarni boʻlish", "Деление круглых чисел", "Dividing round numbers")(75),
    review(77),
    review(79),
    topic("Masalalarni jadval yordamida yozish", "Запись задач с помощью таблицы", "Writing problems in a table")(81),
    review(83),
    test(2),
    mistakes(),
    review(),
  ]),
  quarter(2, [
    // Koʻp xonali sonlarni koʻpaytirish
    review(5),
    topic("Yigʻindini songa koʻpaytirish", "Умножение суммы на число", "Multiplying a sum by a number")(7),
    review(9),
    topic("Ayirmani songa koʻpaytirish", "Умножение разности на число", "Multiplying a difference by a number")(11),
    review(13),
    topic("Ikki xonali sonni bir xonali songa koʻpaytirish", "Умножение двузначного числа на однозначное", "Multiplying a two-digit number by a one-digit number")(15),
    review(17),
    review(19),
    topic("Ikki xonali sonni bir xonali songa ustun koʻrinishida koʻpaytirish", "Умножение двузначного числа на однозначное столбиком", "Column multiplication of a two-digit number by a one-digit number")(21),
    review(23),
    review(25),
    topic("Uch xonali sonni bir xonali songa ustun koʻrinishida koʻpaytirish", "Умножение трёхзначного числа на однозначное столбиком", "Column multiplication of a three-digit number by a one-digit number")(27),
    review(29),
    review(31),
    test(3),
    mistakes(),
    // Koʻp xonali sonlarni boʻlish
    topic("Yigʻindini songa boʻlish", "Деление суммы на число", "Dividing a sum by a number")(33),
    review(35),
    divideTwoByOne(37),
    divideTwoByOne(39),
    review(41),
    topic("Qoldiqli boʻlish", "Деление с остатком", "Division with a remainder")(43),
    topic("Qoldiqli boʻlish algoritmi", "Алгоритм деления с остатком", "Algorithm for division with a remainder")(45),
    review(47),
    longDivideTwoByOne(50),
    longDivideTwoByOne(53),
    review(55),
    longDivideThreeByOne(57),
    longDivideThreeByOne(59),
    longDivideThreeByOne(62),
    review(64),
    review(66),
    test(4),
    mistakes(),
    review(68),
  ]),
];

/* ---------------------------------- 4-sinf --------------------------------- */

const orderNoBrackets = topic("Qavssiz ifodalarda arifmetik amallarning bajarilish tartibi", "Порядок арифметических действий в выражениях без скобок", "Order of operations in expressions without brackets");
const orderBrackets = topic("Qavsli ifodalarda arifmetik amallarning bajarilish tartibi", "Порядок арифметических действий в выражениях со скобками", "Order of operations in expressions with brackets");
const divisibility = (a: number, b: number) => topic(`${a} ga va ${b} ga boʻlinish alomatlari`, `Признаки делимости на ${a} и на ${b}`, `Divisibility rules for ${a} and ${b}`);
const divideByTwoDigit = topic("Ikki xonali songa boʻlish. Tanlash", "Деление на двузначное число. Подбор", "Dividing by a two-digit number. Trial quotients");
const divideByThreeDigit = topic("Uch xonali songa boʻlish", "Деление на трёхзначное число", "Dividing by a three-digit number");
const readCompareMultiDigit = topic("Koʻp xonali sonlarning oʻqilishi, yozilishi va ularni taqqoslash", "Чтение, запись и сравнение многозначных чисел", "Reading, writing and comparing multi-digit numbers");
const multiplyDivideMultiDigit = topic("Koʻp xonali sonlarni koʻpaytirish va boʻlish", "Умножение и деление многозначных чисел", "Multiplying and dividing multi-digit numbers");
const towards = topic("Bir-biriga tomon yoʻnalishdagi harakatga doir masalalar", "Задачи на встречное движение", "Problems on motion towards each other");
const motionProblems = topic("Harakatga doir masalalarni yechish", "Решение задач на движение", "Solving motion problems");
const productivity = topic("Ish unumdorligiga doir masalalar", "Задачи на производительность труда", "Problems on work rate");
const price = topic("Narx, miqdor, qiymat", "Цена, количество, стоимость", "Price, quantity, cost");
const chartProblems = topic("Diagrammalar yordamida masalalar yechish", "Решение задач с помощью диаграмм", "Solving problems with charts");
const areHectare = topic("Ar va gektar – yuz oʻlchov birliklari", "Ар и гектар – единицы площади", "Are and hectare – units of area");

const grade4: Chapter[] = [
  quarter(1, [
    review(5),
    orderNoBrackets(7),
    orderNoBrackets(9),
    orderBrackets(11),
    orderBrackets(13),
    exercises(15),
    exercises(17),
    topic("Koʻp xonali sonni ikki xonali songa koʻpaytirish", "Умножение многозначного числа на двузначное", "Multiplying a multi-digit number by a two-digit number")(19),
    topic("Ikki xonali songa koʻpaytirish algoritmi", "Алгоритм умножения на двузначное число", "Algorithm for multiplying by a two-digit number")(21),
    topic("Ikki xonali songa koʻpaytirish", "Умножение на двузначное число", "Multiplying by a two-digit number")(23),
    topic("Uch xonali songa koʻpaytirish algoritmi", "Алгоритм умножения на трёхзначное число", "Algorithm for multiplying by a three-digit number")(25),
    topic("Uch xonali songa koʻpaytirish", "Умножение на трёхзначное число", "Multiplying by a three-digit number")(27),
    test(1),
    mistakes(),
    exercises(29),
    exercises(31),
    topic("Boʻluvchilar va karralilar", "Делители и кратные", "Divisors and multiples")(33),
    divisibility(5, 10)(35),
    divisibility(3, 9)(37),
    divisibility(2, 4)(39),
    exercises(41),
    exercises(45),
    divideByTwoDigit(47),
    divideByTwoDigit(49),
    divideByTwoDigit(51),
    divideByThreeDigit(53),
    divideByThreeDigit(55),
    exercises(57),
    exercises(59),
    test(2),
    mistakes(),
    topic("Xonalar va sinflar. Million", "Разряды и классы. Миллион", "Places and periods. A million")(61),
    topic("Xonalar va sinflar. Millionlar sinfi", "Разряды и классы. Класс миллионов", "Places and periods. The millions period")(63),
    readMultiDigit(65),
    readCompareMultiDigit(67),
    readCompareMultiDigit(69),
    addSubtractMultiDigit(71),
    addSubtractMultiDigit(73),
    multiplyDivideMultiDigit(75),
    multiplyDivideMultiDigit(77),
    exercises(79),
    test(3),
    mistakes(),
    exercises(81),
    strengthen(83),
  ]),
  quarter(2, [
    readMultiDigit(5),
    readMultiDigit(7),
    towards(9),
    towards(11),
    topic("Qarama-qarshi yoʻnalishdagi harakat", "Движение в противоположных направлениях", "Motion in opposite directions")(13),
    topic("Qarama-qarshi yoʻnalishdagi harakatga doir masalalar", "Задачи на движение в противоположных направлениях", "Problems on motion in opposite directions")(15),
    topic("Quvib yetish bilan bogʻliq harakat", "Движение вдогонку", "Catching-up motion")(17),
    topic("Quvib yetish bilan bogʻliq harakatga doir masalalar", "Задачи на движение вдогонку", "Problems on catching-up motion")(19),
    topic("Ortda qolish bilan bogʻliq harakat", "Движение с отставанием", "Falling-behind motion")(21),
    topic("Ortda qolish bilan bogʻliq harakatga doir masalalar", "Задачи на движение с отставанием", "Problems on falling-behind motion")(23),
    motionProblems(25),
    motionProblems(27),
    test(1),
    mistakes(),
    strengthen(29),
    productivity(31),
    productivity(33),
    revision("Mustahkamlash", "Закрепление", "Consolidation")(35),
    price(37),
    price(39),
    exercises(41),
    topic("Tarkibli tenglamalarni yechish", "Решение составных уравнений", "Solving compound equations")(43),
    strengthen(45),
    topic("Diagrammalar va ularning turlari", "Диаграммы и их виды", "Charts and their types")(48),
    chartProblems(50),
    chartProblems(52),
    strengthen(54),
    test(2),
    mistakes(),
    topic("Yassi geometrik shakllar. Perimetr", "Плоские геометрические фигуры. Периметр", "Flat geometric shapes. Perimeter")(56),
    topic("Shaklning yuzi", "Площадь фигуры", "Area of a shape")(58),
    topic("Toʻgʻri burchakli uchburchakning yuzi", "Площадь прямоугольного треугольника", "Area of a right triangle")(60),
    areHectare(62),
    areHectare(64),
    topic("“Shakllarning yuzlari” loyihasi", "Проект «Площади фигур»", "Project: “Areas of shapes”")(67),
  ]),
];

export const yearPlan = { 1: grade1, 2: grade2, 3: grade3, 4: grade4 };
