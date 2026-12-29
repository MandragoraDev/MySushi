/** Tipos de sushi. El orden es el del álbum y el de la cinta. */
export const SUSHI = {
  misterio: { nombre: "No sé cuál es", pista: "piezas que contaste sin elegir el tipo." },
  salmon: { nombre: "Salmón", pista: "pescado naranja con rayitas claras, sobre arroz." },
  maki: { nombre: "Maki", pista: "rollito chico con el alga por fuera." },
  california: { nombre: "California", pista: "rollo con el arroz por fuera y palta adentro." },
  atun: { nombre: "Atún", pista: "pescado rojo oscuro sobre arroz." },
  ebi: { nombre: "Langostino", pista: "langostino con su colita, sobre arroz." },
  temaki: { nombre: "Temaki", pista: "cono de alga que se come con la mano." },
  ikura: { nombre: "Ikura", pista: "bolitas naranjas brillantes, sobre arroz con alga." },
  tamago: { nombre: "Huevo", pista: "omelette amarillo sujeto con una tira de alga." },
  sashimi: { nombre: "Sashimi", pista: "tajadas de pescado solas, sin arroz." },
  unagi: { nombre: "Anguila", pista: "pescado marrón con salsa dulce, sobre arroz." },
  dragon: { nombre: "Dragon roll", pista: "rollo cubierto con láminas de palta." },
  tempura: { nombre: "Tempura", pista: "frito y crocante, de color dorado." },
} as const;

export type Tipo = keyof typeof SUSHI;

export const esTipo = (x: unknown): x is Tipo => typeof x === "string" && Object.hasOwn(SUSHI, x);
export const TODOS = Object.keys(SUSHI) as Tipo[];
/** Los que se pueden descubrir: todos menos el misterioso. */
export const ALBUM: Tipo[] = TODOS.filter((t) => t !== "misterio");
