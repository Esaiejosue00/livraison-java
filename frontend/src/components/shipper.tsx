"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box } from "@/components/box";
import { ErrorNotice } from "@/components/error-notice";
import { type ApiError, cities, get, type Parcel, type ParcelType, post, toApiError } from "@/lib/api";

const types: ParcelType[] = ["Standard", "Fragile", "Réfrigéré"];

/** Le colis en 3D et ses réglages. Avec onSent, il devient le formulaire d'envoi du client. */
export function Shipper({ onSent }: { onSent?: (parcel: Parcel) => void }) {
  const [type, setType] = useState<ParcelType>("Standard");
  const [city, setCity] = useState<Parcel["city"]>("RABAT");
  const [weight, setWeight] = useState(5);
  const [declaredValue, setDeclaredValue] = useState(1000);
  const [recipientName, setRecipientName] = useState("");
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
      const parcel = await post<Parcel>("/parcels", {
        type,
        city,
        weight: String(weight),
        declaredValue: String(declaredValue),
        recipientName,
      });
      setRecipientName("");
      setError(null);
      onSent?.(parcel);
    } catch (e) {
      setError(toApiError(e));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]">
      <Box type={type} scale={0.72 + weight / 215} refused={price === null && error !== null}>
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
        <fieldset>
          <legend className="mb-2 font-semibold">Type de colis</legend>
          <div className="flex flex-wrap gap-2">
            {types.map((name) => (
              <label
                key={name}
                className="cursor-pointer rounded-full border-2 border-line px-4 py-2 font-semibold transition-colors hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-beak"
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

        <Slider label="Poids" unit="kg" min={1} max={60} step={1} value={weight} onChange={setWeight} />
        {type === "Fragile" && (
          <Slider
            label="Valeur à assurer"
            unit="DH"
            min={100}
            max={5000}
            step={100}
            value={declaredValue}
            onChange={setDeclaredValue}
          />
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
            {price === null ? "Envoyer" : `Envoyer pour ${price} DH`}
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
