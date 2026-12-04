/**
 * Base-ten blocks in the textbook's place colours, drawn to scale: one small
 * cube is `--u` wide, a ten is exactly ten of them in a row, a hundred is ten
 * tens side by side, a thousand is ten hundreds one behind another. From ten
 * thousand on the same three shapes repeat (true scale would not fit a screen).
 */

const colour = (exp: number) =>
  exp > 5
    ? { face: "#5b6b82", top: "#aeb9c9", side: "#3f4d63", line: "#1f2937" }
    : {
        face: `var(--color-pv${exp})`,
        top: `var(--color-pv${exp}-tint)`,
        side: `color-mix(in oklab, var(--color-pv${exp}) 70%, var(--color-pv${exp}-ink))`,
        line: `var(--color-pv${exp}-ink)`,
      };

/** Front face (w × h, in tenths of `--u`), 3D depth d, and the grid on the front. */
export const shapes = [
  { w: 10, h: 10, d: 0, cols: 1, rows: 1 },
  { w: 10, h: 100, d: 0, cols: 1, rows: 10 },
  { w: 100, h: 100, d: 0, cols: 10, rows: 10 },
  { w: 100, h: 100, d: 30, cols: 10, rows: 10 },
  { w: 10, h: 100, d: 4, cols: 1, rows: 10 },
  { w: 100, h: 100, d: 12, cols: 10, rows: 10 },
  { w: 100, h: 100, d: 40, cols: 10, rows: 10 },
];

export function BlockShape({ exp }: { exp: number }) {
  const { w, h, d, cols, rows } = shapes[exp];
  const c = colour(exp);
  const stroke = { stroke: c.line, strokeWidth: 1, strokeLinejoin: "round" as const, vectorEffect: "non-scaling-stroke" as const };
  const lines = [
    ...Array.from({ length: cols - 1 }, (_, i) => `M${((i + 1) * w) / cols} ${d}v${h}`),
    ...Array.from({ length: rows - 1 }, (_, i) => `M0 ${d + ((i + 1) * h) / rows}h${w}`),
  ].join("");
  return (
    <svg
      viewBox={`0 0 ${w + d} ${h + d}`}
      style={{ width: `calc(var(--u) * ${(w + d) / 10})`, height: `calc(var(--u) * ${(h + d) / 10})` }}
      aria-hidden="true"
      className="block shrink-0 overflow-visible"
    >
      {d > 0 && (
        <>
          <path d={`M0 ${d}L${d} 0h${w}L${w} ${d}z`} style={{ fill: c.top }} {...stroke} />
          <path d={`M${w} ${d}L${w + d} 0v${h}L${w} ${h + d}z`} style={{ fill: c.side }} {...stroke} />
        </>
      )}
      <rect x="0" y={d} width={w} height={h} style={{ fill: c.face }} {...stroke} />
      <path d={lines} fill="none" style={{ stroke: c.line }} strokeWidth="1" vectorEffect="non-scaling-stroke" opacity="0.55" />
    </svg>
  );
}
