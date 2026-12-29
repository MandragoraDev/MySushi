"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Ventana encima de la página. Se cierra con Escape, con el botón o tocando afuera. */
export function Dialogo({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="px"
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault();
        alCerrar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) alCerrar();
      }}
    >
      <div className="dentro">
        <h2>{titulo}</h2>
        {children}
        <button className="boton px" onClick={alCerrar}>
          Cerrar
        </button>
      </div>
    </dialog>
  );
}
