"use client";

import { AnimatePresence, motion, useMotionValue } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box } from "@/components/box";
import { ErrorNotice } from "@/components/error-notice";
import { Landscape, useDrive } from "@/components/landscape";
import { Logo } from "@/components/logo";
import { type ApiError, post, toApiError, type User } from "@/lib/api";

// La première lettre de l'identifiant annonce le rôle
const roles: Record<string, string> = { C: "Client", L: "Livreur", A: "Administrateur" };

export default function LoginPage() {
  const router = useRouter();
  const distance = useDrive(true, 0.03);
  const night = useMotionValue(1);
  const [isNew, setIsNew] = useState(false);
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [created, setCreated] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [sending, setSending] = useState(false);

  /** Le colis s'ouvre, la lumière envahit l'écran, puis l'espace s'affiche. */
  function enter() {
    setOpen(true);
    setTimeout(() => setLeaving(true), 550);
    setTimeout(() => router.push("/espace"), 1250);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      if (isNew) {
        setCreated(await post<User>("/auth/register", { name, password }));
        setOpen(true);
      } else {
        await post<User>("/auth/login", { id, password });
        enter();
        return; // le bouton reste désactivé pendant l'animation
      }
    } catch (e) {
      setError(toApiError(e));
    }
    setSending(false);
  }

  const title = isNew ? name : id.toUpperCase();
  const role = isNew ? "Client" : (roles[id.trim().charAt(0).toUpperCase()] ?? "Qui êtes-vous ?");

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <Landscape distance={distance} night={night} />
      <div className="relative mx-auto max-w-6xl px-5 py-5 text-white">
        <Logo />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-2 px-5 pb-24 lg:min-h-[78dvh] lg:grid-cols-2">
        <div className="relative -my-10 lg:my-0">
          <motion.div
            className="absolute left-1/2 top-0 h-60 w-72 -translate-x-1/2 bg-gradient-to-t from-[#fff3c0] to-transparent blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: open ? 0.9 : 0 }}
          />
          {/* L'étiquette se remplit pendant la saisie */}
          <Box refused={error !== null} open={open} scale={0.95}>
            <div className="flex h-full flex-col justify-between">
              <span className="text-xs font-semibold">{role}</span>
              <p className="truncate text-4xl font-extrabold leading-none">{title || "À remplir"}</p>
              <div className="flex h-9 items-stretch gap-[3px]" aria-hidden="true">
                <AnimatePresence>
                  {[...password].slice(0, 26).map((_, i) => (
                    <motion.span
                      key={i}
                      className="origin-bottom bg-ink"
                      style={{ width: 2 + ((i * 5) % 4) * 1.6 }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      exit={{ scaleY: 0 }}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </Box>
        </div>

        <div className="relative rounded-3xl bg-white p-6 sm:p-9">
          {created ? (
            <div className="grid gap-4">
              <h1 className="text-4xl font-extrabold tracking-tight">Bienvenue {created.name}</h1>
              <p>Notez votre identifiant, il sert à vous connecter :</p>
              <motion.p
                className="text-8xl font-extrabold tabular-nums tracking-tighter"
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 140, damping: 11 }}
              >
                {created.id}
              </motion.p>
              <button className="button" disabled={leaving} onClick={enter}>
                Envoyer mon premier colis
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-5">
              <h1 className="text-4xl font-extrabold tracking-tight">
                {isNew ? "Créer votre compte" : "Ouvrir votre espace"}
              </h1>
              {isNew ? (
                <label key="name" className="grid gap-2 font-semibold">
                  Nom
                  <input
                    className="field"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    autoComplete="name"
                    required
                  />
                </label>
              ) : (
                <label key="id" className="grid gap-2 font-semibold">
                  Identifiant
                  <input
                    className="field uppercase placeholder:normal-case"
                    value={id}
                    onChange={(e) => {
                      setId(e.target.value);
                      setError(null);
                    }}
                    placeholder="Par exemple C004"
                    maxLength={8}
                    autoComplete="username"
                    required
                  />
                </label>
              )}
              <label className="grid gap-2 font-semibold">
                Mot de passe
                <input
                  type="password"
                  className="field"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  autoComplete={isNew ? "new-password" : "current-password"}
                  required
                />
              </label>
              <ErrorNotice error={error} />
              <button className="button" disabled={sending}>
                {isNew ? "Créer le compte" : "Ouvrir"}
              </button>
              <button
                type="button"
                className="cursor-pointer font-semibold underline underline-offset-4"
                onClick={() => {
                  setIsNew(!isNew);
                  setError(null);
                }}
              >
                {isNew ? "J'ai déjà un compte" : "Créer un compte client"}
              </button>
            </form>
          )}
        </div>
      </div>

      {leaving && (
        <motion.div
          className="fixed left-1/2 top-1/2 z-20 size-[10vmax] rounded-full bg-[#fff6cf]"
          initial={{ x: "-50%", y: "-50%", scale: 0 }}
          animate={{ x: "-50%", y: "-50%", scale: 18 }}
          transition={{ duration: 0.7, ease: "easeIn" }}
        />
      )}
    </main>
  );
}
