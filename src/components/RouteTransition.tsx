"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import "./RouteTransition.css";

type Phase = "hidden" | "enter" | "leave";

export default function RouteTransition() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("hidden");
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    setPhase("enter");
    const leave = window.setTimeout(() => setPhase("leave"), 470);
    const finish = window.setTimeout(() => setPhase("hidden"), 720);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(finish);
    };
  }, [pathname]);

  if (phase === "hidden") return null;

  const routeLabels: Record<string, { eyebrow: string; title: string; detail: string }> = {
    "/": { eyebrow: "TABLEAU DE BORD", title: "Vue générale", detail: "Préparation de votre accueil Myteck" },
    "/statistiques": { eyebrow: "DONNÉES & INDICATEURS", title: "Statistiques", detail: "Préparation des indicateurs et des performances" },
    "/pronostics": { eyebrow: "MODÈLES & PROBABILITÉS", title: "Pronostics IA", detail: "Préparation des analyses et des tickets" },
    "/evenements": { eyebrow: "MARCHÉS & RENCONTRES", title: "Événements", detail: "Préparation des filtres et des rencontres" },
    "/laboratoire": { eyebrow: "ESPACE DE SIMULATION", title: "Laboratoire ML", detail: "Préparation de votre espace de simulation" },
    "/match": { eyebrow: "DOSSIER DE RENCONTRE", title: "Analyse du match", detail: "Préparation des données de la rencontre" },
  };
  const destination = routeLabels[pathname] ?? { eyebrow: "ESPACE MYTECK", title: "Ouverture de votre espace", detail: "Préparation de vos données football" };

  return (
    <div className={`route-transition route-transition--${phase}`} role="status" aria-live="polite" aria-label="Changement de page Myteck">
      <div className="route-transition-card">
        <div className="route-transition-brand">
          <span className="route-transition-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </span>
          <span><b>MYTECK <i>FOOTBALL</i></b><small>INTELLIGENCE</small></span>
          <span className="route-transition-live"><i/> LIVE</span>
        </div>

        <div className="route-transition-pitch" aria-hidden="true">
          <span className="route-pitch-half"/>
          <span className="route-pitch-circle"/>
          <span className="route-pitch-box route-pitch-box--left"/>
          <span className="route-pitch-box route-pitch-box--right"/>
          <span className="route-pitch-player route-pitch-player--one"/>
          <span className="route-pitch-player route-pitch-player--two"/>
          <span className="route-pitch-player route-pitch-player--three"/>
          <span className="route-pitch-player route-pitch-player--four"/>
          <span className="route-pitch-trail"/>
          <span className="route-pitch-ball"/>
        </div>

        <div className="route-transition-copy">
          <small>{destination.eyebrow}</small>
          <strong>{destination.title}</strong>
          <span>{destination.detail}</span>
        </div>

        <div className="route-transition-progress" aria-hidden="true"><span/></div>
        <div className="route-transition-stages" aria-hidden="true">
          <span><i/> MATCH</span><b/><span><i/> DONNÉES</span><b/><span><i/> ANALYSE</span>
        </div>
      </div>
    </div>
  );
}
