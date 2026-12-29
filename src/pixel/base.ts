/** Lo único que usan los dibujos: rectángulos de color. Así sirven en el navegador y en Node. */
export type Lienzo = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

export const TINTA = "#1d1838";
export const PAPEL = "#fff1d0";

export const rect = (g: Lienzo, color: string, x: number, y: number, w = 1, h = 1) => {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), w, h);
};

/** Dibuja filas de texto donde cada letra es un color. */
export const mapa = (g: Lienzo, filas: string[], colores: Record<string, string>, x: number, y: number) =>
  filas.forEach((fila, j) =>
    [...fila].forEach((letra, i) => {
      const c = colores[letra];
      if (c) rect(g, c, x + i, y + j);
    }),
  );

/** Medio ancho de una elipse en la fila y. */
export const ancho = (rx: number, ry: number, y: number) =>
  Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2)) + 0.3);

export const disco = (g: Lienzo, color: string, cx: number, cy: number, rx: number, ry = rx) => {
  for (let y = -ry; y <= ry; y++) {
    const w = ancho(rx, ry, y);
    rect(g, color, cx - w, cy + y, w * 2 + 1, 1);
  }
};
