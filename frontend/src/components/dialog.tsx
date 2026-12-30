"use client";

import { useEffect, useRef } from "react";

/** Une fenêtre par-dessus la page. <dialog> gère déjà la touche Échap et le clavier. */
export function Dialog({ title, wide, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`dialog m-auto w-[calc(100%-1.5rem)] overflow-x-hidden overscroll-contain rounded-[2rem] bg-[#bfe0f5] p-5 text-ink sm:p-8 ${wide ? "max-w-5xl" : "max-w-3xl"}`}
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <h2 className="text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-5xl">{title}</h2>
        <button type="button" className="button-light shrink-0" onClick={onClose}>
          Fermer
        </button>
      </div>
      {children}
    </dialog>
  );
}

type DialogProps = { title: string; wide?: boolean; onClose: () => void; children: React.ReactNode };
