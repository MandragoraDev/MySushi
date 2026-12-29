import type { Tipo } from "../lib/sushi.ts";
import { PAPEL, TINTA as K, disco, mapa, rect as R, type Lienzo } from "./base.ts";

export const ANCHO_SUSHI = 28;
export const ALTO_SUSHI = 15;
export const ALTO_PLATO = 21;

const ARROZ = "#fff8e8";
const SOMBRA = "#d9c9c4";
const ALGA = "#3b7566";
const ALGA_OSCURA = "#2f5b52";

const NIGIRI = [
  "....kkkkkkkkkkkk....",
  "..kkTLTTTLTTTLTTkk..",
  ".kTTLTTTLTTTLTTTTTk.",
  ".kTLTTTLTTTLTTTTTDk.",
  ".kDTTTLTTTLTTTTDDDk.",
  ".kkDDDDDDDDDDDDDkkk.",
  "..kwwkkkkkkkkkkwwk..",
  "..kwwwwwwwwwwwwwwk..",
  "..kwwwgwwwwgwwwwwk..",
  "..kgwwwwwwwwwwgwgk..",
  "...kggggggggggggk...",
  "....kkkkkkkkkkkk....",
];
const nigiri = (g: Lienzo, T: string, L: string, D: string) =>
  mapa(g, NIGIRI, { k: K, w: ARROZ, g: SOMBRA, T, L, D }, 4, 1);

const rollo = (g: Lienzo, afuera: string, puntos: string) => {
  disco(g, K, 14, 7, 8, 7);
  disco(g, afuera, 14, 7, 7, 6);
  for (const [x, y] of [[9, 4], [12, 2], [17, 2], [20, 5], [20, 9], [8, 8], [10, 11], [15, 12], [18, 11]] as const)
    R(g, puntos, x, y, 2, 1);
};

const DIBUJOS: Record<Tipo, (g: Lienzo) => void> = {
  misterio: (g) => {
    nigiri(g, "#9a7fd6", "#b9a3ea", "#7459b3");
    mapa(
      g,
      [".kkkkk.", "kyyyyyk", "kykkkyk", ".k.kyyk", "..kyyk.", "..kyk..", "...k...", "..kyk..", "...k..."],
      { k: K, y: "#ffe08a" },
      10,
      1,
    );
  },
  salmon: (g) => nigiri(g, "#ff8a4f", "#ffd0a6", "#e0603a"),
  maki: (g) => {
    for (const [x, y, c] of [[9, 7, "#ff8a4f"], [19, 8, "#8cc152"]] as const) {
      disco(g, K, x, y, 6);
      disco(g, ALGA_OSCURA, x, y, 5);
      disco(g, ARROZ, x, y, 4);
      R(g, SOMBRA, x - 2, y + 3, 5, 1);
      R(g, c, x - 1, y - 1, 3, 3);
      R(g, "#fff", x - 1, y - 1);
    }
  },
  california: (g) => {
    rollo(g, ARROZ, "#ff8a4f");
    disco(g, ALGA_OSCURA, 14, 7, 4);
    R(g, "#8cc152", 12, 5, 3, 3);
    R(g, "#ff6f61", 15, 6, 2, 4);
    R(g, "#fff1a8", 12, 8, 3, 2);
  },
  atun: (g) => nigiri(g, "#d8344f", "#f07a86", "#a3203f"),
  ebi: (g) => {
    nigiri(g, "#ffb08a", "#ff6b4a", "#f08a68");
    mapa(g, ["kk.k", "krkr", "krrk", "kkk."], { k: K, r: "#ff6b4a" }, 22, 1);
  },
  temaki: (g) =>
    mapa(
      g,
      [
        "....kk...kk.....",
        "...kook.kvvk....",
        "..kkookkkvvkkk..",
        ".kwwoowwwvvwwwk.",
        ".knwwwwwwwwwwnk.",
        ".knnnwwwwwwnnnk.",
        "..knnnnnnnnnmk..",
        "..knnnnnnnnmmk..",
        "...knnnnnnmmk...",
        "....knnnnmmk....",
        ".....knnmmk.....",
        "......knmk......",
        ".......kk.......",
      ],
      { k: K, o: "#ff8a4f", v: "#8cc152", w: ARROZ, n: ALGA, m: ALGA_OSCURA },
      6,
      1,
    ),
  ikura: (g) => {
    R(g, K, 5, 5, 19, 8);
    R(g, ALGA, 6, 6, 17, 6);
    R(g, ALGA_OSCURA, 6, 10, 17, 2);
    for (const [x, y] of [[7, 3], [11, 2], [15, 2], [19, 3], [9, 5], [13, 5], [17, 5], [21, 5]] as const) {
      R(g, K, x - 1, y - 2, 3, 5);
      R(g, K, x - 2, y - 1, 5, 3);
      R(g, "#ff7a30", x - 1, y - 1, 3, 3);
      R(g, "#ffe0b0", x - 1, y - 1);
      R(g, "#d9501f", x + 1, y + 1);
    }
  },
  tamago: (g) => {
    nigiri(g, "#ffd04f", "#ffe590", "#e39a2e");
    R(g, K, 11, 1, 6, 11);
    R(g, ALGA, 12, 1, 4, 11);
  },
  sashimi: (g) => {
    for (const x of [3, 9, 15])
      mapa(
        g,
        ["...kkkkkk", "..kooooDk", ".koaaaaDk", ".kooooDk.", "koaaaaDk.", "kooooDk..", "kaaaaDk..", "kkkkkk..."],
        { k: K, o: "#ff8a4f", a: "#ffd0a6", D: "#e0603a" },
        x,
        3,
      );
  },
  unagi: (g) => {
    nigiri(g, "#8a4a2c", "#c9803f", "#5e2d22");
    R(g, K, 11, 1, 5, 11);
    R(g, ALGA, 12, 1, 3, 11);
  },
  dragon: (g) => {
    rollo(g, "#8cc152", "#d3ea8c");
    disco(g, "#4f8a45", 14, 7, 5, 5);
    disco(g, ARROZ, 14, 8, 4, 4);
    R(g, "#ff8a4f", 12, 7, 3, 3);
    R(g, "#8a4a2c", 15, 7, 2, 3);
  },
  tempura: (g) =>
    mapa(
      g,
      [
        "...............kkk.kk.",
        "...............krrkrrk",
        ".....kkkk..kkkkkkrrrk.",
        "...kkllllkkllTTTkrrk..",
        "..kllTTTlllTTTlTTkk...",
        ".klTTlTTTTTlTTTTDDk...",
        ".klTTTTDlTTTTDTTDk....",
        ".kTlTTTTTTDTTTDDk.....",
        ".kTTTDTTTTTDDDkk......",
        "..kDDTTDDDDkkk........",
        "...kkkkkkkk...........",
      ],
      { k: K, l: "#ffe0a0", T: "#f0b04a", D: "#c47a2c", r: "#ff6b4a" },
      3,
      2,
    ),
};

export const COLORES_PLATO = ["#e2574c", "#5d8fd6", "#ffc65c", "#7fb069"] as const;

export const dibujarSushi = (g: Lienzo, t: Tipo) => DIBUJOS[t](g);

export const dibujarPlato = (g: Lienzo, t: Tipo, color: string) => {
  disco(g, K, 14, 15, 13, 5);
  disco(g, color, 14, 14, 13, 4);
  disco(g, PAPEL, 14, 13, 10, 3);
  dibujarSushi(g, t);
};
