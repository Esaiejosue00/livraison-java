"use client";

import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { Landscape } from "@/components/landscape";
import { Van } from "@/components/vehicles";

const steps = [
  ["Vous l'envoyez.", "Un nom, une ville, un poids. Le prix est connu avant de payer."],
  ["On le confie.", "Un colis lourd part en camionnette, jamais à vélo."],
  ["Il prend la route.", "Vous le voyez avancer depuis votre espace."],
  ["Il arrive.", "Même tard, chaque étape garde son heure."],
];

/** Le voyage du colis : c'est le défilement de la page qui fait avancer la camionnette et tomber la nuit. */
export function Story() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const distance = useTransform(scrollYProgress, (p) => p * 4200);
  const lights = useTransform(scrollYProgress, [0.6, 0.8], [0, 0.85]);
  const tilt = useTransform(distance, (d) => Math.sin(d / 40) * 0.7);
  const color = useTransform(scrollYProgress, [0.73, 0.76], ["#13212c", "#ffffff"]);

  return (
    <section ref={ref} className="relative h-[420vh]">
      <div className="sticky top-0 h-dvh overflow-hidden">
        <Landscape distance={distance} night={scrollYProgress} />
        <motion.div className="relative mx-auto max-w-6xl px-5" style={{ color }}>
          {steps.map(([title, text], i) => (
            <Caption key={title} index={i} progress={scrollYProgress} title={title} text={text} />
          ))}
        </motion.div>
        <motion.div className="absolute bottom-7 left-1/2 w-64 -translate-x-1/2 sm:w-96" style={{ rotate: tilt }}>
          <motion.div
            className="absolute left-[92%] top-[52%] h-24 w-72 bg-gradient-to-r from-[#ffe9a8] to-transparent sm:w-96"
            style={{ opacity: lights, clipPath: "polygon(0 35%, 100% 0, 100% 100%, 0 60%)" }}
          />
          <Van spin={distance} className="relative w-full" />
        </motion.div>
      </div>
    </section>
  );
}

type CaptionProps = { index: number; progress: MotionValue<number>; title: string; text: string };

function Caption({ index, progress, title, text }: CaptionProps) {
  const start = index / steps.length;
  const end = (index + 1) / steps.length;
  const last = index === steps.length - 1;
  const times = [Math.max(0, start - 0.02), start + 0.05, end - 0.06, end - 0.01];
  const opacity = useTransform(progress, times, [index === 0 ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(progress, times, [index === 0 ? 0 : 90, 0, 0, last ? 0 : -90]);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));

  return (
    <motion.div className="absolute inset-x-5 top-[11vh]" style={{ opacity, y, pointerEvents }}>
      <h2 className="text-6xl font-extrabold leading-[0.9] tracking-tight sm:text-8xl lg:text-9xl">{title}</h2>
      <p className="mt-5 max-w-md text-xl">{text}</p>
      {last && (
        <Link href="/connexion" className="mt-6 inline-block rounded-full bg-white px-7 py-4 text-lg font-bold text-ink hover:bg-beak hover:text-white">
          Envoyer mon colis
        </Link>
      )}
    </motion.div>
  );
}
