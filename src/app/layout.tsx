import type { Metadata, Viewport } from "next";
import "./globals.css";
import RouteTransition from "@/components/RouteTransition";

export const metadata: Metadata = {
  title: "Myteck Football Intelligence",
  description: "Statistiques football et analyses prédictives issues de modèles développés par Myteck.",
  applicationName: "Myteck Football Intelligence",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon-192.svg?v=2", type: "image/svg+xml", sizes: "192x192" },
      { url: "/icon-512.svg?v=2", type: "image/svg+xml", sizes: "512x512" }
    ],
    apple: [{ url: "/icon-192.svg?v=2", type: "image/svg+xml", sizes: "192x192" }]
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Myteck Football" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#176b52",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}<RouteTransition /></body></html>;
}
