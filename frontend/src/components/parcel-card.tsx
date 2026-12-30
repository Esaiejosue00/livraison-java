"use client";

import { motion } from "motion/react";
import { Vehicle } from "@/components/vehicles";
import { cities, type Parcel, type Status, statusLabels } from "@/lib/api";

const steps: Status[] = ["REGISTERED", "ASSIGNED", "IN_TRANSIT", "DELIVERED"];

/** Un colis et son trajet. Les boutons de chaque rôle sont donnés dans children. */
export function ParcelCard({ parcel, children }: { parcel: Parcel; children?: React.ReactNode }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="rounded-3xl border-2 border-line bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h3 className="text-2xl font-extrabold leading-tight">{cities[parcel.city]}</h3>
          <p className="text-soft">
            Pour {parcel.recipientName}, de la part de {parcel.customer.name}
          </p>
        </div>
        <p className="text-2xl font-extrabold tabular-nums">{parcel.fee} DH</p>
      </div>
      <p className="mt-2 font-semibold">
        {parcel.id}, {parcel.type.toLowerCase()}, {parcel.weight} kg
        {parcel.courier && `, livré par ${parcel.courier.name}`}
      </p>
      <Journey parcel={parcel} />
      {children}
    </motion.article>
  );
}

/** Le petit colis avance sur la route à chaque changement d'état. */
function Journey({ parcel }: { parcel: Parcel }) {
  const returned = parcel.status === "RETURNED";
  const path = returned ? [...steps.slice(0, 3), "RETURNED" as Status] : steps;
  const position = (path.indexOf(parcel.status) / 3) * 100;

  return (
    <div className="mt-12">
      <div className="relative mx-3 h-7">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
        <motion.div
          className={`absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full ${returned ? "bg-beak" : "bg-ink"}`}
          initial={{ width: 0 }}
          animate={{ width: `${position}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 14 }}
        />
        {/* Sur la route, on voit le vrai véhicule du livreur ; sinon, le colis */}
        <motion.div
          className="absolute bottom-3 w-14 -translate-x-1/2"
          initial={{ left: "0%" }}
          animate={{ left: `${position}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 14 }}
        >
          {parcel.status === "IN_TRANSIT" && parcel.courier ? (
            <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>
              <Vehicle kind={parcel.courier.vehicle} className="w-full" />
            </motion.div>
          ) : (
            <span className="mx-auto flex size-9 justify-center rounded bg-kraft">
              <span className="h-full w-2 bg-white/85" />
            </span>
          )}
        </motion.div>
      </div>
      <ol className="mt-2 flex justify-between text-sm">
        {path.map((step, index) => {
          const event = parcel.events.find((e) => e.status === step);
          const align = index === 0 ? "text-left" : index === 3 ? "text-right" : "text-center";
          return (
            <li key={step} className={`w-1/4 ${align} ${event ? "font-semibold" : "text-soft"}`}>
              {statusLabels[step]}
              {event && (
                <time className="block font-normal text-soft" dateTime={event.date}>
                  {new Date(event.date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </time>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
