import { Fragment } from "react";

/** Text with stacked fractions {3/4} and highlighted digits [5]. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\{[^{}]+\/[^{}]+\}|\[\d\])/).map((part, i) => {
        if (part.startsWith("{")) {
          const [top, bottom] = part.slice(1, -1).split("/");
          return (
            <span key={i} className="mx-[0.12em] inline-flex flex-col items-center align-middle text-[0.82em] leading-[1.15]">
              <span className="px-[0.2em]">{top}</span>
              <span className="sr-only">/</span>
              <span className="w-full border-t-[0.11em] border-current px-[0.2em] text-center">{bottom}</span>
            </span>
          );
        }
        if (part.startsWith("["))
          return (
            <span key={i} className="text-book-orange underline decoration-[0.12em] underline-offset-[0.14em]">
              {part.slice(1, -1)}
            </span>
          );
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** The same text without marks, for speech and labels. */
export const plain = (text: string) => text.replace(/[{}[\]]/g, "");

/** Short content is drawn big; sentences smaller. */
export const sizeOf = (text: string) => {
  const n = plain(text).length;
  return n <= 12 ? "text-5xl sm:text-7xl lg:text-8xl" : n <= 28 ? "text-3xl sm:text-5xl lg:text-6xl" : n <= 70 ? "text-2xl sm:text-3xl lg:text-4xl" : "text-xl sm:text-2xl lg:text-3xl";
};
