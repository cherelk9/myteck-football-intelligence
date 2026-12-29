"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, Bell, BrainCircuit, CalendarDays, CircleDot, Gauge, Menu, X, ChartNoAxesCombined, Trophy } from "lucide-react";
import TicketSettlementWatcher from "@/components/TicketSettlementWatcher";

const items = [
  { id: "overview", href: "/", label: "Vue générale", icon: Gauge },
  { id: "matches", href: "/matchs", label: "Matchs", icon: CalendarDays },
  { id: "statistics", href: "/statistiques", label: "Statistiques", icon: BarChart3 },
  { id: "predictions", href: "/pronostics", label: "Pronostics IA", icon: BrainCircuit },
  { id: "events", href: "/evenements", label: "Événements", icon: CircleDot },
  { id: "results", href: "/resultats", label: "Résultats", icon: Trophy },
  { id: "laboratory", href: "/laboratoire", label: "Laboratoire ML", icon: ChartNoAxesCombined },
];

export default function PersistentNav({ active = "" }: { active?: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = active || (pathname === "/matchs" ? "matches" : pathname === "/evenements" ? "events" : pathname === "/statistiques" ? "statistics" : pathname === "/pronostics" ? "predictions" : pathname === "/resultats" ? "results" : pathname === "/match" ? "match" : pathname === "/laboratoire" ? "laboratory" : "overview");
  return <>
    <TicketSettlementWatcher/>
    <header className="topbar persistent-topbar">
      <button className="menu-toggle" aria-label="Ouvrir le menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={19}/></button>
      <Link className="brand" href="/#overview"><span className="brand-logo"><Activity size={20}/></span><span className="brand-wordmark"><strong>MYTECK</strong><b>FOOTBALL</b><small>INTELLIGENCE</small></span></Link>
      <nav className="top-nav" aria-label="Navigation principale">
        {items.slice(0,6).map(item => <Link key={item.href} href={item.href} aria-current={current === item.id ? "page" : undefined}>{item.label}</Link>)}
      </nav>
      <div className="topbar-tools">
        <span className="profile-presence" title="Interface disponible"><i/></span>
        <Link className="notification-bell" href="/#overview" aria-label="Notifications"><Bell size={18}/></Link>
        <Link className="profile-button" href="/#overview" aria-label="Profil">M</Link>
      </div>
    </header>
    <aside className={open ? "sports-sidebar is-open" : "sports-sidebar"} aria-label="Navigation Myteck Football">
      <div className="sidebar-drawer-head">
        <div className="sidebar-drawer-brand"><span className="sidebar-logo"><Activity size={21}/></span><div><small>MYTECK FOOTBALL</small><h2>Navigation</h2><p>Votre espace d’intelligence footballistique</p></div></div>
        <button className="sidebar-close" onClick={() => setOpen(false)} aria-label="Fermer le menu"><X size={18}/></button>
      </div>
      <div className="sidebar-group-label">ESPACE ANALYTIQUE</div>
      {items.map(item => <Link key={item.href} className={current === item.id ? "sidebar-link selected" : "sidebar-link"} href={item.href} onClick={() => setOpen(false)}><span className="drawer-icon"><item.icon size={17}/></span><div><b>{item.label}</b></div></Link>)}
      <div className="sidebar-foot">MYTECK FOOTBALL INTELLIGENCE <span>Football · Modèles maison · Gratuit</span></div>
    </aside>
    {open && <button className="sidebar-scrim" aria-label="Fermer le menu" onClick={() => setOpen(false)}/>}
  </>;
}
