import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Myteck Football Intelligence",
  description: "Statistiques football et analyses prédictives issues de modèles développés par Myteck.",
  applicationName: "Myteck Football Intelligence",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon-192.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon-192.svg", type: "image/svg+xml" }]
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Myteck Football" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#176b52",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
