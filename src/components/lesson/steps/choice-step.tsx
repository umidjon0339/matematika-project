"use client";

import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { StepApi } from "../lesson-player";
import { Panel } from "../parts";
import { GhostHand, useGuide } from "../guide";

/** Pick the right answer from a few options (e.g. a place name or a rule). */
export function ChoiceStep({
  figure,
  question,
  options,
  answer,
  fail,
  api,
}: {
  figure?: ReactNode;
  question: ReactNode;
  options: string[];
  answer: string;
  fail: string;
  api: StepApi;
}) {
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState<{ o: string; key: number } | null>(null);
  const guide = useGuide({ enabled: !solved, first: 8000, idle: 8000 });

  const choose = (o: string) => {
    if (solved) return;
    guide.poke();
    if (o === answer) {
      setSolved(true);
      setWrong(null);
      api.done();
    } else {
      setWrong((w) => ({ o, key: (w?.key ?? 0) + 1 }));
      api.fail(fail);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Panel className="items-center gap-5 py-6 text-center sm:py-8">
        {figure}
        <div className="font-book text-lg font-extrabold text-ink sm:text-xl">{question}</div>
      </Panel>

      <div className={cn("mt-6 grid gap-3", options.length > 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-3")}>
        {options.map((o) => (
          <motion.div
            key={`${o}-${wrong?.o === o ? wrong.key : 0}`}
            animate={wrong?.o === o ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
            transition={{ duration: 0.4 }}
            className="relative"
          >
            <Button
              variant={solved && o === answer ? "game-success" : "game-soft"}
              size="game"
              onClick={() => choose(o)}
              disabled={solved && o !== answer}
              className={cn(
                "w-full px-3 text-base whitespace-normal sm:text-lg",
                wrong?.o === o && "border-bad text-bad-ink",
                solved && o !== answer && "opacity-40",
              )}
            >
              {o}
            </Button>
            {o === answer && <GhostHand show={guide.show} />}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
