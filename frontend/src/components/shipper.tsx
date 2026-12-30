"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box } from "@/components/box";
import { ErrorNotice } from "@/components/error-notice";
import { type ApiError, cities, get, type Parcel, type ParcelType, post, put, toApiError, type User } from "@/lib/api";

const types: ParcelType[] = ["Standard", "Fragile", "Réfrigéré"];

type Props = {
  /** Sans onSent, on ne fait qu'estimer un prix. */
  onSent?: (parcel: Parcel) => void;
  /** Le colis à modifier. Son type ne change pas : un objet Java garde sa classe. */
  parcel?: Parcel;
  /** Pour l'administrateur : le client qui envoie est à choisir dans cette liste. */
  clients?: User[];
};

/** Le colis en 3D et ses réglages : pour estimer un prix, envoyer un colis ou en modifier un. */
export function Shipper({ onSent, parcel, clients }: Props) {
  const [type, setType] = useState<ParcelType>(parcel?.type ?? "Standard");
  const [city, setCity] = useState<Parcel["city"]>(parcel?.city ?? "RABAT");
  const [weight, setWeight] = useState(parcel?.weight ?? 5);
  const [declaredValue, setDeclaredValue] = useState(parcel?.declaredValue ?? 1000);
  const [recipientName, setRecipientName] = useState(parcel?.recipientName ?? "");
  const [customerId, setCustomerId] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [sending, setSending] = useState(false);

  // Demande le prix à Java à chaque changement (calculateFee de la bonne classe)
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const result = await get<number>("/price", {
          type,
          city,
          weight: String(weight),
          declaredValue: String(declaredValue),
        });
        if (current) {
          setPrice(result);
          setError(null);
        }
      } catch (e) {
        if (current) {
          setPrice(null);
          setError(toApiError(e));
        }
      }
    }, 120);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [type, city, weight, declaredValue]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      const fields = {
        city,
        weight: String(weight),
        declaredValue: String(declaredValue),
        recipientName,
      };
      const saved = parcel
        ? await put<Parcel>(`/parcels/${parcel.id}`, fields)
        : await post<Parcel>("/parcels", { ...fields, type, customerId });
      if (!parcel) setRecipientName("");
      setError(null);
      onSent?.(saved);
    } catch (e) {
      setError(toApiError(e));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]">
      <Box type={type} scale={0.72 + Math.min(weight, 60) / 215} refused={price === null && error !== null}>
        <div className="flex h-full flex-col justify-between">
          <div className="flex justify-between text-xs font-semibold">
            <span>Casablanca</span>
            <span>{weight} kg</span>
          </div>
          <p className="text-3xl font-extrabold leading-none">{cities[city]}</p>
          <div className="flex items-end justify-between gap-4">
            <div className="barcode h-8 flex-1" />
            <span className="text-2xl font-extrabold leading-none tabular-nums">
              {price === null ? "" : `${price} DH`}
            </span>
          </div>
        </div>
      </Box>

      <form onSubmit={send} className="grid gap-5 rounded-3xl bg-white p-6 shadow-[0_30px_60px_-30px_rgba(19,33,44,.45)] sm:p-8">
        {!parcel && (
          <fieldset>
            <legend className="mb-2 font-semibold">Type de colis</legend>
            <div className="flex flex-wrap gap-2">
              {types.map((name) => (
                <label
                  key={name}
                  className="choice"
                >
                  <input
                    type="radio"
                    name="type"
                    className="sr-only"
                    checked={type === name}
                    onChange={() => setType(name)}
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <label className="grid gap-2 font-semibold">
          Ville d&apos;arrivée
          <select className="field" value={city} onChange={(e) => setCity(e.target.value as Parcel["city"])}>
            {Object.entries(cities).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <Slider label="Poids" unit="kg" min={1} max={Math.max(60, weight)} step={1} value={weight} onChange={setWeight} />
        {type === "Fragile" && (
          <Slider
            label="Valeur à assurer"
            unit="DH"
            min={100}
            max={Math.max(5000, declaredValue)}
            step={100}
            value={declaredValue}
            onChange={setDeclaredValue}
          />
        )}

        {clients && (
          <label className="grid gap-2 font-semibold">
            Client qui envoie
            <select className="field" value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
              <option value="">Choisir un client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} ({client.id})
                </option>
              ))}
            </select>
          </label>
        )}

        {onSent && (
          <label className="grid gap-2 font-semibold">
            Destinataire
            <input
              className="field"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              maxLength={100}
              required
            />
          </label>
        )}

        <ErrorNotice error={error} />

        {onSent ? (
          <button className="button" disabled={sending || price === null}>
            {parcel ? "Enregistrer" : "Envoyer"}
            {price !== null && ` pour ${price} DH`}
          </button>
        ) : (
          <Link href="/connexion" className="button text-center">
            {price === null ? "Envoyer un colis" : `Envoyer ce colis pour ${price} DH`}
          </Link>
        )}
      </form>
    </div>
  );
}

type SliderProps = {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
};

function Slider({ label, unit, value, onChange, ...limits }: SliderProps) {
  return (
    <label className="grid gap-2 font-semibold">
      <span className="flex justify-between">
        {label}
        <span className="tabular-nums">
          {value} {unit}
        </span>
      </span>
      <input type="range" {...limits} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
