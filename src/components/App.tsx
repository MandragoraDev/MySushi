"use client";

import { useEffect, useRef } from "react";
import { useEstado, useVista } from "@/lib/tienda";
import { Album } from "./Album";
import { CuentaActual, VisitaGuardada } from "./Boleta";
import { Comer } from "./Comer";
import { Historial } from "./Historial";

export function App() {
  const estado = useEstado();
  const vista = useVista();
  const anterior = useRef(vista);

  useEffect(() => {
    if (anterior.current === vista) return;
    anterior.current = vista;
    window.scrollTo(0, 0);
    document.getElementById("titulo")?.focus({ preventScroll: true });
  }, [vista]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const guardar = async () => {
      await navigator.serviceWorker.register("/sw.js");
      const sw = await navigator.serviceWorker.ready;
      // Lo que ya se descargó en esta primera visita también queda para usar sin internet
      const urls = performance
        .getEntriesByType("resource")
        .map((r) => r.name)
        .filter((u) => u.startsWith(`${location.origin}/_next/static/`));
      sw.active?.postMessage(urls);
    };
    guardar().catch(() => {});
  }, []);

  if (!estado)
    return (
      <main className="cargando">
        <h1>Sushi Tap</h1>
        <p>Preparando la barra…</p>
      </main>
    );

  if (vista === "cuenta") return <CuentaActual estado={estado} />;
  if (vista === "album") return <Album estado={estado} />;
  const visita = vista.startsWith("visita-") && estado.visitas.find((v) => `visita-${v.id}` === vista);
  if (visita) return <VisitaGuardada key={visita.id} visita={visita} estado={estado} />;
  if (vista === "historial" || vista.startsWith("visita-")) return <Historial estado={estado} />;
  return <Comer estado={estado} />;
}
