import { ACCESORIOS, contar, descubiertos, ganados, recordDe, total, type Estado } from "./estado.ts";
import { SUSHI } from "./sushi.ts";

export type Reaccion = { texto: string; fiesta: boolean };

/** Lo que dice el fugu cuando no pasó nada especial. */
export const frase = (e: Estado): string => {
  const n = total(contar(e.sesion.toques));
  const falta = recordDe(e.visitas) - n;
  if (n === 0) return "Tengo hambre. Si no sabes cuál es, ¡tócame a mí!";
  if (falta > 0 && falta <= 3) return falta === 1 ? "¡Te falta 1 para tu récord!" : `¡Te faltan ${falta} para tu récord!`;
  if (falta === 0) return "¡Empataste tu récord! Una más…";
  if (n < 4) return "¿Llegó una porción? Mantén presionado el plato y suma varias.";
  if (n < 10) return "¡Ñam! Esto recién empieza.";
  if (n < 25) return "Ya me estoy inflando un poco…";
  if (n < 45) return "¡Otra! Todavía queda lugar en esta panza.";
  return "No me entra ni un grano de arroz…";
};

/** Compara antes y después de sumar, y devuelve lo más importante que pasó. */
export const reaccion = (antes: Estado, despues: Estado): Reaccion | null => {
  const record = recordDe(antes.visitas);
  const a = total(contar(antes.sesion.toques));
  const b = total(contar(despues.sesion.toques));
  if (record > 0 && a <= record && b > record) return { texto: `¡Nuevo récord! Ya van ${b} piezas.`, fiesta: true };
  const tenia = ganados(antes);
  const nuevo = ganados(despues).filter((x) => !tenia.includes(x)).at(-1);
  if (nuevo) return { texto: `¡Ganaste un accesorio! ${ACCESORIOS.find((x) => x.id === nuevo)!.nombre}.`, fiesta: true };
  const vistos = descubiertos(antes);
  const tipo = [...descubiertos(despues)].find((t) => !vistos.has(t));
  if (tipo && b > 3) return { texto: `¡${SUSHI[tipo].nombre} es nuevo en tu álbum!`, fiesta: false };
  return null;
};
