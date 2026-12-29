"use client";

import { dinero, porPieza, puesto, resumen, total, type Estado } from "@/lib/estado";
import { fechaBreve } from "@/lib/imagen";
import { SUSHI } from "@/lib/sushi";
import { Pestanas } from "./Album";
import { Fugu } from "./Dibujos";
import { Firma } from "./Firma";
import { Instalar } from "./Instalar";

const en = (lugar: string) => (lugar ? ` en ${lugar}` : "");

export function Historial({ estado }: { estado: Estado }) {
  const { visitas } = estado;
  const r = resumen(visitas);
  const campeona = visitas.find((v) => total(v.conteo) === r.record);
  const mejor = r.mejor && porPieza(r.mejor.pago, total(r.mejor.conteo));

  return (
    <main className="historial">
      <Pestanas activa="historial" />
      <header>
        <h1 id="titulo" tabIndex={-1}>
          {campeona ? `Tu récord es de ${r.record}${en(campeona.lugar)}` : "Todavía no hay visitas"}
        </h1>
        {!campeona && <p>Cuando termines de comer, guarda tu visita y aparece aquí con su fugu.</p>}
      </header>
      {visitas.length > 0 && (
        <>
          <dl>
            <div>
              <dt>Piezas en {visitas.length === 1 ? "1 visita" : `${visitas.length} visitas`}</dt>
              <dd>{r.piezas}</dd>
            </div>
            <div>
              <dt>Promedio por visita</dt>
              <dd>{r.promedio}</dd>
            </div>
            {r.favorito && (
              <div>
                <dt>El que más comes</dt>
                <dd>{SUSHI[r.favorito].nombre}</dd>
              </div>
            )}
            {r.mejor && mejor !== null && (
              <div>
                <dt>Mejor precio por pieza{en(r.mejor.lugar)}</dt>
                <dd>{dinero(mejor, r.mejor.moneda)}</dd>
              </div>
            )}
          </dl>
          <ul className="visitas">
            {visitas.map((v) => {
              const n = total(v.conteo);
              const cada = porPieza(v.pago, n);
              return (
                <li key={v.id}>
                  <a className="px" href={`#visita-${v.id}`}>
                    <Fugu n={n} accesorio={puesto(estado)} />
                    <span className="oculto">{n} piezas, </span>
                    <strong>{v.lugar || "Sin nombre"}</strong>
                    <span>{fechaBreve(v.inicio)}</span>
                    {cada !== null && <span>{dinero(cada, v.moneda)} por pieza</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <Instalar />
      <p className="nota">Todo se guarda solo en este dispositivo.</p>
      <Firma />
    </main>
  );
}
