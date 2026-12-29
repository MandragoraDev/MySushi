"use client";

import { useSyncExternalStore } from "react";
import { estadoInicial, limpiar, type Estado } from "./estado";

const CLAVE = "sushi-tap";

let estado: Estado | null = null;
let seGuarda = true;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

const leer = (): Estado => {
  let crudo: string | null = null;
  try {
    crudo = localStorage.getItem(CLAVE);
    return crudo ? limpiar(JSON.parse(crudo)) : estadoInicial();
  } catch {
    // Si lo guardado no se entiende, queda una copia antes de empezar de nuevo
    try {
      if (crudo) localStorage.setItem(`${CLAVE}-copia`, crudo);
    } catch {
      seGuarda = false;
    }
    return estadoInicial();
  }
};

export const actual = (): Estado => (estado ??= leer());

export const cambiar = (f: (e: Estado) => Estado) => {
  estado = f(actual());
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
    seGuarda = true;
  } catch {
    seGuarda = false;
  }
  avisar();
};

const suscribir = (f: () => void) => {
  // Otra pestaña cambió la cuenta: se vuelve a leer
  const otra = (e: StorageEvent) => {
    if (e.key !== CLAVE && e.key !== null) return;
    estado = leer();
    avisar();
  };
  oyentes.add(f);
  window.addEventListener("storage", otra);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", otra);
  };
};

/** null mientras la página todavía no leyó el teléfono (en el servidor y al hidratar). */
export const useEstado = () => useSyncExternalStore<Estado | null>(suscribir, actual, () => null);
export const useSeGuarda = () => useSyncExternalStore(suscribir, () => seGuarda, () => true);

const oirHash = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};
export const useVista = () => useSyncExternalStore(oirHash, () => location.hash.slice(1), () => "");

const oirQuieto = (f: () => void) => {
  const m = matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
export const useQuieto = () =>
  useSyncExternalStore(oirQuieto, () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
