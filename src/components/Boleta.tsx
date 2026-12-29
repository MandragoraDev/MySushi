"use client";

import { useState, type ReactNode } from "react";
import {
  MONEDAS,
  anotar,
  borrarVisita,
  contar,
  descartar,
  dinero,
  guardarVisita,
  identificar,
  leerPago,
  porPieza,
  puesto,
  tiposDe,
  total,
  type Estado,
  type Visita,
} from "@/lib/estado";
import { compartir, crearImagen, fechaCorta, type Cuenta } from "@/lib/imagen";
import { ALBUM, SUSHI, type Tipo } from "@/lib/sushi";
import { cambiar } from "@/lib/tienda";
import { Dialogo } from "./Dialogo";
import { Escena, Sushi } from "./Dibujos";

const piezas = (n: number) => `${n} ${n === 1 ? "pieza" : "piezas"}`;

function Boleta({ cuenta, estado, cuando, children }: { cuenta: Cuenta; estado: Estado; cuando: number; children: ReactNode }) {
  const n = total(cuenta.conteo);
  const tipos: Tipo[] = [...tiposDe(cuenta.conteo), ...(cuenta.conteo.misterio ? (["misterio"] as const) : [])];
  return (
    <div className="boleta">
      <Escena n={n} accesorio={puesto(estado)} cuando={cuando} />
      <div className="detalle">
        <h1 id="titulo" tabIndex={-1}>
          ¡{piezas(n)}!
        </h1>
        <ul className="comido">
          {tipos.map((t) => (
            <li key={t}>
              <Sushi tipo={t} />
              <span className="oculto">{SUSHI[t].nombre} </span>x{cuenta.conteo[t]}
            </li>
          ))}
        </ul>
        {children}
      </div>
    </div>
  );
}

function BotonCompartir({ cuenta, estado }: { cuenta: Cuenta; estado: Estado }) {
  const [texto, setTexto] = useState("Compartir");
  return (
    <button
      className="boton px"
      disabled={texto === "Creando…"}
      onClick={async () => {
        setTexto("Creando…");
        try {
          const r = await compartir(await crearImagen(cuenta, puesto(estado)));
          setTexto(r === "descargada" ? "Imagen descargada" : "Compartir");
        } catch {
          setTexto("No se pudo, reintentar");
        }
      }}
    >
      {texto}
    </button>
  );
}

export function CuentaActual({ estado }: { estado: Estado }) {
  const { sesion, moneda } = estado;
  const [abierto, setAbierto] = useState<"nombres" | "descartar" | null>(null);
  const [ahora] = useState(() => Date.now());
  const conteo = contar(sesion.toques);
  const n = total(conteo);
  const pago = leerPago(sesion.pago);
  const cada = porPieza(pago, n);
  const cuenta: Cuenta = { conteo, pago, moneda, lugar: sesion.lugar.trim(), cuando: sesion.inicio ?? ahora };
  const lugares = [...new Set(estado.visitas.map((v) => v.lugar).filter(Boolean))];

  if (n === 0)
    return (
      <main className="cuenta vacia">
        <h1 id="titulo" tabIndex={-1}>
          Todavía no comiste nada
        </h1>
        <p>Suma tu primera pieza y aquí aparece tu boleta.</p>
        <a className="boton rojo px" href="#">
          Empezar a comer
        </a>
      </main>
    );

  return (
    <main className="cuenta">
      <Boleta cuenta={cuenta} estado={estado} cuando={cuenta.cuando}>
        {conteo.misterio ? (
          <button className="enlace" onClick={() => setAbierto("nombres")}>
            ¿Ya sabes cuáles eran las que no tienen nombre?
          </button>
        ) : null}
        <div className="campos">
          <label htmlFor="pago">¿Cuánto pagaste? (opcional)</label>
          <div className="monto">
            <select aria-label="Moneda" value={moneda} onChange={(e) => cambiar((x) => ({ ...x, moneda: e.target.value }))}>
              {MONEDAS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <input
              id="pago"
              inputMode="decimal"
              autoComplete="off"
              maxLength={10}
              value={sesion.pago}
              aria-invalid={sesion.pago.trim() !== "" && pago === null}
              aria-describedby="cada"
              onChange={(e) => cambiar((x) => anotar(x, { pago: e.target.value }))}
            />
          </div>
          <label htmlFor="lugar">¿Dónde comiste? (opcional)</label>
          <input
            id="lugar"
            list="lugares"
            maxLength={40}
            autoComplete="off"
            value={sesion.lugar}
            onChange={(e) => cambiar((x) => anotar(x, { lugar: e.target.value }))}
          />
          <datalist id="lugares">
            {lugares.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </div>
        <p className="sale" id="cada" aria-live="polite">
          {cada !== null ? (
            <>
              Cada pieza te salió a <strong>{dinero(cada, moneda)}</strong>
            </>
          ) : sesion.pago.trim() ? (
            "Escribe el monto solo con números, por ejemplo 120 o 120,50."
          ) : null}
        </p>
      </Boleta>
      <nav className="pie">
        <a className="boton px" href="#">
          Seguir comiendo
        </a>
        <BotonCompartir cuenta={cuenta} estado={estado} />
        <button
          className="boton rojo px"
          onClick={() => {
            const id = Date.now().toString(36);
            cambiar((e) => guardarVisita(e, id, Date.now()));
            // Le pide al navegador que no borre los datos si le falta espacio
            void navigator.storage?.persist?.();
            location.replace(`#visita-${id}`);
          }}
        >
          Guardar visita
        </button>
      </nav>
      <button className="enlace claro" onClick={() => setAbierto("descartar")}>
        Empezar de cero sin guardar
      </button>
      {abierto === "nombres" && (
        <Dialogo titulo={conteo.misterio ? `Te quedan ${conteo.misterio} sin nombre` : "¡Todas tienen nombre!"} alCerrar={() => setAbierto(null)}>
          {conteo.misterio ? (
            <>
              <p>Toca el tipo que era. Cada toque le pone nombre a una pieza.</p>
              <div className="opciones">
                {ALBUM.map((t) => (
                  <button key={t} className="opcion" onClick={() => cambiar((e) => identificar(e, t))}>
                    <Sushi tipo={t} />
                    {SUSHI[t].nombre}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </Dialogo>
      )}
      {abierto === "descartar" && (
        <Dialogo titulo={`¿Borrar ${piezas(n)}?`} alCerrar={() => setAbierto(null)}>
          <p>Esta cuenta no se guardará en tu historial y no se puede recuperar.</p>
          <button
            className="boton rojo px"
            onClick={() => {
              cambiar(descartar);
              location.hash = "";
            }}
          >
            Borrar la cuenta
          </button>
        </Dialogo>
      )}
    </main>
  );
}

const duracion = (ms: number) => {
  const m = Math.round(ms / 60_000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};

export function VisitaGuardada({ visita, estado }: { visita: Visita; estado: Estado }) {
  const [borrar, setBorrar] = useState(false);
  const cada = porPieza(visita.pago, total(visita.conteo));
  const cuenta: Cuenta = { ...visita, cuando: visita.inicio };
  const dura = visita.fin - visita.inicio;
  return (
    <main className="cuenta">
      <Boleta cuenta={cuenta} estado={estado} cuando={visita.inicio}>
        <p className="lugar">
          {visita.lugar && <strong>{visita.lugar}</strong>}
          {fechaCorta(visita.inicio)}
          {/* Si se guardó horas después, la duración no dice nada */}
          {dura >= 60_000 && dura < 5 * 3_600_000 ? `, ${duracion(dura)} comiendo` : ""}
        </p>
        {cada !== null && (
          <p className="sale">
            Cada pieza te salió a <strong>{dinero(cada, visita.moneda)}</strong>
          </p>
        )}
      </Boleta>
      <nav className="pie">
        <a className="boton px" href="#historial">
          Ver historial
        </a>
        <BotonCompartir cuenta={cuenta} estado={estado} />
      </nav>
      <button className="enlace claro" onClick={() => setBorrar(true)}>
        Borrar esta visita
      </button>
      {borrar && (
        <Dialogo titulo="¿Borrar esta visita?" alCerrar={() => setBorrar(false)}>
          <p>Se quita de tu historial y no se puede recuperar.</p>
          <button
            className="boton rojo px"
            onClick={() => {
              cambiar((e) => borrarVisita(e, visita.id));
              location.replace("#historial");
            }}
          >
            Borrar la visita
          </button>
        </Dialogo>
      )}
    </main>
  );
}
