import type { Band } from "@/content/education";

/** Colour per grade range: 1–4 warm, 5–9 green, 10–11 blue. */
export const bandStyles: Record<Band, { soft: string; accent: string; ink: string; bar: string }> = {
  primary: { soft: "bg-kinder-soft", accent: "text-kinder", ink: "text-kinder-ink", bar: "bg-kinder" },
  lower: { soft: "bg-school-soft", accent: "text-school", ink: "text-school-ink", bar: "bg-school" },
  upper: { soft: "bg-uni-soft", accent: "text-uni", ink: "text-uni-ink", bar: "bg-uni" },
};
