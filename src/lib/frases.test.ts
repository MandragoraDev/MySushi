import assert from "node:assert/strict";
import { test } from "node:test";
import { estadoInicial, guardarVisita, sumar } from "./estado.ts";
import { frase, reaccion } from "./frases.ts";

const conRecord = guardarVisita(sumar(estadoInicial(), "maki", 10, 1), "a", 2);

test("avisa cuando falta poco para el récord y celebra al pasarlo", () => {
  const siete = sumar(conRecord, "maki", 7, 3);
  assert.equal(frase(siete), "¡Te faltan 3 para tu récord!");
  const diez = sumar(siete, "maki", 3, 3);
  assert.match(frase(diez), /Empataste/);
  assert.equal(reaccion(siete, diez), null);
  assert.deepEqual(reaccion(diez, sumar(diez, "maki", 1, 3)), { texto: "¡Nuevo récord! Ya van 11 piezas.", fiesta: true });
  assert.match(reaccion(siete, sumar(siete, "maki", 8, 3))!.texto, /Nuevo récord/, "también si se pasa de golpe");
});

test("la primera visita no tiene récord que romper", () => {
  const e = estadoInicial();
  assert.equal(reaccion(e, sumar(e, "maki", 8, 1))?.fiesta, false);
});

test("festeja un accesorio una sola vez", () => {
  const a = sumar(estadoInicial(), "maki", 24, 1);
  const b = sumar(a, "maki", 1, 1);
  assert.match(reaccion(a, b)!.texto, /Vincha/);
  assert.equal(reaccion(b, sumar(b, "maki", 1, 1)), null);
});
