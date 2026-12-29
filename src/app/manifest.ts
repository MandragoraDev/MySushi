import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Sushi Tap",
    short_name: "Sushi Tap",
    description: "Cuenta las piezas que comes en el rodizio de sushi.",
    lang: "es",
    start_url: "/",
    display: "standalone",
    background_color: "#2a2454",
    theme_color: "#2a2454",
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icono-512-mascara.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
