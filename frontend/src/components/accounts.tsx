"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ErrorNotice } from "@/components/error-notice";
import { Stork, Vehicle } from "@/components/vehicles";
import { type Account, type ApiError, post, put, toApiError, vehicles } from "@/lib/api";

const roles: Account["role"][] = ["Client", "Livreur", "Administrateur"];
const colors: Record<Account["role"], string> = {
  Client: "bg-[#bfe0f5]",
  Livreur: "bg-[#ffd45e]",
  Administrateur: "bg-[#f3a99f]",
};

/** Le badge d'une personne : sa couleur et son dessin dépendent de son rôle. */
export function Badge({ account }: { account: Omit<Account, "id"> & { id?: string } }) {
  return (
    <div className="overflow-hidden rounded-3xl border-2 border-ink bg-white text-ink">
      <div className={`relative flex h-36 items-end justify-center px-5 pb-3 transition-colors duration-500 ${colors[account.role]}`}>
        <span className="absolute left-1/2 top-3 h-3 w-14 -translate-x-1/2 rounded-full border-2 border-ink bg-white" />
        <motion.div
          key={account.role + account.vehicle}
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 16 }}
        >
          {account.role === "Livreur" && <Vehicle kind={account.vehicle ?? "BIKE"} className="h-24" />}
          {account.role === "Administrateur" && <Stork className="h-24" />}
          {account.role === "Client" && (
            <span className="flex h-20 w-24 justify-center rounded-md bg-kraft">
              <span className="h-full w-5 bg-white/85" />
            </span>
          )}
        </motion.div>
      </div>
      <div className="p-5">
        <p className="truncate text-2xl font-extrabold leading-tight">{account.name || "Son nom"}</p>
        <p className="text-soft">
          {account.role}
          {account.vehicle && `, ${vehicles[account.vehicle].label.toLowerCase()}`}
        </p>
        <div className="mt-3 flex items-end justify-between gap-4">
          <span className="text-xl font-extrabold tabular-nums">{account.id ?? "Nouveau"}</span>
          <span className="barcode h-6 w-24" />
        </div>
      </div>
    </div>
  );
}

type BoardProps = {
  accounts: Account[];
  /** L'administrateur connecté ne peut pas supprimer son propre compte. */
  meId: string;
  onCreate: () => void;
  onEdit: (account: Account) => void;
  onDelete: (account: Account) => void;
};

/** Tous les comptes, sous forme de badges accrochés. */
export function AccountsBoard({ accounts, meId, onCreate, onEdit, onDelete }: BoardProps) {
  const [search, setSearch] = useState("");
  const wanted = search.trim().toLowerCase();
  const found = accounts.filter((a) => `${a.id} ${a.name} ${a.role}`.toLowerCase().includes(wanted));

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <h2 className="mr-auto text-4xl font-extrabold tracking-tight">Comptes</h2>
        <input
          type="search"
          className="field max-w-64"
          placeholder="Nom, identifiant ou rôle"
          aria-label="Chercher un compte"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="button" onClick={onCreate}>
          Créer un compte
        </button>
      </div>
      {found.length === 0 && <p className="text-soft">Aucun compte ne correspond.</p>}
      <ul className="grid gap-x-5 gap-y-10 border-t-4 border-ink sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {found.map((account) => (
            <motion.li
              key={account.id}
              layout
              className="min-w-0"
              style={{ originY: 0 }}
              initial={{ rotate: -14, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ y: 200, rotate: 18, opacity: 0 }}
              whileHover={{ rotate: [0, 3, -2, 1, 0], transition: { duration: 0.9 } }}
              transition={{ type: "spring", stiffness: 90, damping: 7 }}
            >
              <span className="mx-auto block h-8 w-3 bg-beak" />
              <Badge account={account} />
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="button-light" onClick={() => onEdit(account)} aria-label={`Modifier ${account.name}`}>
                  Modifier
                </button>
                {account.id !== meId && (
                  <button
                    className="button-light"
                    onClick={() => onDelete(account)}
                    aria-label={`Supprimer ${account.name}`}
                  >
                    Supprimer
                  </button>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}

/** Crée un compte, ou modifie celui qu'on lui donne. Le badge change pendant qu'on écrit. */
export function AccountForm({ account, onDone }: { account?: Account; onDone: () => void }) {
  const [role, setRole] = useState<Account["role"]>(account?.role ?? "Livreur");
  const [name, setName] = useState(account?.name ?? "");
  const [password, setPassword] = useState("");
  const [vehicle, setVehicle] = useState<NonNullable<Account["vehicle"]>>(account?.vehicle ?? "BIKE");
  const [error, setError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    const fields: Record<string, string> = { name, password };
    if (role === "Livreur") fields.vehicle = vehicle;
    try {
      if (account) await put(`/users/${account.id}`, fields);
      else await post("/users", { ...fields, role });
      onDone();
    } catch (e) {
      setError(toApiError(e));
      setSaving(false);
    }
  }

  return (
    <div className="grid items-center gap-8 sm:grid-cols-[1fr_1.3fr]">
      <motion.div
        className="mx-auto w-full max-w-64"
        initial={{ rotate: -8 }}
        animate={{ rotate: -3 }}
        transition={{ type: "spring", stiffness: 90, damping: 6 }}
      >
        <Badge account={{ id: account?.id, name, role, vehicle: role === "Livreur" ? vehicle : undefined }} />
      </motion.div>

      <form onSubmit={save} className="grid gap-5 rounded-3xl bg-white p-6">
        {!account && <Choice legend="Rôle" options={roles.map((r) => [r, r])} value={role} onChange={setRole} />}
        <label className="grid gap-2 font-semibold">
          Nom
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
        </label>
        <label className="grid gap-2 font-semibold">
          {account ? "Nouveau mot de passe" : "Mot de passe"}
          <input
            type="password"
            className="field"
            autoComplete="new-password"
            placeholder={account ? "Vide : garder l'ancien" : "4 caractères au moins"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={100}
            required={!account}
          />
        </label>
        {role === "Livreur" && (
          <Choice
            legend="Véhicule"
            options={(Object.keys(vehicles) as (keyof typeof vehicles)[]).map((v) => [v, vehicles[v].label])}
            value={vehicle}
            onChange={setVehicle}
          />
        )}
        <ErrorNotice error={error} />
        <button className="button" disabled={saving}>
          {account ? "Enregistrer" : "Créer le compte"}
        </button>
      </form>
    </div>
  );
}

type ChoiceProps<T extends string> = {
  legend: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
};

/** Un choix parmi quelques boutons. */
function Choice<T extends string>({ legend, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([option, label]) => (
          <label key={option} className="choice">
            <input
              type="radio"
              name={legend}
              className="sr-only"
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
