"use client";

import { motion } from "motion/react";
import { cities, type Parcel } from "@/lib/api";
import { Stork } from "@/components/vehicles";

export type Moment = { kind: "sent" | "delivered"; parcel: Parcel };

const colors = ["#d32d1b", "#d09c63", "#ffd45e", "#2a7fb0", "#ffffff"];

/** Une courte scène plein écran : le colis s'envole, ou il est livré. */
export function MomentScene({ moment, onEnd }: { moment: Moment; onEnd: () => void }) {
  const sent = moment.kind === "sent";
  return (
    <motion.div
      role="status"
      className={`fixed inset-0 z-30 grid cursor-pointer place-items-center overflow-hidden px-5 text-center ${sent ? "bg-[#bfe0f5]" : "bg-ink text-white"}`}
      initial={{ clipPath: "circle(0% at 50% 60%)" }}
      animate={{ clipPath: "circle(120% at 50% 60%)" }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.3, 0.8, 0.2, 1] }}
      onClick={onEnd}
    >
      <p className="text-6xl font-extrabold leading-[0.9] tracking-tighter sm:text-8xl">
        {sent ? `Direction ${cities[moment.parcel.city]}` : "Livré !"}
        <span className="mt-6 block text-xl font-semibold leading-normal tracking-normal">
          {sent
            ? `Le colis ${moment.parcel.id} est enregistré.`
            : `${moment.parcel.recipientName} a reçu le colis ${moment.parcel.id}.`}
        </span>
      </p>
      {sent ? (
        <motion.div
          className="absolute w-72 sm:w-[28rem]"
          initial={{ left: "-40%", top: "62%" }}
          animate={{ left: "115%", top: "2%", rotate: [0, -8, -14] }}
          transition={{ duration: 2.4, ease: "easeInOut" }}
        >
          <Stork className="w-full" />
        </motion.div>
      ) : (
        Array.from({ length: 70 }, (_, i) => {
          const angle = (i * 137.5 * Math.PI) / 180;
          const reach = 24 + ((i * 13) % 38);
          return (
            <motion.span
              key={i}
              className="absolute left-1/2 top-1/2 h-4 w-2.5"
              style={{ background: colors[i % colors.length] }}
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{
                x: `${Math.cos(angle) * reach}vw`,
                y: [0, `${Math.sin(angle) * reach - 14}vh`, "70vh"],
                rotate: (i % 2 ? 1 : -1) * 540,
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 2.4, times: [0, 0.35, 1], ease: "easeOut" }}
            />
          );
        })
      )}
    </motion.div>
  );
}
