import type { IdAccesorio } from "../lib/estado.ts";
import { PAPEL, TINTA as K, ancho, disco, mapa, rect as R, type Lienzo } from "./base.ts";

const AZUL = "#5b86dc";
const AZUL_OSCURO = "#3f62b8";
const AZUL_CLARO = "#8fb4f5";

const NUMEROS = [
  ".###.##.####.####.####.####.##.###.",
  "..##..###...##...##...##...##..####",
  ".###.##.##...##..##..##..##...#####",
  ".###.##.##...##..##....####.##.###.",
  "...##..###.#.####.#######...##...##",
  "#######...####....##...####.##.###.",
  ".###.##...####.##.####.####.##.###.",
  "#####...##..##...##..##...##...##..",
  ".###.##.####.##.###.##.####.##.###.",
  ".###.##.####.##.####...##..##.###..",
];

/** Número centrado en cx; e es el tamaño de cada pixel. */
export const numero = (g: Lienzo, n: number, cx: number, y: number, e: number, color: string) => {
  const cifras = String(n);
  const w = cifras.length * 6 * e - e;
  [...cifras].forEach((c, i) =>
    [...NUMEROS[Number(c)]!].forEach((p, j) => {
      if (p === "#") R(g, color, Math.round(cx - w / 2) + i * 6 * e + (j % 5) * e, y + Math.floor(j / 5) * e, e, e);
    }),
  );
};

/** De 0 (flaquito) a 1 (a punto de reventar). */
export const inflado = (n: number) => 1 - Math.exp(-((n / 30) ** 1.3));

export type OpcionesFugu = {
  escala?: number;
  /** Cuadro de animación: 1 mueve las aletas, 2 parpadea. */
  cuadro?: number;
  comiendo?: boolean;
  accesorio?: IdAccesorio | null;
  conNumero?: boolean;
};

export const dibujarFugu = (g: Lienzo, n: number, cx: number, base: number, o: OpcionesFugu = {}) => {
  const { escala: e = 1, cuadro = 0, comiendo = false, accesorio = null, conNumero = true } = o;
  const p = inflado(n);
  const rx = Math.round((21 + 24 * p) * e);
  const ry = Math.round((18 + 25 * p) * e);
  const cy = base - ry;

  // Pinchos: primero el borde de todos y encima el relleno
  const cuantos = e < 1 ? 12 : 20;
  const largo = Math.max(2, Math.round((2 + 3.5 * p) * e));
  for (const borde of [true, false])
    for (let i = 0; i < cuantos; i++) {
      const a = ((i + 0.5) / cuantos) * Math.PI * 2;
      for (let t = 0; t <= largo; t++) {
        const x = Math.round(cx + Math.cos(a) * (rx + t));
        const y = Math.round(cy + Math.sin(a) * (ry + t));
        if (y > base) continue;
        const h = Math.floor((largo - t) / 2);
        if (borde) R(g, K, x - h - 1, y - h - 1, h * 2 + 3, h * 2 + 3);
        else if (t < largo) R(g, PAPEL, x - h, y - h, h * 2 + 1, h * 2 + 1);
      }
    }

  // Aletas
  const alza = cuadro === 1 ? 1 : 0;
  for (const s of [-1, 1])
    [5, 7, 8, 9, 7, 8].forEach((h, i) => {
      const x = cx + s * (rx + 1 + i);
      R(g, K, x, cy - (h >> 1) - alza, 1, h + 2);
      R(g, i % 2 ? "#ffc65c" : "#f09a3e", x, cy - (h >> 1) + 1 - alza, 1, h);
    });

  // Cuerpo
  disco(g, K, cx, cy, rx + 1, ry + 1);
  for (let y = -ry; y <= ry; y++) {
    const w = ancho(rx, ry, y);
    for (let x = -w; x <= w; x++) {
      const u = x / rx;
      const v = y / ry;
      const r = u * u + v * v;
      const trama = (x + y) % 2 === 0;
      let c: string;
      if (v > 0.02 + 0.07 * Math.sin(u * 7 + 1)) c = r > 0.86 || (v > 0.72 && !trama) ? "#e8cfae" : PAPEL;
      else if (((u + 0.42) / 0.2) ** 2 + ((v + 0.7) / 0.1) ** 2 < 1) c = AZUL_CLARO;
      else c = (r > 0.8 && u > -0.2) || (r > 0.62 && u > 0.1 && trama) ? AZUL_OSCURO : AZUL;
      R(g, c, cx + x, cy + y);
    }
  }
  for (const [u, v, r] of [[0.12, -0.76, 2], [-0.1, -0.5, 1], [0.5, -0.68, 1], [-0.82, -0.18, 2], [0.8, -0.2, 2]] as const)
    disco(g, AZUL_OSCURO, Math.round(cx + u * rx), Math.round(cy + v * ry), Math.max(1, Math.round(r * (0.6 + p) * e)));

  // Cara
  const ex = Math.round(rx * 0.5);
  const ey = Math.round(cy - ry * 0.36);
  const er = Math.max(2, Math.round((3 + 2.4 * p) * e));
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    disco(g, K, x, ey, er + 1);
    disco(g, "#fff", x, ey, er);
    if (n >= 45) for (let i = -2; i <= 2; i++) R(g, K, x + s * (Math.abs(i) - 1), ey + i, 2, 1);
    else if (cuadro === 2) {
      disco(g, AZUL, x, ey, er);
      R(g, K, x - er, ey, er * 2 + 1, 1);
    } else {
      disco(g, K, x - s, ey, Math.max(1, er - 2));
      R(g, "#fff", x - s, ey - 1);
    }
    R(g, "#f59ab0", x + s * er - (s < 0 ? 3 : 0), ey + er + 1, Math.round(4 + p), 2);
  }
  const by = ey + Math.round(er * 0.9);
  if (comiendo) {
    disco(g, K, cx, by + 1, 5, 4);
    disco(g, "#a32436", cx, by + 1, 4, 3);
    R(g, "#f2705f", cx - 2, by + 3, 5, 1);
  } else {
    R(g, K, cx - 3, by, 7, 5);
    R(g, K, cx - 2, by - 1, 5, 7);
    R(g, "#f2705f", cx - 2, by, 5, 5);
    R(g, K, cx - 1, by + 2, 3, 1);
  }

  if (accesorio) ponerAccesorio(g, accesorio, { cx, cy, rx, ry, ex, ey, er });

  // En cero no se escribe: el "0" parecía otra boca
  if (conNumero && n > 0) {
    const te = e < 1 ? 1 : p < 0.2 ? 1 : p < 0.45 || n > 999 ? 2 : 3;
    numero(g, n, cx, Math.max(by + (e < 1 ? 5 : 7), Math.round(cy + ry * 0.52 - 3.5 * te)), te, K);
  }
};

type Cara = Record<"cx" | "cy" | "rx" | "ry" | "ex" | "ey" | "er", number>;

const ponerAccesorio = (g: Lienzo, id: IdAccesorio, { cx, cy, rx, ry, ex, ey, er }: Cara) => {
  if (id === "vincha") {
    const y = Math.round(cy - ry * 0.7);
    const w = Math.floor(rx * Math.sqrt(1 - ((y - cy) / ry) ** 2));
    R(g, K, cx - w - 1, y - 1, w * 2 + 3, 6);
    R(g, "#fff", cx - w, y, w * 2 + 1, 4);
    R(g, "#d8cfe0", cx - w, y + 3, w * 2 + 1, 1);
    disco(g, "#d93a3a", cx, y + 1, 2);
    R(g, K, cx + w + 1, y + 1, 6, 4);
    R(g, "#fff", cx + w + 1, y + 2, 5, 2);
  } else if (id === "lentes") {
    R(g, K, cx - ex, ey - 2, ex * 2, 2);
    for (const s of [-1, 1]) {
      const x = cx + s * ex;
      const w = er + 2;
      R(g, K, x - w, ey - er, w * 2 + 1, er * 2);
      R(g, K, x - w + 1, ey + er, w * 2 - 1, 1);
      R(g, "#5d4a9c", x - w + 2, ey - er + 1, 3, 1);
      R(g, "#5d4a9c", x - w + 2, ey - er + 2, 1, 2);
    }
  } else if (id === "corona") {
    mapa(
      g,
      ["......k......", ".k...kyk...k.", "kyk..kyk..kyk", "kyykkyyykkyyk", "kyyyyyyyyyyyk", "kyyryyryyryyk", "koooooooooook", ".kkkkkkkkkkk."],
      { k: K, y: "#ffd04f", r: "#d93a3a", o: "#e39a2e" },
      cx - 6,
      cy - ry - 5,
    );
  } else {
    mapa(
      g,
      ["...kkk...", "..kpppk..", "kkkpwpkkk", "kppwywppk", "kpwyyywpk", "kkppwppkk", ".kppkppk.", ".kppkppk.", "..kk.kk.."],
      { k: K, p: "#f59ab0", w: "#ffd9e2", y: "#ffd04f" },
      cx + Math.round(rx * 0.42) - 3,
      Math.round(cy - ry * 0.9) - 3,
    );
  }
};
