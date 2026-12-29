import { ALBUM, TODOS, esTipo, type Tipo } from "./sushi.ts";

/** Cada toque queda anotado, así "Deshacer" quita justo lo último que se sumó. */
export type Toque = { t: Tipo; n: number };
export type Conteo = Partial<Record<Tipo, number>>;

export type Sesion = {
  inicio: number | null;
  toques: Toque[];
  /** Texto tal como se escribe, para no perderlo si se recarga la página. */
  pago: string;
  lugar: string;
};

export type Visita = {
  id: string;
  inicio: number;
  fin: number;
  conteo: Conteo;
  pago: number | null;
  moneda: string;
  lugar: string;
};

export type IdAccesorio = "flor" | "vincha" | "lentes" | "corona";
export type Eleccion = IdAccesorio | "auto" | "ninguno";

export type Estado = {
  sesion: Sesion;
  visitas: Visita[];
  favoritos: Tipo[];
  sonido: boolean;
  moneda: string;
  accesorio: Eleccion;
};

export const MONEDAS = ["Bs", "$", "S/", "R$", "€"];
export const CANTIDADES = [1, 2, 4, 8] as const;

const sesionVacia = (): Sesion => ({ inicio: null, toques: [], pago: "", lugar: "" });

export const estadoInicial = (): Estado => ({
  sesion: sesionVacia(),
  visitas: [],
  favoritos: [],
  sonido: false,
  moneda: "Bs",
  accesorio: "auto",
});

// Cuentas

export const contar = (toques: Toque[]): Conteo => {
  const c: Conteo = {};
  for (const { t, n } of toques) c[t] = (c[t] ?? 0) + n;
  return c;
};
export const total = (c: Conteo) => Object.values(c).reduce((s, n) => s + n, 0);
/** Tipos con nombre, sin contar las piezas misteriosas. */
export const tiposDe = (c: Conteo) => ALBUM.filter((t) => (c[t] ?? 0) > 0);

/** Acepta "120", "120,50" o "120.50". Vacío o inválido es "sin precio". */
export const leerPago = (texto: string): number | null => {
  const limpio = texto.trim().replace(",", ".");
  if (!/^\d{1,7}(\.\d{0,2})?$/.test(limpio)) return null;
  const n = Number(limpio);
  return n > 0 ? n : null;
};
export const porPieza = (pago: number | null, piezas: number) =>
  pago !== null && piezas > 0 ? pago / piezas : null;
export const dinero = (n: number, moneda: string) => `${moneda} ${n.toFixed(2).replace(".", ",")}`;

export const recordDe = (visitas: Visita[]) => Math.max(0, ...visitas.map((v) => total(v.conteo)));

export const descubiertos = (e: Estado): Set<Tipo> => {
  const s = new Set<Tipo>(tiposDe(contar(e.sesion.toques)));
  for (const v of e.visitas) for (const t of tiposDe(v.conteo)) s.add(t);
  return s;
};

/** Cinta: primero el misterioso, luego los favoritos y después el resto. */
export const ordenCinta = (favoritos: Tipo[]): Tipo[] => [
  "misterio",
  ...ALBUM.filter((t) => favoritos.includes(t)),
  ...ALBUM.filter((t) => !favoritos.includes(t)),
];

// Logros: se calculan de los datos, no se guardan aparte

export const ACCESORIOS: { id: IdAccesorio; nombre: string; como: string }[] = [
  { id: "flor", nombre: "Flor de cerezo", como: "Prueba 5 tipos en una visita" },
  { id: "vincha", nombre: "Vincha de itamae", como: "Llega a 25 piezas en una visita" },
  { id: "lentes", nombre: "Lentes de sol", como: "Guarda 3 visitas" },
  { id: "corona", nombre: "Corona", como: "Llega a 50 piezas en una visita" },
];

export const ganados = (e: Estado): IdAccesorio[] => {
  const conteos = [contar(e.sesion.toques), ...e.visitas.map((v) => v.conteo)];
  const max = Math.max(...conteos.map(total));
  const cumple: Record<IdAccesorio, boolean> = {
    flor: conteos.some((c) => tiposDe(c).length >= 5),
    vincha: max >= 25,
    lentes: e.visitas.length >= 3,
    corona: max >= 50,
  };
  return ACCESORIOS.filter((a) => cumple[a.id]).map((a) => a.id);
};

/** "auto" le pone el último ganado de la lista. */
export const puesto = (e: Estado): IdAccesorio | null => {
  const g = ganados(e);
  if (e.accesorio === "ninguno") return null;
  if (e.accesorio !== "auto" && g.includes(e.accesorio)) return e.accesorio;
  return g.at(-1) ?? null;
};

// Cambios: funciones puras que devuelven un estado nuevo

const conSesion = (e: Estado, cambio: Partial<Sesion>): Estado => ({ ...e, sesion: { ...e.sesion, ...cambio } });

export const sumar = (e: Estado, t: Tipo, n: number, ahora: number): Estado =>
  conSesion(e, { inicio: e.sesion.inicio ?? ahora, toques: [...e.sesion.toques, { t, n }] });

export const deshacer = (e: Estado): Estado => {
  const toques = e.sesion.toques.slice(0, -1);
  return conSesion(e, { toques, inicio: toques.length ? e.sesion.inicio : null });
};

/** Le pone nombre a una pieza misteriosa, sin cambiar el total. */
export const identificar = (e: Estado, t: Tipo): Estado => {
  const toques = [...e.sesion.toques];
  const i = toques.findIndex((x) => x.t === "misterio");
  const m = toques[i];
  if (!m || t === "misterio") return e;
  toques.splice(i, 1, { t, n: 1 }, ...(m.n > 1 ? [{ t: m.t, n: m.n - 1 }] : []));
  return conSesion(e, { toques });
};

export const anotar = (e: Estado, cambio: Partial<Pick<Sesion, "pago" | "lugar">>) => conSesion(e, cambio);
export const descartar = (e: Estado): Estado => ({ ...e, sesion: sesionVacia() });

export const guardarVisita = (e: Estado, id: string, ahora: number): Estado => {
  const conteo = contar(e.sesion.toques);
  if (total(conteo) === 0) return e;
  const visita: Visita = {
    id,
    inicio: e.sesion.inicio ?? ahora,
    fin: ahora,
    conteo,
    pago: leerPago(e.sesion.pago),
    moneda: e.moneda,
    lugar: e.sesion.lugar.trim(),
  };
  return { ...descartar(e), visitas: [visita, ...e.visitas] };
};

export const borrarVisita = (e: Estado, id: string): Estado => ({
  ...e,
  visitas: e.visitas.filter((v) => v.id !== id),
});

export const alternarFavorito = (e: Estado, t: Tipo): Estado => ({
  ...e,
  favoritos: e.favoritos.includes(t) ? e.favoritos.filter((x) => x !== t) : [...e.favoritos, t],
});

// Estadísticas del historial

export const resumen = (visitas: Visita[]) => {
  const suma: Conteo = {};
  for (const v of visitas) for (const t of ALBUM) if (v.conteo[t]) suma[t] = (suma[t] ?? 0) + v.conteo[t];
  const favorito = tiposDe(suma).sort((a, b) => (suma[b] ?? 0) - (suma[a] ?? 0))[0] ?? null;
  const piezas = visitas.reduce((s, v) => s + total(v.conteo), 0);
  // Solo se comparan precios de una misma moneda: la de la visita más reciente con precio.
  const moneda = visitas.find((v) => v.pago !== null)?.moneda;
  const mejor =
    visitas
      .filter((v) => v.pago !== null && v.moneda === moneda)
      .sort((a, b) => porPieza(a.pago, total(a.conteo))! - porPieza(b.pago, total(b.conteo))!)[0] ?? null;
  return {
    piezas,
    record: recordDe(visitas),
    promedio: visitas.length ? Math.round(piezas / visitas.length) : 0,
    favorito,
    mejor,
  };
};

// Lectura de lo guardado: nunca se confía en que venga bien formado

const obj = (x: unknown): Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
const lista = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const texto = (x: unknown, max = 60) => (typeof x === "string" ? x.slice(0, max) : "");
const entero = (x: unknown): x is number => Number.isInteger(x) && (x as number) > 0;
const fecha = (x: unknown): x is number => entero(x) && x <= 8.64e15;
const moneda = (x: unknown) => (MONEDAS.includes(x as string) ? (x as string) : "Bs");

export const limpiar = (crudo: unknown): Estado => {
  const r = obj(crudo);
  const s = obj(r.sesion);
  const toques = lista(s.toques)
    .map(obj)
    .flatMap(({ t, n }) => (esTipo(t) && entero(n) ? [{ t, n }] : []));
  const visitas = lista(r.visitas)
    .map(obj)
    .flatMap((v): Visita[] => {
      const c = obj(v.conteo);
      const conteo: Conteo = {};
      for (const t of TODOS) if (entero(c[t])) conteo[t] = c[t];
      if (typeof v.id !== "string" || !fecha(v.inicio) || !fecha(v.fin) || total(conteo) === 0) return [];
      const pago = typeof v.pago === "number" && Number.isFinite(v.pago) && v.pago > 0 ? v.pago : null;
      return [{ id: v.id, inicio: v.inicio, fin: v.fin, conteo, pago, moneda: moneda(v.moneda), lugar: texto(v.lugar) }];
    });
  const elegibles: unknown[] = ["auto", "ninguno", ...ACCESORIOS.map((a) => a.id)];
  return {
    sesion: {
      inicio: toques.length && fecha(s.inicio) ? s.inicio : null,
      toques,
      pago: texto(s.pago, 12),
      lugar: texto(s.lugar),
    },
    visitas,
    favoritos: [...new Set(lista(r.favoritos).filter(esTipo))].filter((t) => t !== "misterio"),
    sonido: r.sonido === true,
    moneda: moneda(r.moneda),
    accesorio: elegibles.includes(r.accesorio) ? (r.accesorio as Eleccion) : "auto",
  };
};
