import type { Metadata, Viewport } from "next";
import { DotGothic16, Pixelify_Sans } from "next/font/google";
import "./globals.css";

const texto = DotGothic16({ weight: "400", subsets: ["latin"], variable: "--texto" });
const titulo = Pixelify_Sans({ weight: "700", subsets: ["latin"], variable: "--titulo" });

const descripcion = "Cuenta las piezas que comes en el rodizio de sushi mientras tu fugu se infla.";

export const metadata: Metadata = {
  title: "Sushi Tap",
  description: descripcion,
  applicationName: "Sushi Tap",
  appleWebApp: { capable: true, title: "Sushi Tap", statusBarStyle: "black-translucent" },
  openGraph: { title: "Sushi Tap", description: descripcion, locale: "es_BO", type: "website" },
};

export const viewport: Viewport = { themeColor: "#2a2454", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${texto.variable} ${titulo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
