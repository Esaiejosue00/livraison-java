"use client";

import { AnimatePresence, motion, useSpring } from "motion/react";
import { useEffect } from "react";
import type { ParcelType } from "@/lib/api";

const looks: Record<ParcelType, { front: string; side: string; top: string; tape: string; note: string }> = {
  Standard: { front: "#d09c63", side: "#ad7a43", top: "#e2b680", tape: "#efd3a8", note: "" },
  Fragile: { front: "#d09c63", side: "#ad7a43", top: "#e2b680", tape: "#d32d1b", note: "FRAGILE" },
  Réfrigéré: { front: "#f4f9fc", side: "#bcd3e0", top: "#ffffff", tape: "#2a7fb0", note: "GARDER AU FROID" },
};
const turnOf: Record<ParcelType, number> = { Standard: 0, Fragile: 1, Réfrigéré: 2 };

const W = 280;
const H = 210;
const D = 200;

type Props = {
  type?: ParcelType;
  scale?: number;
  refused?: boolean;
  open?: boolean;
  /** Ce qui est écrit sur l'étiquette. */
  children: React.ReactNode;
};

/** Le colis en 3D : il suit la souris, tourne quand son type change, et peut s'ouvrir. */
export function Box({ type = "Standard", scale = 0.8, refused = false, open = false, children }: Props) {
  const look = looks[type];
  const rotateX = useSpring(-20, { stiffness: 60, damping: 14 });
  const rotateY = useSpring(-32, { stiffness: 60, damping: 14 });

  useEffect(() => {
    const base = -32 + turnOf[type] * 360; // un tour complet à chaque changement de type
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rotateY.jump(-32);
      return;
    }
    rotateY.set(base);
    const follow = (event: PointerEvent) => {
      rotateY.set(base + (event.clientX / window.innerWidth - 0.5) * 36);
      rotateX.set(-20 - (event.clientY / window.innerHeight - 0.5) * 20);
    };
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, [type, rotateX, rotateY]);

  const face = "absolute left-1/2 top-1/2 transition-colors duration-500";
  const place = (width: number, height: number, transform: string, background?: string) => ({
    width,
    height,
    background,
    marginLeft: -width / 2,
    marginTop: -height / 2,
    transform,
  });
  const flap = { type: "spring" as const, stiffness: 70, damping: 12 };

  return (
    <div className="relative mx-auto h-[400px] w-full max-w-[460px]" style={{ perspective: 1100 }}>
      <div className="absolute inset-x-12 bottom-6 h-10 rounded-[50%] bg-ink/25 blur-xl" />
      <motion.div
        className="absolute inset-0"
        animate={refused ? { x: [0, -16, 14, -10, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.45 }}
        style={{ transformStyle: "preserve-3d" }}
      >
        <motion.div
          className="absolute inset-0"
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          animate={{ scale }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
        >
          <div className={face} style={place(W, H, `rotateY(180deg) translateZ(${D / 2}px)`, look.side)} />
          <div className={face} style={place(D, H, `rotateY(-90deg) translateZ(${W / 2}px)`, look.side)} />
          <div className={face} style={place(D, H, `rotateY(90deg) translateZ(${W / 2}px)`, look.side)}>
            <Tape color={look.tape} note={look.note} />
          </div>
          <div className={face} style={place(W, D, `rotateX(-90deg) translateZ(${H / 2}px)`, look.side)} />

          {/* L'intérieur, visible seulement quand le colis s'ouvre */}
          <motion.div
            className={face}
            style={place(W - 4, D - 4, `rotateX(90deg) translateZ(${H / 2 - 6}px)`)}
            initial={false}
            animate={{ backgroundColor: open ? "#fff6cf" : "#6f4a22" }}
          />
          <div className={face} style={{ ...place(W, D, `rotateX(90deg) translateZ(${H / 2}px)`), transformStyle: "preserve-3d" }}>
            {(["left", "right"] as const).map((side) => (
              <motion.div
                key={side}
                className="absolute inset-y-0 w-1/2 overflow-hidden transition-colors duration-500"
                style={{ [side]: 0, background: look.top, originX: side === "left" ? 0 : 1 }}
                initial={false}
                animate={{ rotateY: open ? (side === "left" ? -125 : 125) : 0 }}
                transition={flap}
              >
                <div
                  className="absolute inset-y-0 w-[22px] transition-colors duration-500"
                  style={{ [side === "left" ? "right" : "left"]: 0, background: look.tape }}
                />
              </motion.div>
            ))}
          </div>

          <div className={face} style={place(W, H, `translateZ(${D / 2}px)`, look.front)}>
            <Tape color={look.tape} note="" />
            <div className="absolute inset-x-6 bottom-5 top-12 rounded-sm bg-white p-3 text-ink shadow-md">{children}</div>
            <AnimatePresence>
              {refused && (
                <motion.div
                  initial={{ scale: 2.4, opacity: 0, rotate: -14 }}
                  animate={{ scale: 1, opacity: 1, rotate: -14 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 22 }}
                  className="absolute inset-x-8 top-20 border-4 border-beak bg-white/90 py-1 text-center text-4xl font-extrabold text-beak"
                >
                  REFUSÉ
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function Tape({ color, note }: { color: string; note: string }) {
  return (
    <div
      className="absolute inset-y-0 left-1/2 flex w-11 -translate-x-1/2 items-center justify-center transition-colors duration-500"
      style={{ background: color }}
    >
      <span className="-rotate-90 whitespace-nowrap text-lg font-extrabold text-white">{note}</span>
    </div>
  );
}
