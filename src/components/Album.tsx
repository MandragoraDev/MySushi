"use client";

import { useState } from "react";
import { ACCESORIOS, descubiertos, ganados, puesto, type Eleccion, type Estado } from "@/lib/estado";
import { ALBUM, SUSHI, type Tipo } from "@/lib/sushi";
import { cambiar } from "@/lib/tienda";
import { BotonFavorito } from "./Comer";
import { Dialogo } from "./Dialogo";
import { Fugu, Sushi } from "./Dibujos";
import { Firma } from "./Firma";

export function Pestanas({ activa }: { activa: "album" | "historial" }) {
  return (
    <nav className="pestanas">
      <a className="boton rojo px" href="#">
        Comer
      </a>
      <a className="boton px" href="#album" aria-current={activa === "album" ? "page" : undefined}>
        Álbum
      </a>
      <a className="boton px" href="#historial" aria-current={activa === "historial" ? "page" : undefined}>
        Historial
      </a>
    </nav>
  );
}

export function Album({ estado }: { estado: Estado }) {
  const [visto, setVisto] = useState<Tipo | null>(null);
  const ya = descubiertos(estado);
  const mios = ganados(estado);
  const lleva = puesto(estado);
  const opciones: { id: Eleccion; nombre: string; como: string }[] = [...ACCESORIOS, { id: "ninguno", nombre: "Sin nada", como: "" }];

  return (
    <main className="album">
      <Pestanas activa="album" />
      <header>
        <h1 id="titulo" tabIndex={-1}>
          Álbum de sushi
        </h1>
        <p>
          Descubriste {ya.size} de {ALBUM.length} tipos. Toca uno para saber cómo reconocerlo.
        </p>
      </header>
      <div className="rejilla">
        {ALBUM.map((t) => (
          <button key={t} className={`ficha px${ya.has(t) ? "" : " no"}`} onClick={() => setVisto(t)}>
            <Sushi tipo={t} oculto={!ya.has(t)} />
            {SUSHI[t].nombre}
            {!ya.has(t) && <span>Sin probar</span>}
          </button>
        ))}
      </div>
      <header>
        <h2>Ropero del fugu</h2>
        <p>Los ganas comiendo. Toca uno para ponérselo.</p>
      </header>
      <div className="rejilla ropero">
        {opciones.map((a) => {
          const libre = a.id === "ninguno" || mios.some((m) => m === a.id);
          const activo = a.id === "ninguno" ? lleva === null : lleva === a.id;
          return (
            <button
              key={a.id}
              className={`ficha px${libre ? "" : " no"}`}
              disabled={!libre}
              aria-pressed={activo}
              onClick={() => cambiar((e) => ({ ...e, accesorio: a.id }))}
            >
              <Fugu n={22} accesorio={a.id === "ninguno" || a.id === "auto" ? null : a.id} conNumero={false} />
              {a.nombre}
              <span>{!libre ? a.como : activo ? "Puesto" : "Ponérselo"}</span>
            </button>
          );
        })}
      </div>
      <Firma />
      {visto && (
        <Dialogo titulo={SUSHI[visto].nombre} alCerrar={() => setVisto(null)}>
          <Sushi tipo={visto} />
          <p>Cómo reconocerlo: {SUSHI[visto].pista}</p>
          <BotonFavorito estado={estado} tipo={visto} />
        </Dialogo>
      )}
    </main>
  );
}
