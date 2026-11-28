import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ImmoPilot", template: "%s · ImmoPilot" },
  description: "Logiciel de gestion pour agences immobilières : biens et mandats, acquéreurs, prospection, carte des ventes réelles et analyse du prix.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Lire l'en-tête rend chaque page dynamique : indispensable pour qu'elle reçoive son nonce CSP.
  await headers();
  return (
    <html lang="fr">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
