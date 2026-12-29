// Genera los íconos de la app con los mismos dibujos del juego: npm run iconos
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { rect, type Lienzo } from "../src/pixel/base.ts";
import { dibujarEscena } from "../src/pixel/escena.ts";
import { dibujarFugu } from "../src/pixel/fugu.ts";

class Imagen implements Lienzo {
  fillStyle = "#000000";
  readonly px: Uint8Array;
  readonly w: number;
  readonly h: number;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const hex = this.fillStyle.slice(1);
    const n = parseInt(hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex, 16);
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.px.set([n >> 16, (n >> 8) & 255, n & 255], (j * this.w + i) * 3);
  }
  /** Agranda sin suavizar (vecino más cercano). */
  escalar(w: number, h: number) {
    const o = new Imagen(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = (Math.floor((j * this.h) / h) * this.w + Math.floor((i * this.w) / w)) * 3;
        o.px.set(this.px.subarray(k, k + 3), (j * w + i) * 3);
      }
    return o;
  }
  png() {
    const filas = Buffer.alloc((this.w * 3 + 1) * this.h);
    for (let j = 0; j < this.h; j++) filas.set(this.px.subarray(j * this.w * 3, (j + 1) * this.w * 3), j * (this.w * 3 + 1) + 1);
    const trozo = (tipo: string, datos: Buffer) => {
      const cuerpo = Buffer.concat([Buffer.from(tipo), datos]);
      const o = Buffer.alloc(cuerpo.length + 8);
      o.writeUInt32BE(datos.length, 0);
      cuerpo.copy(o, 4);
      o.writeUInt32BE(crc32(cuerpo), cuerpo.length + 4);
      return o;
    };
    const cab = Buffer.alloc(13);
    cab.writeUInt32BE(this.w, 0);
    cab.writeUInt32BE(this.h, 4);
    cab.set([8, 2, 0, 0, 0], 8);
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      trozo("IHDR", cab),
      trozo("IDAT", deflateSync(filas, { level: 9 })),
      trozo("IEND", Buffer.alloc(0)),
    ]);
  }
}

const icono = (lado: number) => {
  const g = new Imagen(lado, lado);
  rect(g, "#d93a3a", 0, 0, lado, lado);
  dibujarFugu(g, 12, lado / 2, Math.round(lado / 2 + 25), { accesorio: "vincha", conNumero: false });
  return g;
};
const guardar = (ruta: string, img: Imagen) => writeFileSync(new URL(`../${ruta}`, import.meta.url), img.png());

guardar("public/icono-192.png", icono(72).escalar(192, 192));
guardar("public/icono-512.png", icono(72).escalar(512, 512));
// El enmascarable deja aire: el teléfono puede recortarlo en círculo
guardar("public/icono-512-mascara.png", icono(92).escalar(512, 512));
guardar("src/app/apple-icon.png", icono(76).escalar(180, 180));
guardar("src/app/icon.png", icono(64).escalar(64, 64));

const escena = new Imagen(130, 158);
dibujarEscena(escena, 31, { momento: "atardecer", accesorio: "vincha" });
const og = new Imagen(300, 158);
rect(og, "#2a2454", 0, 0, 300, 158);
for (let j = 0; j < 158; j++) og.px.set(escena.px.subarray(j * 390, (j + 1) * 390), (j * 300 + 85) * 3);
guardar("src/app/opengraph-image.png", og.escalar(1200, 630));
