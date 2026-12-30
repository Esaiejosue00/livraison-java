"use client";

import { useMotionValue } from "motion/react";
import { Landscape, useDrive } from "@/components/landscape";
import { Vehicle } from "@/components/vehicles";
import type { Courier, Parcel } from "@/lib/api";

/** Le ciel suit la vraie heure : 0 en plein jour, 1 la nuit. */
function nightNow() {
  const hour = new Date().getHours();
  if (hour >= 8 && hour < 16) return 0;
  if (hour === 7 || hour === 16) return 0.4;
  if (hour === 17) return 0.7;
  return 1;
}

/** Le livreur sur la route. Il roule dès qu'un de ses colis est en route. */
export function CourierRoad({ courier, active }: { courier: Courier; active: Parcel[] }) {
  const moving = active.some((p) => p.status === "IN_TRANSIT");
  const distance = useDrive(moving, 0.28);
  const night = useMotionValue(nightNow());
  const dark = nightNow() > 0.6;

  return (
    <section className="relative h-[62vh] min-h-[430px] overflow-hidden">
      <Landscape distance={distance} night={night} />
      <div className={`relative mx-auto max-w-6xl px-5 pt-8 ${dark ? "text-white" : ""}`}>
        <h1 className="max-w-3xl text-5xl font-extrabold leading-[0.9] tracking-tighter sm:text-7xl">
          {moving ? "En route !" : active.length > 0 ? `${active.length} colis vous attendent` : "Rien à livrer pour l'instant"}
        </h1>
      </div>
      <div className="absolute bottom-6 left-1/2 w-52 -translate-x-1/2 sm:w-72">
        <Vehicle kind={courier.vehicle} spin={distance} className="w-full" />
      </div>
    </section>
  );
}
