import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fabulettre",
  description: "Un feuilleton illustré par la poste, dont votre enfant est le héros.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FF5F00",
};

// Polices libres (OFL) de brand/DA.md : Archivo (titres), Lexend (récit), Andika (répliques de l'enfant).
// Seules les graisses utilisées sont demandées (4 fichiers).
const POLICES =
  "https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@1,125,800..900&family=Lexend:wght@400..600&family=Andika:wght@400;700&display=swap";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={POLICES} />
      </head>
      <body>{children}</body>
    </html>
  );
}
