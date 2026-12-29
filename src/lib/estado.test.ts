import assert from "node:assert/strict";
import { test } from "node:test";
import * as E from "./estado.ts";
import type { Tipo } from "./sushi.ts";

const comer = (...pasos: [Tipo, number][]) =>
  pasos.reduce((e, [t, n]) => E.sumar(e, t, n, 1000), E.estadoInicial());
const cuantas = (e: E.Estado) => E.total(E.contar(e.sesion.toques));

test("suma de a una o por porción, y deshacer quita el último toque entero", () => {
  const e = comer(["salmon", 1], ["maki", 8]);
  assert.equal(cuantas(e), 9);
  assert.equal(cuantas(E.deshacer(e)), 1);
  const vacio = E.deshacer(E.deshacer(E.deshacer(e)));
  assert.equal(cuantas(vacio), 0);
  assert.equal(vacio.sesion.inicio, null);
});

test("la hora de inicio es la de la primera pieza", () => {
  assert.equal(E.sumar(comer(["salmon", 1]), "maki", 1, 9999).sesion.inicio, 1000);
});

test("lo guardado sobrevive a una recarga sin perder nada", () => {
  let e = E.anotar(comer(["salmon", 2], ["misterio", 4]), { pago: "120,5", lugar: "Osaka" });
  e = E.sumar(E.guardarVisita(E.alternarFavorito(e, "atun"), "a", 5000), "ebi", 1, 6000);
  assert.deepEqual(E.limpiar(JSON.parse(JSON.stringify(e))), e);
});

test("datos rotos no rompen la app", () => {
  for (const x of [null, 3, "x", [], { sesion: 1, visitas: {}, favoritos: "a" }])
    assert.deepEqual(E.limpiar(x), E.estadoInicial());
  const e = E.limpiar({
    sesion: { inicio: "ayer", toques: [{ t: "pizza", n: 1 }, { t: "maki", n: -2 }, { t: "maki", n: 2 }, null] },
    visitas: [{ id: "a", inicio: 1, fin: 2, conteo: { toString: 4 } }, { id: "b", inicio: 1, fin: 9e15, conteo: { maki: 1 } }],
  });
  assert.equal(cuantas(e), 2);
  assert.equal(e.visitas.length, 0);
});

test("poner nombre a una pieza misteriosa no cambia el total", () => {
  const e = E.identificar(comer(["misterio", 3], ["maki", 1]), "atun");
  assert.deepEqual(E.contar(e.sesion.toques), { atun: 1, misterio: 2, maki: 1 });
  const sin = comer(["maki", 1]);
  assert.equal(E.identificar(sin, "atun"), sin);
});

test("el precio es opcional y acepta coma o punto", () => {
  assert.equal(E.leerPago("120,50"), 120.5);
  assert.equal(E.leerPago(" 120. "), 120);
  for (const x of ["", "0", "abc", "-5", "1.2.3", "1e5"]) assert.equal(E.leerPago(x), null);
  assert.equal(E.porPieza(120, 0), null);
  assert.equal(E.dinero(E.porPieza(120, 31)!, "Bs"), "Bs 3,87");
});

test("guardar una visita la agrega y deja la mesa vacía", () => {
  const e = E.guardarVisita(E.anotar(comer(["maki", 8]), { pago: "80", lugar: " Kai " }), "a", 5000);
  assert.deepEqual(e.visitas, [
    { id: "a", inicio: 1000, fin: 5000, conteo: { maki: 8 }, pago: 80, moneda: "Bs", lugar: "Kai" },
  ]);
  assert.equal(cuantas(e), 0);
  assert.equal(e.sesion.pago, "");
  assert.equal(E.guardarVisita(e, "b", 6000), e, "sin piezas no se guarda nada");
  assert.equal(E.borrarVisita(e, "a").visitas.length, 0);
});

test("los accesorios salen de los datos y se pueden elegir", () => {
  assert.equal(E.puesto(comer(["maki", 24])), null);
  const e = comer(["maki", 21], ["atun", 1], ["ebi", 1], ["ikura", 1], ["temaki", 1]);
  assert.deepEqual(E.ganados(e), ["flor", "vincha"]);
  assert.equal(E.puesto(e), "vincha");
  assert.equal(E.puesto({ ...e, accesorio: "flor" }), "flor");
  assert.equal(E.puesto({ ...e, accesorio: "ninguno" }), null);
  assert.equal(E.puesto({ ...e, accesorio: "corona" }), "vincha", "uno no ganado no se pone");
});

test("las piezas misteriosas suman al total pero no descubren tipos", () => {
  const e = comer(["misterio", 5], ["maki", 1]);
  assert.deepEqual([...E.descubiertos(e)], ["maki"]);
  assert.equal(cuantas(e), 6);
});

test("los favoritos van primero, después del misterioso, y no falta ninguno", () => {
  const c = E.ordenCinta(["tempura", "atun"]);
  assert.deepEqual(c.slice(0, 4), ["misterio", "atun", "tempura", "salmon"]);
  assert.equal(new Set(c).size, 13);
});

test("el resumen compara precios solo en la misma moneda", () => {
  const v = (id: string, maki: number, pago: number | null, moneda = "Bs"): E.Visita =>
    ({ id, inicio: 1, fin: 2, conteo: { maki }, pago, moneda, lugar: "" });
  const r = E.resumen([v("a", 10, null), v("b", 20, 100), v("c", 40, 120), v("d", 10, 10, "$")]);
  assert.equal(r.mejor?.id, "c");
  assert.equal(r.record, 40);
  assert.equal(r.piezas, 80);
  assert.equal(r.promedio, 20);
  assert.equal(r.favorito, "maki");
  assert.deepEqual(E.resumen([]), { piezas: 0, record: 0, promedio: 0, favorito: null, mejor: null });
});
