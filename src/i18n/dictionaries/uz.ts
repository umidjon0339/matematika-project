const uz = {
  site: {
    name: "Matematika",
    tagline: "Milliy taʼlim platformasi",
    description:
      "Bogʻchadan universitetgacha matematikani bosqichma-bosqich oʻrganish uchun davlat taʼlim platformasi.",
  },
  nav: {
    home: "Bosh sahifa",
    skip: "Asosiy mazmunga oʻtish",
    language: "Til",
  },
  a11y: {
    open: "Maxsus imkoniyatlar",
    textSize: "Matn oʻlchami",
    sizes: ["Oddiy", "Katta", "Juda katta"],
    grayscale: "Oq-qora rejim",
    reset: "Asl holatga qaytarish",
  },
  home: {
    choose: "Taʼlim bosqichini tanlang",
  },
  levels: {
    kindergarten: {
      title: "Maktabgacha taʼlim",
      meta: "3–7 yosh",
      description: "Sanash, shakllar va mantiq — oʻyin orqali.",
    },
    school: {
      title: "Maktab",
      meta: "1–11-sinf",
      description: "Arifmetikadan algebra va geometriyagacha.",
    },
    university: {
      title: "Oliy taʼlim",
      meta: "Bakalavriat",
      description: "Analiz, algebra va ehtimollar nazariyasi.",
    },
  },
  school: {
    grade: "{n}-sinf",
    chapters: "{n} bob",
    topics: "{n} mavzu",
    book: "Darslik",
    workbook: "Mashq daftari",
    games: "Oʻyinlar",
    bookText: "Interaktiv dars — darslik asosida.",
    workbookText: "Darsdan keyin mustaqil mashqlar.",
    gamesText: "Oʻynab oʻrganish.",
    exercises: "{n} ta topshiriq",
    pageN: "{n}-bet",
    open: "Ochish",
    soon: "Tez orada",
    contents: "Boblar",
  },
  lesson: {
    check: "Tekshirish",
    start: "Boshlash",
    tasks: "{n} ta topshiriq",
    bookPage: "Darslik · {n}-bet",
    workbook: "Mashq daftariga oʻting",
    great: "Toʻgʻri!",
    oops: "Yana bir oʻylab koʻring",
    exitTitle: "Darsdan chiqasizmi?",
    exitText: "Natijalaringiz saqlanmaydi.",
    exitStay: "Davom ettirish",
    exitLeave: "Chiqish",
    fullscreen: "Toʻliq ekran",
    exitFullscreen: "Toʻliq ekrandan chiqish",
    next: "Davom etish",
    back: "Orqaga",
    finish: "Yakunlash",
    restart: "Qaytadan boshlash",
    toTopics: "Mavzularga qaytish",
    doneTitle: "Barakalla!",
    doneText: "Siz mavzuni muvaffaqiyatli takrorladingiz.",
    tryAgain: "Yana bir bor urinib koʻring",
    close: "Yopish",
    reset: "Qaytadan",
  },
  notFound: {
    title: "Sahifa topilmadi",
    text: "Siz izlagan sahifa mavjud emas yoki koʻchirilgan.",
    home: "Bosh sahifaga qaytish",
  },
};

export type Dictionary = typeof uz;
export default uz;
