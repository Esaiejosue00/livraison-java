"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ApiError } from "@/lib/api";

/** Montre l'exception lancée par Java. */
export function ErrorNotice({ error }: { error: ApiError | null }) {
  return (
    <div role="alert">
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key={error.exception + error.message}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: [10, -8, 5, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-xl bg-beak px-5 py-4 text-white"
          >
            <p className="font-mono text-sm">{error.exception}</p>
            <p className="font-semibold">{error.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
