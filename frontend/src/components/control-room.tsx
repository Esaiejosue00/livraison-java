"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Vehicle } from "@/components/vehicles";
import { cities, type Courier, isActive, type Parcel, vehicles } from "@/lib/api";

// Longitude et latitude, pour placer les villes les unes par rapport aux autres
const places: Record<Parcel["city"], [number, number]> = {
  CASABLANCA: [-7.59, 33.57],
  RABAT: [-6.84, 34.02],
  MARRAKECH: [-8.0, 31.63],
  FES: [-5.0, 34.03],
  TANGER: [-5.8, 35.76],
  AGADIR: [-9.6, 30.42],
  OUJDA: [-1.91, 34.68],
};
const point = (city: Parcel["city"]) => ({ x: (places[city][0] + 10.4) * 100, y: (36.6 - places[city][1]) * 100 });
const depot = point("CASABLANCA");

/** Une route courbe entre le dépôt et la ville. */
function route(city: Parcel["city"]) {
  const { x, y } = point(city);
  const bend = 0.22;
  return `M${depot.x} ${depot.y}Q${(depot.x + x) / 2 + (y - depot.y) * bend} ${(depot.y + y) / 2 - (x - depot.x) * bend} ${x} ${y}`;
}

type Props = {
  parcels: Parcel[];
  couriers: Courier[];
  busy: boolean;
  /** Renvoie false si Java a refusé. */
  onAssign: (parcel: Parcel, courier: Courier) => Promise<boolean>;
};

/** Le poste de contrôle : la carte vivante, et les colis à déposer sur un livreur. */
export function ControlRoom({ parcels, couriers, busy, onAssign }: Props) {
  const [over, setOver] = useState<string | null>(null);
  const [refusedBy, setRefusedBy] = useState<string | null>(null);
  const waiting = parcels.filter((p) => p.status === "REGISTERED");
  const active = parcels.filter(isActive);
  const canDrag = window.matchMedia("(pointer: fine)").matches; // au doigt, on utilise les boutons

  function courierUnder(event: MouseEvent | TouchEvent | PointerEvent) {
    if (!("clientX" in event)) return null;
    const target = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((element) => element.closest<HTMLElement>("[data-courier]"))
      .find(Boolean);
    return target?.dataset.courier ?? null;
  }

  async function assign(parcel: Parcel, courierId: string | null) {
    setOver(null);
    const courier = couriers.find((c) => c.id === courierId);
    if (!courier || busy) return;
    setRefusedBy(null);
    if (!(await onAssign(parcel, courier))) setRefusedBy(courier.id);
  }

  return (
    <section className="bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-[1.15fr_1fr]">
        <NetworkMap parcels={active} />

        <div className="grid content-start gap-6">
          <h1 className="text-5xl font-extrabold leading-[0.9] tracking-tighter sm:text-6xl">
            {waiting.length === 0 ? "Tout est confié." : `${waiting.length} colis à confier`}
          </h1>
          <ul className="grid grid-cols-2 gap-3">
            {couriers.map((courier) => {
              const load = active.filter((p) => p.courier?.id === courier.id).length;
              const { label, maxWeight, maxParcels } = vehicles[courier.vehicle];
              const refused = refusedBy === courier.id;
              return (
                <motion.li
                  key={courier.id}
                  data-courier={courier.id}
                  animate={{
                    scale: over === courier.id ? 1.06 : 1,
                    x: refused ? [0, -12, 10, -6, 0] : 0,
                    backgroundColor: over === courier.id ? "#ffd45e" : refused ? "#ffb4a8" : "#bfe0f5",
                  }}
                  onAnimationComplete={() => refused && setTimeout(() => setRefusedBy(null), 900)}
                  className="rounded-3xl p-4 text-ink"
                >
                  <Vehicle kind={courier.vehicle} className="h-20 max-w-full" />
                  <p className="mt-2 text-2xl font-extrabold leading-tight">{courier.name}</p>
                  <p className="text-sm">
                    {label}, {maxWeight} kg au plus
                  </p>
                  <p className="mt-2 text-sm font-semibold">
                    {load} colis sur {maxParcels}
                  </p>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full bg-ink transition-[width] duration-500"
                      style={{ width: `${(load / maxParcels) * 100}%` }}
                    />
                  </div>
                </motion.li>
              );
            })}
          </ul>

          {waiting.length > 0 && canDrag && <p>Faites glisser un colis sur un livreur.</p>}
          <ul className="grid gap-3 sm:grid-cols-2">
            {waiting.map((parcel) => (
              <motion.li
                key={parcel.id}
                layout
                drag={canDrag && !busy}
                dragSnapToOrigin
                whileDrag={{ scale: 1.08, rotate: -4, zIndex: 20 }}
                onDrag={(event) => setOver(courierUnder(event))}
                onDragEnd={(event) => assign(parcel, courierUnder(event))}
                className={`relative overflow-hidden rounded-lg bg-kraft p-4 text-ink ${canDrag ? "cursor-grab active:cursor-grabbing" : ""}`}
              >
                <span
                  className={`absolute inset-y-0 right-7 w-6 ${parcel.type === "Fragile" ? "bg-beak" : parcel.type === "Réfrigéré" ? "bg-[#2a7fb0]" : "bg-[#efd3a8]"}`}
                />
                <p className="text-2xl font-extrabold leading-tight">{cities[parcel.city]}</p>
                <p className="font-semibold">
                  {parcel.id}, {parcel.weight} kg
                </p>
                <p className="text-sm">{parcel.type}</p>
                <div className="relative mt-3 flex flex-wrap gap-2">
                  {couriers.map((courier) => (
                    <button
                      key={courier.id}
                      className="cursor-pointer rounded-full bg-ink px-3 py-1.5 text-sm font-semibold text-white hover:bg-beak disabled:opacity-50"
                      disabled={busy}
                      onClick={() => assign(parcel, courier.id)}
                    >
                      {courier.name}
                    </button>
                  ))}
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Les routes depuis Casablanca. Les colis en route avancent en boucle : c'est une illustration, pas un GPS. */
function NetworkMap({ parcels }: { parcels: Parcel[] }) {
  const moving = parcels.filter((p) => p.status === "IN_TRANSIT");
  const names = Object.keys(cities) as Parcel["city"][];
  return (
    <svg viewBox="0 0 960 680" className="h-auto w-full self-start" role="img" aria-label={`${moving.length} colis en route`}>
      {names.map((city) => {
        const used = parcels.some((p) => p.city === city);
        return (
          <g key={city} fill="none">
            <path d={route(city)} stroke="#5d7c92" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
            {used && (
              <motion.path
                d={route(city)}
                stroke="#ffd45e"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4, ease: "easeInOut" }}
              />
            )}
          </g>
        );
      })}
      {names.map((city) => {
        const { x, y } = point(city);
        const isDepot = city === "CASABLANCA";
        const count = parcels.filter((p) => p.city === city).length;
        return (
          <g key={city}>
            {(isDepot || count > 0) && (
              <motion.circle
                cx={x}
                cy={y}
                r={16}
                fill={isDepot ? "#d32d1b" : "#ffd45e"}
                animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
            <circle cx={x} cy={y} r={isDepot ? 14 : 9} fill={isDepot ? "#d32d1b" : count > 0 ? "#ffd45e" : "#fff"} />
            <text
              x={isDepot ? x - 26 : x + 20}
              y={isDepot ? y + 8 : y + 34}
              textAnchor={isDepot ? "end" : "start"}
              fill="#fff"
              fontSize="26"
              fontWeight="700"
            >
              {cities[city]}
            </text>
          </g>
        );
      })}
      {moving.map((parcel, i) => (
        <g key={parcel.id}>
          <rect x="-14" y="-14" width="28" height="28" rx="4" fill="#d09c63" />
          <rect x="-4" y="-14" width="8" height="28" fill="#fff" />
          <animateMotion dur="5s" begin={`${-i * 1.3}s`} repeatCount="indefinite" path={route(parcel.city)} />
        </g>
      ))}
    </svg>
  );
}
