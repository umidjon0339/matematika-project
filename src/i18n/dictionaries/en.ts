import type { Dictionary } from "./uz";

const en: Dictionary = {
  site: {
    name: "Mathematics",
    tagline: "National learning platform",
    description:
      "The national platform for learning mathematics step by step — from kindergarten to university.",
  },
  nav: {
    home: "Home",
    skip: "Skip to main content",
    language: "Language",
  },
  a11y: {
    open: "Accessibility",
    textSize: "Text size",
    sizes: ["Default", "Large", "Extra large"],
    grayscale: "Grayscale mode",
    reset: "Reset settings",
  },
  home: {
    choose: "Choose your level of education",
  },
  levels: {
    kindergarten: {
      title: "Preschool",
      meta: "Ages 3–7",
      description: "Counting, shapes and logic — through play.",
    },
    school: {
      title: "School",
      meta: "Grades 1–11",
      description: "From arithmetic to algebra and geometry.",
    },
    university: {
      title: "Higher education",
      meta: "Bachelor’s",
      description: "Analysis, algebra and probability theory.",
    },
  },
  school: {
    grade: "Grade {n}",
    chapters: "{n} chapters",
    topics: "{n} topics",
    book: "Textbook",
    workbook: "Workbook",
    games: "Games",
    bookText: "Interactive lesson based on the textbook.",
    workbookText: "Exercises to practise on your own.",
    gamesText: "Learn by playing.",
    exercises: "{n} exercises",
    pageN: "p. {n}",
    open: "Open",
    soon: "Coming soon",
    contents: "Chapters",
  },
  lesson: {
    check: "Check",
    start: "Start",
    tasks: "{n} tasks",
    bookPage: "Textbook · p. {n}",
    workbook: "Now open your workbook",
    great: "Correct!",
    oops: "Think again",
    exitTitle: "Leave the lesson?",
    exitText: "Your progress won’t be saved.",
    exitStay: "Keep going",
    exitLeave: "Leave",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    next: "Continue",
    back: "Back",
    finish: "Finish",
    restart: "Start again",
    toTopics: "Back to topics",
    doneTitle: "Well done!",
    doneText: "You have reviewed the topic.",
    tryAgain: "Not quite — try again",
    close: "Close",
    reset: "Again",
  },
  notFound: {
    title: "Page not found",
    text: "The page you are looking for does not exist or has been moved.",
    home: "Back to home",
  },
};

export default en;
