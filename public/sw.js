// Permite abrir la app sin internet. La cuenta no pasa por aquí: vive en localStorage.
const CACHE = "sushi-tap-1";
const BASE = ["/", "/manifest.webmanifest", "/icono-192.png", "/icono-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const esEstatico = (url) => url.origin === self.location.origin && url.pathname.startsWith("/_next/static/");

self.addEventListener("message", (e) => {
  if (!Array.isArray(e.data)) return;
  const urls = e.data.filter((u) => typeof u === "string" && esEstatico(new URL(u)));
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(urls.map(async (u) => (await c.match(u)) || c.add(u)))));
});

const guardar = (pedido, respuesta) => {
  if (!respuesta.ok) return respuesta;
  const copia = respuesta.clone();
  caches.open(CACHE).then((c) => c.put(pedido, copia));
  return respuesta;
};

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // La página: primero la red para tener la última versión, y si falla, la guardada
  if (request.mode === "navigate" && url.pathname === "/") {
    e.respondWith(fetch(request).then((r) => guardar("/", r)).catch(() => caches.match("/")));
  } else if (esEstatico(url)) {
    // Estos archivos cambian de nombre en cada versión, así que lo guardado siempre sirve
    e.respondWith(caches.match(request).then((r) => r || fetch(request).then((x) => guardar(request, x))));
  } else if (BASE.includes(url.pathname)) {
    e.respondWith(fetch(request).then((r) => guardar(request, r)).catch(() => caches.match(request)));
  }
});
