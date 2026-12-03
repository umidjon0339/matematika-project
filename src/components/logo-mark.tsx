import { cn } from "@/lib/cn";

/**
 * Brand mark: the four arithmetic operations on a state-blue tile.
 * The "+" turns into "×" when the parent `.group` is hovered.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <rect width="40" height="40" rx="11" className="fill-brand" />
      <g
        fill="none"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path
          d="M9 13.5h9M13.5 9v9"
          className="origin-center transition-transform duration-500 ease-(--ease-spring) [transform-box:fill-box] group-hover:rotate-45"
        />
        <path d="M22.5 13.5h9" />
        <path d="M10 23.5l7 7M17 23.5l-7 7" />
        <path d="M22.5 27h9" />
      </g>
      <circle cx="27" cy="22.6" r="1.6" fill="white" />
      <circle cx="27" cy="31.4" r="1.6" fill="white" />
    </svg>
  );
}
