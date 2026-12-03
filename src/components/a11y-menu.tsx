"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EyeIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { A11Y_STORAGE_KEY as STORAGE_KEY } from "@/lib/a11y";

type Prefs = { fs: 0 | 1 | 2; gray: boolean };

function readPrefs(): Prefs {
  const d = document.documentElement.dataset;
  return { fs: (Number(d.fs) || 0) as Prefs["fs"], gray: d.gray === "1" };
}

function applyPrefs(p: Prefs) {
  const d = document.documentElement;
  if (p.fs) d.dataset.fs = String(p.fs);
  else delete d.dataset.fs;
  if (p.gray) d.dataset.gray = "1";
  else delete d.dataset.gray;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable (private mode) — settings still apply for this visit */
  }
}

export function A11yMenu({
  labels,
}: {
  labels: { open: string; textSize: string; sizes: string[]; grayscale: string; reset: string };
}) {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>({ fs: 0, gray: false });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const update = (next: Prefs) => {
    setPrefs(next);
    applyPrefs(next);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={labels.open}
        title={labels.open}
        aria-expanded={open}
        onClick={() => {
          if (!open) setPrefs(readPrefs());
          setOpen((v) => !v);
        }}
        className={cn(
          "grid size-10 place-items-center rounded-full ring-1 transition-[background-color,transform] active:scale-95",
          open ? "bg-ink text-white ring-ink" : "bg-surface text-ink ring-line hover:bg-paper",
        )}
      >
        <EyeIcon size={20} weight={open ? "fill" : "duotone"} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={labels.open}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            className="absolute right-0 top-12 z-50 w-[min(18rem,calc(100vw-2rem))] origin-top-right rounded-2xl bg-surface p-4 shadow-card-hover ring-1 ring-line"
          >
            <p className="text-sm font-semibold">{labels.textSize}</p>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-paper p-1">
              {labels.sizes.map((name, i) => {
                const active = prefs.fs === i;
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={active}
                    title={name}
                    onClick={() => update({ ...prefs, fs: i as Prefs["fs"] })}
                    className={cn(
                      "relative h-10 rounded-lg font-semibold transition-colors",
                      active ? "text-white" : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="a11y-size"
                        className="absolute inset-0 rounded-lg bg-ink"
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                      />
                    )}
                    <span className="relative" style={{ fontSize: `${14 + i * 3}px` }}>
                      A
                    </span>
                    <span className="sr-only">{name}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={prefs.gray}
              onClick={() => update({ ...prefs, gray: !prefs.gray })}
              className="mt-4 flex w-full items-center justify-between gap-3 text-left text-sm font-semibold"
            >
              {labels.grayscale}
              <span
                className={cn(
                  "relative h-6 w-10 shrink-0 rounded-full transition-colors",
                  prefs.gray ? "bg-brand" : "bg-line",
                )}
              >
                <motion.span
                  className="absolute top-1 left-1 size-4 rounded-full bg-white shadow-sm"
                  animate={{ x: prefs.gray ? 16 : 0 }}
                  transition={{ type: "spring", stiffness: 600, damping: 35 }}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => update({ fs: 0, gray: false })}
              className="mt-4 w-full rounded-xl py-2 text-sm text-ink-2 ring-1 ring-line hover:bg-paper hover:text-ink"
            >
              {labels.reset}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
