import type { NextConfig } from "next";

const config: NextConfig = {
  // Hay otros proyectos en la carpeta de arriba: esta es la raíz.
  turbopack: { root: import.meta.dirname },
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
    },
  ],
};

export default config;
