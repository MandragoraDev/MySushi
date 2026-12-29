import { PAPEL, TINTA, rect } from "@/pixel/base";
import { ALTO_ESCENA, ANCHO_ESCENA, dibujarEscena, momentoDe } from "@/pixel/escena";
import { ALTO_SUSHI, ANCHO_SUSHI, dibujarSushi } from "@/pixel/sushi";
import { dinero, porPieza, tiposDe, total, type Conteo, type IdAccesorio } from "./estado";
import type { Tipo } from "./sushi";

export type Cuenta = { conteo: Conteo; pago: number | null; moneda: string; lugar: string; cuando: number };

export const fechaCorta = (ms: number) =>
  new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).format(ms);

export const fechaBreve = (ms: number) => new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(ms);

const W = 1080;
const H = 1920;

const lienzo = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};

/** La boleta como imagen de 1080 x 1920, con los mismos datos que se ven en pantalla. */
export const crearImagen = async (c: Cuenta, accesorio: IdAccesorio | null): Promise<Blob> => {
  const fuente = getComputedStyle(document.body).fontFamily;
  await document.fonts.load(`40px ${fuente}`, "¡0 piezas!");
  const [canvas, g] = lienzo(W, H);
  g.imageSmoothingEnabled = false;
  const n = total(c.conteo);

  rect(g, "#c97a4a", 0, 0, W, H);
  for (let y = 0; y < H; y += 120) rect(g, "#a85a3a", 0, y, W, 8);
  rect(g, PAPEL, 60, 60, W - 120, H - 140);
  for (let x = 60; x < W - 60; x += 48) {
    rect(g, PAPEL, x, H - 80, 24, 20);
  }

  const [chico, gc] = lienzo(ANCHO_ESCENA, ALTO_ESCENA);
  dibujarEscena(gc, n, { momento: momentoDe(new Date(c.cuando).getHours()), accesorio });
  const e = 6;
  const alto = 148;
  const x0 = (W - ANCHO_ESCENA * e) / 2;
  rect(g, TINTA, x0 - 10, 100, ANCHO_ESCENA * e + 20, alto * e + 20);
  g.drawImage(chico, 0, 0, ANCHO_ESCENA, alto, x0, 110, ANCHO_ESCENA * e, alto * e);

  const escribir = (t: string, x: number, y: number, tam: number, alinear: CanvasTextAlign, max: number) => {
    g.fillStyle = TINTA;
    g.textAlign = alinear;
    g.font = `${tam}px ${fuente}`;
    g.fillText(t, x, y, max);
  };
  escribir(`¡${n} ${n === 1 ? "pieza" : "piezas"}!`, W / 2, 1120, 100, "center", 860);

  const tipos: Tipo[] = [...tiposDe(c.conteo), ...(c.conteo.misterio ? (["misterio"] as const) : [])];
  const porFila = tipos.length > 10 ? 5 : tipos.length > 4 ? Math.ceil(tipos.length / 2) : tipos.length;
  const filas = Math.ceil(tipos.length / porFila);
  // Con pocos tipos se dibujan más grandes para llenar la boleta
  const { paso, k, alto: altoFila, arriba } =
    filas === 1
      ? { paso: 215, k: 7, alto: 0, arriba: 1220 }
      : filas === 2
        ? { paso: 172, k: 5, alto: 175, arriba: 1175 }
        : { paso: 172, k: 3, alto: 118, arriba: 1165 };
  tipos.forEach((t, i) => {
    const fila = Math.floor(i / porFila);
    const enFila = Math.min(porFila, tipos.length - fila * porFila);
    const cx = W / 2 + ((i % porFila) - (enFila - 1) / 2) * paso;
    const y = arriba + fila * altoFila;
    const [s, gs] = lienzo(ANCHO_SUSHI, ALTO_SUSHI);
    dibujarSushi(gs, t);
    g.drawImage(s, cx - (ANCHO_SUSHI * k) / 2, y, ANCHO_SUSHI * k, ALTO_SUSHI * k);
    escribir(`x${c.conteo[t]}`, cx, y + ALTO_SUSHI * k + 42, 38, "center", 150);
  });

  for (let x = 110; x < W - 110; x += 24) rect(g, TINTA, x, 1550, 12, 6);
  const cada = porPieza(c.pago, n);
  if (cada !== null) {
    escribir("Cada pieza me salió a", 110, 1655, 44, "left", 480);
    escribir(dinero(cada, c.moneda), W - 110, 1660, 78, "right", 380);
  }
  const pie = c.lugar ? `${c.lugar}, ${fechaCorta(c.cuando)}` : fechaCorta(c.cuando);
  escribir(pie, W / 2, cada === null ? 1660 : 1745, 40, "center", 860);
  escribir("Sushi Tap", W / 2, 1805, 34, "center", 860);

  return new Promise((ok, mal) => canvas.toBlob((b) => (b ? ok(b) : mal(new Error("sin imagen"))), "image/png"));
};

/** Abre el menú de compartir del teléfono; si no existe, descarga la imagen. */
export const compartir = async (blob: Blob): Promise<"compartida" | "descargada" | "cancelada"> => {
  const archivo = new File([blob], "sushi-tap.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo] });
      return "compartida";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelada";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = archivo.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "descargada";
};
