"use client";

import { useRef, useState } from "react";
import {
  CANTIDADES,
  alternarFavorito,
  contar,
  deshacer,
  ordenCinta,
  puesto,
  sumar,
  total,
  type Estado,
} from "@/lib/estado";
import { frase, reaccion } from "@/lib/frases";
import { sonar } from "@/lib/sonido";
import { ALBUM, SUSHI, type Tipo } from "@/lib/sushi";
import { actual, cambiar, useQuieto, useSeGuarda } from "@/lib/tienda";
import { ALTO_SUSHI, ANCHO_SUSHI, COLORES_PLATO, dibujarSushi } from "@/pixel/sushi";
import { Dialogo } from "./Dialogo";
import { Escena, Sushi } from "./Dibujos";

const colorDe = (t: Tipo) => COLORES_PLATO[(ALBUM.indexOf(t) + 4) % 4]!;

/** Una copia del sushi vuela del plato a la boca del fugu. */
const volar = (t: Tipo, desde: HTMLElement, hasta: HTMLElement) => {
  const origen = desde.querySelector("canvas");
  if (!origen) return;
  const a = origen.getBoundingClientRect();
  const b = hasta.getBoundingClientRect();
  const c = document.createElement("canvas");
  c.width = ANCHO_SUSHI;
  c.height = ALTO_SUSHI;
  dibujarSushi(c.getContext("2d")!, t);
  c.className = "vuela";
  c.style.width = `${a.width}px`;
  document.body.append(c);
  const anim = c.animate(
    [
      { transform: `translate(${a.left}px, ${a.top}px)` },
      { transform: `translate(${b.left + b.width / 2 - a.width / 2}px, ${b.top + b.height * 0.66}px) scale(0.5)` },
    ],
    { duration: 320, easing: "steps(8)" },
  );
  anim.onfinish = anim.oncancel = () => c.remove();
};

export function Comer({ estado }: { estado: Estado }) {
  const quieto = useQuieto();
  const seGuarda = useSeGuarda();
  const escena = useRef<HTMLButtonElement>(null);
  const espera = useRef<{ id: number; x: number; y: number } | null>(null);
  const fueLargo = useRef(false);
  const finFiesta = useRef(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const [bocado, setBocado] = useState(0);
  const [fiesta, setFiesta] = useState(0);
  const [elegido, setElegido] = useState<Tipo | null>(null);

  const conteo = contar(estado.sesion.toques);
  const n = total(conteo);

  const comer = (t: Tipo, cuantas: number, plato?: HTMLElement) => {
    const antes = actual();
    const ahora = Date.now();
    cambiar((e) => sumar(e, t, cuantas, ahora));
    const r = reaccion(antes, actual());
    // Una celebración se queda un momento aunque sigas tocando
    if (r?.fiesta || ahora > finFiesta.current) setAviso(r?.texto ?? null);
    if (r?.fiesta) finFiesta.current = ahora + 2500;
    setBocado((b) => b + 1);
    if (r?.fiesta) setFiesta((f) => f + 1);
    if (estado.sonido) sonar(r?.fiesta ? "fiesta" : "comer");
    navigator.vibrate?.(r?.fiesta ? [30, 50, 30] : 15);
    if (plato && escena.current && !quieto) volar(t, plato, escena.current);
  };

  const soltar = () => {
    if (espera.current) clearTimeout(espera.current.id);
    espera.current = null;
  };
  const elegir = (t: Tipo) => {
    soltar();
    fueLargo.current = true;
    setElegido(t);
  };

  return (
    <main className="comer">
      <button ref={escena} className="mesa" onClick={() => comer("misterio", 1)} aria-label={`Sumar una pieza sin elegir el tipo. Llevas ${n}.`}>
        <Escena n={n} accesorio={puesto(estado)} bocado={bocado} fiesta={fiesta} />
      </button>
      <div className="panel">
        <h1 className="oculto" id="titulo" tabIndex={-1}>
          Sushi Tap
        </h1>
        <div className="dice">
          <div className="dialogo px">
            <p aria-live="polite">
              {seGuarda ? (aviso ?? frase(estado)) : "Este navegador no me deja guardar. Si cierras la página, se pierde la cuenta."}
            </p>
          </div>
          <button
            className="boton cuadrado px"
            aria-pressed={estado.sonido}
            aria-label="Sonido"
            title={estado.sonido ? "Sonido encendido" : "Sonido apagado"}
            onClick={() => {
              if (!estado.sonido) sonar("comer");
              cambiar((e) => ({ ...e, sonido: !e.sonido }));
            }}
          >
            <svg viewBox="0 0 14 12" width="28" height="24" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M0 4h2V3h1V2h1V1h2v10H4v-1H3V9H2V8H0z" />
              {estado.sonido ? (
                <path d="M8 4h1v4H8zM10 2h1v1h1v6h-1v1h-1V9h1V3h-1z" />
              ) : (
                <path d="M8 4h1v1h1v1h1V5h1V4h1v1h-1v1h-1v1h1v1h1v1h-1V8h-1V7h-1v1H9v1H8V8h1V7h1V6H9V5H8z" />
              )}
            </svg>
          </button>
        </div>
        <ul className="cinta">
          {ordenCinta(estado.favoritos).map((t) => (
            <li key={t}>
              <button
                className="plato"
                aria-label={`Sumar ${SUSHI[t].nombre}. Llevas ${conteo[t] ?? 0}.`}
                onPointerDown={(e) => {
                  fueLargo.current = false;
                  soltar();
                  if (e.button === 0) espera.current = { id: window.setTimeout(() => elegir(t), 450), x: e.clientX, y: e.clientY };
                }}
                onPointerMove={(e) => {
                  const d = espera.current;
                  if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) soltar();
                }}
                onPointerUp={soltar}
                onPointerCancel={soltar}
                onPointerLeave={soltar}
                onContextMenu={(e) => {
                  e.preventDefault();
                  elegir(t);
                }}
                onClick={(e) => {
                  // El clic que llega al soltar después de mantener presionado no cuenta
                  if (fueLargo.current && e.detail > 0) return;
                  comer(t, 1, e.currentTarget);
                }}
              >
                <Sushi tipo={t} plato={colorDe(t)} />
                {SUSHI[t].nombre}
                {estado.favoritos.includes(t) && <Corazon />}
                {conteo[t] ? <b>{conteo[t]}</b> : null}
              </button>
            </li>
          ))}
        </ul>
        <nav className="pie">
          <button
            className="boton px"
            disabled={n === 0}
            onClick={() => {
              cambiar(deshacer);
              finFiesta.current = 0;
              setAviso(null);
            }}
          >
            Deshacer
          </button>
          <a className="boton px" href="#album">
            Álbum
          </a>
          <a className="boton rojo px" href="#cuenta">
            Terminar
          </a>
        </nav>
      </div>
      {elegido && (
        <Dialogo titulo={SUSHI[elegido].nombre} alCerrar={() => setElegido(null)}>
          <Sushi tipo={elegido} />
          <p>¿Cuántas llegaron?</p>
          <div className="cantidades">
            {CANTIDADES.map((c) => (
              <button
                key={c}
                className="boton rojo px"
                onClick={() => {
                  comer(elegido, c);
                  setElegido(null);
                }}
              >
                x{c}
              </button>
            ))}
          </div>
          {elegido !== "misterio" && <BotonFavorito estado={estado} tipo={elegido} />}
        </Dialogo>
      )}
    </main>
  );
}

const Corazon = () => (
  <svg className="corazon" viewBox="0 0 9 8" width="27" height="24" shapeRendering="crispEdges" role="img" aria-label="Favorito">
    <path fill="#1d1838" d="M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" />
    <path fill="#f2705f" d="M1 1h3v1h1V1h3v3H7v1H6v1H5v1H4V6H3V5H2V4H1z" />
  </svg>
);

export function BotonFavorito({ estado, tipo }: { estado: Estado; tipo: Tipo }) {
  const si = estado.favoritos.includes(tipo);
  return (
    <button className="boton px con-icono" aria-pressed={si} onClick={() => cambiar((e) => alternarFavorito(e, tipo))}>
      {si && <Corazon />}
      {si ? "Ya no lo repito" : "Este lo repito"}
    </button>
  );
}
