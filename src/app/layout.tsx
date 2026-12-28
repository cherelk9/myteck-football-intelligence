import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Myteck Football Intelligence",
  description: "Statistiques football et analyses prédictives issues de modèles développés par Myteck.",
  applicationName: "Myteck Football Intelligence",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Myteck Football" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f8fa",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
