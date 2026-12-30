"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { Clouds } from "@/components/landscape";
import { Logo } from "@/components/logo";
import { Shipper } from "@/components/shipper";
import { Story } from "@/components/story";
import { Stork } from "@/components/vehicles";

export default function HomePage() {
  return (
    <main>
      <div className="relative overflow-hidden bg-[#bfe0f5]">
        <Clouds />
        {/* La cigogne traverse le ciel, puis revient */}
        <motion.div
          className="pointer-events-none absolute top-24 w-56 sm:w-80"
          initial={{ left: "-40%" }}
          animate={{ left: ["-40%", "115%"], y: [40, -30, 50, 0] }}
          transition={{ duration: 15, repeat: Infinity, repeatDelay: 2, ease: "linear" }}
        >
          <Stork className="w-full" />
        </motion.div>

        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Logo />
          <Link href="/connexion" className="button-light">
            Se connecter
          </Link>
        </header>
        <section className="relative mx-auto max-w-6xl px-5 pb-24 pt-10">
          <h1 className="text-6xl font-extrabold leading-[0.88] tracking-tighter sm:text-8xl lg:text-[8.5rem]">
            {["Où part", "votre colis ?"].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.12em]">
                <motion.span
                  className="block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: i * 0.12, ease: [0.2, 0.9, 0.2, 1] }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <div className="mt-4">
            <Shipper />
          </div>
        </section>
      </div>
      <Story />
    </main>
  );
}
