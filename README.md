# MySushi

Cuenta las piezas que comes en un rodizio de sushi. Un fugu en pixel art se infla con cada una y, al terminar, puedes ver cuánto te salió cada pieza.

- Toca un sushi para sumarlo. Si no sabes cuál es, toca al fugu.
- Mantén presionado un plato para sumar una porción entera o marcarlo como favorito.
- Al terminar, guarda la visita o comparte la boleta como imagen.
- El álbum muestra los tipos que ya probaste y cómo reconocer cada uno.

No pide cuenta ni usa servidor: todo queda guardado en tu dispositivo. Se puede instalar en el celular y funciona sin internet.

## Desarrollo

Hecha con Next.js, React y TypeScript. Los dibujos son código, en `src/pixel`. Necesita Node 22.18 o superior.

```bash
npm install
npm run dev
npm test
npm run lint
npm run typecheck
```

`npm run iconos` vuelve a generar los íconos a partir de los dibujos.

## Autoría

© 2026 MandragoraDev ([@mandragora.dev](https://www.instagram.com/mandragora.dev/)). Todos los derechos reservados.

Puedes ver el código para aprender, pero no copiar, publicar ni reutilizar el código o los dibujos sin permiso.
