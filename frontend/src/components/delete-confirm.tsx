"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { type ApiError, del, toApiError } from "@/lib/api";

// Une déchirure en zigzag, au milieu
const cut = "56% 0, 47% 14%, 55% 28%, 45% 44%, 54% 60%, 46% 76%, 53% 88%, 48% 100%";
const halves = [
  { clipPath: `polygon(0 0, ${cut}, 0 100%)`, x: -70, rotate: -22 },
  { clipPath: `polygon(100% 0, ${cut}, 100% 100%)`, x: 70, rotate: 22 },
];

type Props = {
  path: string;
  onCancel: () => void;
  onDone: () => void;
  /** Ce qu'on supprime : son badge ou son étiquette, qui se déchire. */
  children: React.ReactNode;
};

export function DeleteConfirm({ path, onCancel, onDone, children }: Props) {
  const [state, setState] = useState<"asking" | "sending" | "torn">("asking");
  const [error, setError] = useState<ApiError | null>(null);

  async function confirm() {
    setState("sending");
    setError(null);
    try {
      await del(path);
      setState("torn");
      setTimeout(onDone, 800);
    } catch (e) {
      setError(toApiError(e));
      setState("asking");
    }
  }

  return (
    <div className="grid items-center gap-8 sm:grid-cols-2">
      <div className="mx-auto grid w-full max-w-64">
        {halves.map(({ clipPath, x, rotate }, index) => (
          <motion.div
            key={clipPath}
            aria-hidden={index === 1}
            className="col-start-1 row-start-1"
            style={{ clipPath }}
            animate={state === "torn" ? { x, rotate, y: 160, opacity: 0 } : { x: 0, rotate: 0, y: 0, opacity: 1 }}
            transition={{ duration: 0.75, ease: [0.5, 0, 0.8, 0.5] }}
          >
            {children}
          </motion.div>
        ))}
      </div>
      <div className="grid gap-5">
        <p className="text-xl font-semibold">Cette suppression est définitive.</p>
        <ErrorNotice error={error} />
        <div className="flex flex-wrap gap-3">
          <button className="button bg-beak hover:bg-ink" disabled={state !== "asking"} onClick={confirm}>
            Supprimer
          </button>
          <button className="button-light" disabled={state !== "asking"} onClick={onCancel}>
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}
