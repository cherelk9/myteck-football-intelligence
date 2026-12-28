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
      { url: "/icon-192.png?v=3", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png?v=3", type: "image/png", sizes: "512x512" }
    ],
    apple: [{ url: "/icon-180.png?v=3", type: "image/png", sizes: "180x180" }]
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Myteck Football" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e8f3ee",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}<RouteTransition /></body></html>;
}
