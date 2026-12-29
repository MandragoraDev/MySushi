"use client";

import { useSyncExternalStore } from "react";

type EventoInstalar = Event & { prompt: () => Promise<unknown> };

let evento: EventoInstalar | null = null;
const oyentes = new Set<() => void>();
const poner = (e: EventoInstalar | null) => {
  evento = e;
  oyentes.forEach((f) => f());
};

// El navegador avisa una sola vez y muy temprano, por eso se escucha al cargar
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    poner(e as EventoInstalar);
  });
  window.addEventListener("appinstalled", () => poner(null));
}

type Modo = "boton" | "iphone" | "nada";
const modo = (): Modo => {
  if (evento) return "boton";
  const instalada = matchMedia("(display-mode: standalone)").matches;
  return !instalada && /iPhone|iPad/.test(navigator.userAgent) ? "iphone" : "nada";
};

export function Instalar() {
  const m = useSyncExternalStore<Modo>(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    modo,
    () => "nada",
  );
  if (m === "nada") return null;
  if (m === "iphone") return <p className="nota">Para instalarla en tu iPhone, toca Compartir y luego Agregar a inicio.</p>;
  return (
    <button
      className="boton rojo px instalar"
      onClick={() => {
        void evento?.prompt();
        poner(null);
      }}
    >
      Instalar Sushi Tap
    </button>
  );
}
