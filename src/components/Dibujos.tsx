"use client";

import { useEffect, useRef, useState } from "react";
import type { IdAccesorio } from "@/lib/estado";
import type { Tipo } from "@/lib/sushi";
import { useQuieto } from "@/lib/tienda";
import { ALTO_ESCENA, ANCHO_ESCENA, dibujarEscena, momentoDe } from "@/pixel/escena";
import { dibujarFugu } from "@/pixel/fugu";
import { ALTO_PLATO, ALTO_SUSHI, ANCHO_SUSHI, dibujarPlato, dibujarSushi } from "@/pixel/sushi";

type PropsSushi = { tipo: Tipo; plato?: string; oculto?: boolean };

export function Sushi({ tipo, plato, oculto = false }: PropsSushi) {
  const ref = useRef<HTMLCanvasElement>(null);
  const alto = plato ? ALTO_PLATO : ALTO_SUSHI;
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, ANCHO_SUSHI, alto);
    if (plato) dibujarPlato(g, tipo, plato);
    else dibujarSushi(g, tipo);
    if (oculto) {
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#12271f";
      g.fillRect(0, 0, ANCHO_SUSHI, alto);
    }
  }, [tipo, plato, oculto, alto]);
  return <canvas ref={ref} width={ANCHO_SUSHI} height={alto} aria-hidden="true" />;
}

export function Fugu({ n, accesorio, conNumero = true }: { n: number; accesorio: IdAccesorio | null; conNumero?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, 112, 104);
    dibujarFugu(g, n, 56, 97, { accesorio, conNumero });
  }, [n, accesorio, conNumero]);
  return <canvas ref={ref} width={112} height={104} aria-hidden="true" />;
}

type PropsEscena = {
  n: number;
  accesorio: IdAccesorio | null;
  /** Hora fija para una visita guardada; sin ella usa la hora actual y se anima. */
  cuando?: number;
  /** Cambia cada vez que come. */
  bocado?: number;
  /** Cambia cada vez que hay algo que celebrar. */
  fiesta?: number;
};

export function Escena({ n, accesorio, cuando, bocado = 0, fiesta = 0 }: PropsEscena) {
  const ref = useRef<HTMLCanvasElement>(null);
  const quieto = useQuieto();
  const [cuadro, setCuadro] = useState(0);
  const [mordida, setMordida] = useState(0);
  const [papel, setPapel] = useState<{ de: number; paso: number }>({ de: 0, paso: 0 });
  const viva = cuando === undefined && !quieto;

  useEffect(() => {
    if (!viva) return;
    let t = 0;
    const id = setInterval(() => {
      t++;
      setCuadro(t % 9 === 0 ? 2 : t % 2);
    }, 450);
    return () => clearInterval(id);
  }, [viva]);

  useEffect(() => {
    if (!viva || !bocado) return;
    const id = setTimeout(() => setMordida(bocado), 420);
    return () => clearTimeout(id);
  }, [viva, bocado]);

  useEffect(() => {
    if (!viva || !fiesta) return;
    let paso = 0;
    const id = setInterval(() => {
      setPapel({ de: fiesta, paso: ++paso });
      if (paso > 40) clearInterval(id);
    }, 90);
    return () => clearInterval(id);
  }, [viva, fiesta]);

  const comiendo = viva && bocado > mordida;
  const lluvia = viva && fiesta > 0 && papel.de === fiesta && papel.paso <= 40 ? papel.paso : null;

  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    const hora = (cuando === undefined ? new Date() : new Date(cuando)).getHours();
    dibujarEscena(g, n, { momento: momentoDe(hora), accesorio, cuadro: viva ? cuadro : 0, comiendo, fiesta: lluvia });
  }, [n, accesorio, cuando, viva, cuadro, comiendo, lluvia]);

  return <canvas ref={ref} className="escena" width={ANCHO_ESCENA} height={ALTO_ESCENA} aria-hidden="true" />;
}
