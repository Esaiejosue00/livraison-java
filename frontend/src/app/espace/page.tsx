"use client";

import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ControlRoom } from "@/components/control-room";
import { CourierRoad } from "@/components/courier-road";
import { ErrorNotice } from "@/components/error-notice";
import { Clouds } from "@/components/landscape";
import { Logo } from "@/components/logo";
import { type Moment, MomentScene } from "@/components/moments";
import { ParcelCard } from "@/components/parcel-card";
import { Shipper } from "@/components/shipper";
import {
  type ApiError,
  type Courier,
  get,
  isActive,
  type Parcel,
  post,
  toApiError,
  type User,
} from "@/lib/api";

/** Une seule page pour les trois rôles : Java n'envoie à chacun que les colis qu'il peut voir. */
export default function SpacePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [moment, setMoment] = useState<Moment | null>(null);

  const load = useCallback(async () => {
    try {
      const me = await get<User>("/auth/me");
      const list = await get<Parcel[]>("/parcels");
      if (me.role === "Administrateur") setCouriers(await get<Courier[]>("/couriers"));
      setParcels(list.reverse()); // le plus récent d'abord
      setUser(me);
    } catch (e) {
      const problem = toApiError(e);
      if (problem.exception === "NotLoggedInException") router.replace("/connexion");
      else setError(problem);
    }
  }, [router]);

  // Recharge toutes les 3 secondes : un changement fait par un autre utilisateur apparaît tout seul
  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 3000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  // Une scène dure 2,6 secondes, un message d'erreur 6 secondes
  useEffect(() => {
    if (!moment) return;
    const timer = setTimeout(() => setMoment(null), 2600);
    return () => clearTimeout(timer);
  }, [moment]);
  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 6000);
    return () => clearTimeout(timer);
  }, [error]);

  /** Envoie une action à Java. Renvoie false si elle est refusée. */
  async function act(path: string, params?: Record<string, string>) {
    setBusy(true);
    try {
      const parcel = await post<Parcel>(path, params);
      setError(null);
      if (parcel.status === "DELIVERED") setMoment({ kind: "delivered", parcel });
      await load();
      return true;
    } catch (e) {
      setError(toApiError(e));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await post("/auth/logout").catch(() => null);
    router.push("/");
  }

  if (!user) {
    return (
      <main className="mx-auto grid max-w-5xl gap-6 px-5 py-10">
        <ErrorNotice error={error} />
        {!error && [1, 2, 3].map((n) => <div key={n} className="h-44 animate-pulse rounded-3xl bg-line/60" />)}
      </main>
    );
  }

  const active = parcels.filter(isActive);
  const done = parcels.filter((p) => p.status === "DELIVERED" || p.status === "RETURNED");

  return (
    <>
      <AnimatePresence>{moment && <MomentScene moment={moment} onEnd={() => setMoment(null)} />}</AnimatePresence>
      <div className="pointer-events-none fixed inset-x-5 bottom-5 z-20 mx-auto max-w-lg">
        <ErrorNotice error={error} />
      </div>

      <div className="relative overflow-hidden bg-[#bfe0f5]">
        {user.role === "Client" && <Clouds />}
        <header className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
          <Logo />
          <div className="flex items-center gap-4">
            <p className="text-right leading-tight">
              <span className="block font-extrabold">{user.name}</span>
              <span className="max-sm:hidden">{user.role} </span>
              {user.id}
            </p>
            <button className="button-light" onClick={logout}>
              Quitter
            </button>
          </div>
        </header>
        {user.role === "Client" && (
          <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-4">
            <h1 className="text-5xl font-extrabold leading-[0.9] tracking-tighter sm:text-7xl">
              On l&apos;envoie où, {user.name} ?
            </h1>
            <Shipper
              onSent={(parcel) => {
                setMoment({ kind: "sent", parcel });
                load();
              }}
            />
          </div>
        )}
      </div>

      {user.role === "Livreur" && <CourierRoad courier={user as Courier} active={active} />}
      {user.role === "Administrateur" && (
        <ControlRoom
          parcels={parcels}
          couriers={couriers}
          busy={busy}
          onAssign={(parcel, courier) => act(`/parcels/${parcel.id}/assign`, { courierId: courier.id })}
        />
      )}

      <main className="mx-auto grid max-w-6xl gap-12 px-5 py-12">
        {user.role === "Client" ? (
          <ParcelList title="Mes colis" empty="Vous n'avez pas encore envoyé de colis." parcels={parcels} />
        ) : (
          <>
            <ParcelList title="En cours" empty="Aucun colis en cours de livraison." parcels={active}>
              {(parcel) =>
                user.role === "Livreur" && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {parcel.status === "ASSIGNED" ? (
                      <button className="button" disabled={busy} onClick={() => act(`/parcels/${parcel.id}/start`)}>
                        Partir livrer
                      </button>
                    ) : (
                      <>
                        <button className="button" disabled={busy} onClick={() => act(`/parcels/${parcel.id}/deliver`)}>
                          Colis livré
                        </button>
                        <button
                          className="button-light"
                          disabled={busy}
                          onClick={() => act(`/parcels/${parcel.id}/return`)}
                        >
                          Client absent, retourner
                        </button>
                      </>
                    )}
                  </div>
                )
              }
            </ParcelList>
            <ParcelList title="Terminés" empty="Aucun colis terminé pour l'instant." parcels={done} />
          </>
        )}
      </main>
    </>
  );
}

type ListProps = {
  title: string;
  empty: string;
  parcels: Parcel[];
  children?: (parcel: Parcel) => React.ReactNode;
};

function ParcelList({ title, empty, parcels, children }: ListProps) {
  return (
    <section>
      <h2 className="mb-4 text-4xl font-extrabold tracking-tight">{title}</h2>
      {parcels.length === 0 && <p className="text-soft">{empty}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {parcels.map((parcel) => (
            <ParcelCard key={parcel.id} parcel={parcel}>
              {children?.(parcel)}
            </ParcelCard>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
