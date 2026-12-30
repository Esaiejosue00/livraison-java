"use client";

import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AccountForm, AccountsBoard, Badge } from "@/components/accounts";
import { ControlRoom } from "@/components/control-room";
import { CourierRoad } from "@/components/courier-road";
import { DeleteConfirm } from "@/components/delete-confirm";
import { Dialog } from "@/components/dialog";
import { ErrorNotice } from "@/components/error-notice";
import { Clouds } from "@/components/landscape";
import { Logo } from "@/components/logo";
import { type Moment, MomentScene } from "@/components/moments";
import { ParcelCard } from "@/components/parcel-card";
import { Shipper } from "@/components/shipper";
import {
  type Account,
  type ApiError,
  cities,
  type Courier,
  get,
  isActive,
  type Parcel,
  post,
  toApiError,
  type User,
} from "@/lib/api";

/** La fenêtre ouverte. Sans compte ni colis, on en crée un nouveau. */
type Panel =
  | { kind: "account"; account?: Account }
  | { kind: "parcel"; parcel?: Parcel }
  | { kind: "delete"; account?: Account; parcel?: Parcel };

/** Une seule page pour les trois rôles : Java n'envoie à chacun que les colis qu'il peut voir. */
export default function SpacePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [moment, setMoment] = useState<Moment | null>(null);

  const load = useCallback(async () => {
    try {
      const me = await get<User>("/auth/me");
      const list = await get<Parcel[]>("/parcels");
      if (me.role === "Administrateur") {
        setCouriers(await get<Courier[]>("/couriers"));
        setAccounts(await get<Account[]>("/users"));
      }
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

  const closePanel = () => setPanel(null);
  const donePanel = () => {
    setPanel(null);
    load();
  };

  /** Modifier et supprimer, tant que le colis n'est pas chez un livreur. */
  const manage = (parcel: Parcel) =>
    !isActive(parcel) && (
      <div className="mt-5 flex flex-wrap gap-2">
        {parcel.status === "REGISTERED" && (
          <button className="button-light" onClick={() => setPanel({ kind: "parcel", parcel })}>
            Modifier
          </button>
        )}
        <button className="button-light" onClick={() => setPanel({ kind: "delete", parcel })}>
          Supprimer
        </button>
      </div>
    );

  return (
    <>
      {panel?.kind === "account" && (
        <Dialog title={panel.account ? `Modifier ${panel.account.name}` : "Nouveau compte"} onClose={closePanel}>
          <AccountForm account={panel.account} onDone={donePanel} />
        </Dialog>
      )}
      {panel?.kind === "parcel" && (
        <Dialog wide title={panel.parcel ? `Modifier le colis ${panel.parcel.id}` : "Nouveau colis"} onClose={closePanel}>
          <Shipper
            parcel={panel.parcel}
            clients={panel.parcel ? undefined : accounts.filter((a) => a.role === "Client")}
            onSent={(parcel) => {
              if (!panel.parcel) setMoment({ kind: "sent", parcel });
              donePanel();
            }}
          />
        </Dialog>
      )}
      {panel?.kind === "delete" && (
        <Dialog
          title={`Supprimer ${panel.account ? panel.account.name : `le colis ${panel.parcel?.id}`} ?`}
          onClose={closePanel}
        >
          <DeleteConfirm
            path={panel.account ? `/users/${panel.account.id}` : `/parcels/${panel.parcel?.id}`}
            onCancel={closePanel}
            onDone={donePanel}
          >
            {panel.account && <Badge account={panel.account} />}
            {panel.parcel && <ParcelLabel parcel={panel.parcel} />}
          </DeleteConfirm>
        </Dialog>
      )}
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
          <ParcelList title="Mes colis" empty="Vous n'avez pas encore envoyé de colis." parcels={parcels}>
            {manage}
          </ParcelList>
        ) : user.role === "Administrateur" ? (
          <>
            <ParcelList
              title="Tous les colis"
              empty="Aucun colis pour l'instant."
              parcels={parcels}
              action={
                <button className="button" onClick={() => setPanel({ kind: "parcel" })}>
                  Créer un colis
                </button>
              }
            >
              {manage}
            </ParcelList>
            <AccountsBoard
              accounts={accounts}
              meId={user.id}
              onCreate={() => setPanel({ kind: "account" })}
              onEdit={(account) => setPanel({ kind: "account", account })}
              onDelete={(account) => setPanel({ kind: "delete", account })}
            />
          </>
        ) : (
          <>
            <ParcelList title="En cours" empty="Aucun colis en cours de livraison." parcels={active}>
              {(parcel) => (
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
              )}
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
  action?: React.ReactNode;
  children?: (parcel: Parcel) => React.ReactNode;
};

function ParcelList({ title, empty, parcels, action, children }: ListProps) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-4xl font-extrabold tracking-tight">{title}</h2>
        {action}
      </div>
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

/** L'étiquette du colis, celle qui se déchire quand on le supprime. */
function ParcelLabel({ parcel }: { parcel: Parcel }) {
  return (
    <div className="rounded-lg bg-kraft p-5">
      <div className="grid gap-3 rounded-sm bg-white p-4">
        <p className="flex justify-between font-semibold">
          {parcel.id} <span>{parcel.weight} kg</span>
        </p>
        <p className="text-3xl font-extrabold leading-none">{cities[parcel.city]}</p>
        <p className="truncate">Pour {parcel.recipientName}</p>
        <div className="barcode h-8" />
      </div>
    </div>
  );
}
