import { PAPEL, TINTA as K, disco, mapa, rect as R, type Lienzo } from "./base.ts";
import { dibujarFugu, type OpcionesFugu } from "./fugu.ts";
import { COLORES_PLATO } from "./sushi.ts";

export const ANCHO_ESCENA = 130;
export const ALTO_ESCENA = 158;

export type Momento = "dia" | "atardecer" | "noche";
export const momentoDe = (hora: number): Momento =>
  hora >= 8 && hora < 17 ? "dia" : (hora >= 17 && hora < 20) || (hora >= 6 && hora < 8) ? "atardecer" : "noche";

const CIELO: Record<Momento, { franjas: string[]; monte: string; astro: string }> = {
  dia: { franjas: ["#5aa7e0", "#6fb6e8", "#88c6ee", "#a3d5f2", "#c2e4f5", "#dff1f4"], monte: "#4f72ab", astro: "#fff3b0" },
  atardecer: { franjas: ["#443a86", "#5e489a", "#8a579f", "#c0669a", "#ee8590", "#ffb283"], monte: "#55458e", astro: PAPEL },
  noche: { franjas: ["#1b1a45", "#211f52", "#282660", "#312e70", "#3b3880", "#474390"], monte: "#2a2860", astro: PAPEL },
};

const SU = ["...#.......", "###########", "...#.......", ".####......", "#..#.......", "#..#.......", ".####......", "...#.......", "..##.......", ".##........"];
const SHI = [".##......", ".##......", ".##......", ".##......", ".##......", ".##......", ".##....##", ".##...##.", "..#####.."];

const farol = (g: Lienzo, x: number, y: number, brilla: boolean) => {
  R(g, K, x, 0, 1, y);
  disco(g, K, x, y + 9, 9, 10);
  disco(g, "#d93a3a", x, y + 9, 8, 9);
  disco(g, "#f0603f", x - 1, y + 9, 5, 8);
  disco(g, brilla ? "#ffd77a" : "#ffc65c", x - 1, y + 9, 2, 5);
  for (const i of [4, 9, 14]) R(g, "#a32436", x - 7, y + i, 15, 1);
  R(g, K, x - 4, y - 1, 9, 2);
  R(g, K, x - 4, y + 18, 9, 2);
  R(g, "#ffc65c", x, y + 20, 1, 5);
};

const ventana = (g: Lienzo, momento: Momento) => {
  const { franjas, monte, astro } = CIELO[momento];
  R(g, K, 30, 28, 70, 66);
  franjas.forEach((c, i) => {
    R(g, c, 32, 30 + i * 10, 66, 10);
    if (i) for (let x = 32; x < 98; x += 2) R(g, c, x, 29 + i * 10);
  });
  if (momento === "dia")
    for (const [x, y, w] of [[36, 48, 14], [39, 46, 8], [80, 62, 15], [84, 60, 7]] as const) R(g, "#fff", x, y, w, 2);
  else for (const [x, y] of [[38, 46], [58, 42], [90, 58], [47, 58], [70, 50]] as const) R(g, PAPEL, x, y);
  if (momento === "noche") for (const [x, y] of [[36, 36], [52, 49], [74, 36], [94, 40], [40, 66], [88, 68]] as const) R(g, "#b9acd9", x, y);
  disco(g, astro, 84, 47, 5);
  for (let y = 0; y < 26; y++) {
    const w = 5 + Math.round(y * 1.05);
    const a = Math.max(32, 65 - w);
    const b = Math.min(97, 65 + w);
    R(g, y < 8 + ((y * 3) % 3) ? PAPEL : monte, a, 66 + y, b - a + 1, 1);
  }
  for (let i = 0; i < 8; i++) R(g, PAPEL, 53 + i * 3, 74, 2, 2 + ((i * 5) % 4));
  R(g, K, 64, 28, 2, 66);
  R(g, K, 30, 60, 70, 2);
  R(g, "#a85a3a", 28, 94, 74, 3);
  R(g, K, 28, 97, 74, 1);
};

const cortina = (g: Lienzo, cuadro: number) => {
  R(g, K, 0, 20, ANCHO_ESCENA, 1);
  R(g, "#c97a4a", 0, 2, ANCHO_ESCENA, 3);
  R(g, K, 0, 5, ANCHO_ESCENA, 1);
  for (let i = 0; i < 5; i++) {
    const x = i * 26;
    const h = 19 + ((i + cuadro) % 2);
    R(g, K, x, 6, 26, h + 1);
    R(g, "#d93a3a", x + 1, 6, 24, h);
    R(g, "#b52b38", x + 20, 6, 2, h);
    R(g, "#b52b38", x + 4, 6, 1, h);
    if (i === 1) mapa(g, SU, { "#": PAPEL }, x + 8, 10);
    else if (i === 3) mapa(g, SHI, { "#": PAPEL }, x + 9, 10);
    else {
      disco(g, PAPEL, x + 13, 15, 5);
      disco(g, "#d93a3a", x + 13, 15, 3);
      disco(g, PAPEL, x + 13, 15, 1);
    }
  }
};

/** Un plato cada dos piezas: dos pilas al frente y, cuando se llenan, dos atrás. */
const platos = (g: Lienzo, n: number) => {
  const cuantos = Math.ceil(n / 2);
  const pila = (x0: number, y0: number, alto: number, s: number) => {
    for (let i = 0; i < alto; i++) {
      const y = y0 - i * 3;
      const x = x0 + ((i * 7) % 3) - 1;
      R(g, K, x - 9, y - 2, 19, 4);
      R(g, COLORES_PLATO[(i * 3 + s) % 4]!, x - 8, y - 1, 17, 2);
      R(g, PAPEL, x - 7, y - 1, 9, 1);
    }
  };
  const frente = Math.min(28, cuantos);
  const atras = Math.min(32, cuantos - frente);
  pila(33, 134, Math.ceil(atras / 2), 2);
  pila(97, 134, Math.floor(atras / 2), 3);
  pila(14, 139, Math.ceil(frente / 2), 0);
  pila(116, 139, Math.floor(frente / 2), 1);
};

const papelitos = (g: Lienzo, paso: number) => {
  for (let i = 0; i < 46; i++) {
    const y = ((i * 37) % 60) - 60 + paso * (5 + (i % 4));
    if (y > 26 && y < 150) R(g, ["#ffc65c", "#f59ab0", "#8cc152", "#fff"][i % 4]!, (i * 29 + (paso % 2)) % 128, y, 2, 2);
  }
};

export type OpcionesEscena = OpcionesFugu & { momento: Momento; fiesta?: number | null };

export const dibujarEscena = (g: Lienzo, n: number, o: OpcionesEscena) => {
  const { cuadro = 0, momento, fiesta = null } = o;
  const W = ANCHO_ESCENA;
  R(g, "#6b3550", 0, 0, W, ALTO_ESCENA);
  for (let x = 0; x < W; x += 13) R(g, "#58294a", x, 0, 1, 132);
  // Luz de los faroles, tramada
  for (let y = 24; y < 112; y++)
    for (let x = y % 2; x < W; x += 2)
      if (Math.hypot(x - 14, y - 50) < 27 || Math.hypot(x - 116, y - 50) < 27) R(g, "#8a4a52", x, y);
  ventana(g, momento);
  cortina(g, cuadro);
  farol(g, 14, 36, cuadro === 1);
  farol(g, 116, 36, cuadro !== 1);
  // Barra
  R(g, K, 0, 131, W, 1);
  R(g, "#e39a5e", 0, 132, W, 5);
  R(g, "#c97a4a", 0, 137, W, 11);
  R(g, "#a85a3a", 0, 148, W, 10);
  R(g, K, 0, 147, W, 1);
  for (const [x, y, w] of [[6, 140, 20], [44, 143, 30], [92, 139, 26], [20, 152, 34], [80, 154, 24]] as const)
    R(g, y > 147 ? "#8a4632" : "#b5693f", x, y, w, 1);
  platos(g, n);
  dibujarFugu(g, n, 65, 142, o);
  if (fiesta !== null) papelitos(g, fiesta);
};
