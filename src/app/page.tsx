"use client";

import { useEffect, useMemo, useState } from "react";
import FootballLab from "@/components/FootballLab";
import FootballLoader from "@/components/FootballLoader";
import PwaInstall from "@/components/PwaInstall";
import MatchFeed from "@/components/MatchFeed";
import {
  Activity, ArrowUpRight, BarChart3, Bell, BrainCircuit, CalendarDays,
  Check, ChevronRight, CircleDot, Database, Flag, Goal, Menu,
  ShieldCheck, Sparkles, Target, Trophy, Waves, X, Trash2,
  Gauge, ChartNoAxesCombined
} from "lucide-react";

type NoticeKind = "goal" | "live" | "analysis" | "prediction" | "result" | "system";
type Notice = { id: string; title: string; message: string; kind: NoticeKind; createdAt: number; read: boolean; href: string };

const STORE = "myteck-football-notifications-v1";
const TOMBSTONES = "myteck-football-notification-tombstones-v1";
const CLEAR_BEFORE = "myteck-football-notification-clear-before-v1";
const SOUND = "myteck-football-sound-enabled";

const eventGroups = [
  { title: "Résultats & buts", icon: Goal, items: ["1N2", "Score exact", "Buts par équipe", "Mi-temps / fin de match"] },
  { title: "Corners", icon: Flag, items: ["Total corners", "Corners par équipe", "1re mi-temps", "2e mi-temps"] },
  { title: "Tirs & occasions", icon: Target, items: ["Tirs totaux", "Tirs cadrés", "Occasions franches", "Expected Goals"] },
  { title: "Discipline", icon: ShieldCheck, items: ["Cartons jaunes", "Cartons rouges", "Fautes", "Hors-jeu"] },
  { title: "Jeu collectif", icon: Waves, items: ["Possession", "Passes réussies", "Duels", "Attaques dangereuses"] },
  { title: "Joueurs", icon: Activity, items: ["Buteur potentiel", "Tirs par joueur", "Passe décisive", "Carton joueur"] },
];

const nav = [
  { id: "overview", label: "Vue générale", detail: "Tableau de bord", icon: Gauge },
  { id: "statistics", label: "Statistiques", detail: "Données et indicateurs", icon: BarChart3 },
  { id: "predictions", label: "Pronostics IA", detail: "Modèles et probabilités", icon: BrainCircuit },
  { id: "events", label: "Événements", detail: "Marchés et événements", icon: CircleDot },
  { id: "laboratory", label: "Laboratoire ML", detail: "Apprentissage et validation", icon: ChartNoAxesCombined },
];

function iconFor(kind: NoticeKind) {
  if (kind === "goal") return "⚽";
  if (kind === "live") return "●";
  if (kind === "analysis") return "✦";
  if (kind === "prediction") return "✧";
  if (kind === "result") return "▤";
  return "◈";
}
function playNoticeSound() {
  try {
    const Audio = window.AudioContext;
    if (!Audio) return;
    const ctx = new Audio();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, ctx.currentTime);
    oscillator.frequency.setValueAtTime(1174, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.32);
    oscillator.connect(gain); gain.connect(ctx.destination);
    oscillator.start(); oscillator.stop(ctx.currentTime + 0.34);
    oscillator.onended = () => void ctx.close();
  } catch { /* Audio may require a prior user gesture. */ }
}

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notice[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [pushState, setPushState] = useState("Configuration serveur nécessaire");
  const [activeSection, setActiveSection] = useState("overview");
  const [toast, setToast] = useState<Notice | null>(null);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const bootTimer = window.setTimeout(() => setBooting(false), 650);
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "[]") as Notice[];
      const deleted = new Set<string>(JSON.parse(localStorage.getItem(TOMBSTONES) || "[]"));
      const clearBefore = Number(localStorage.getItem(CLEAR_BEFORE) || 0);
      setNotifications(saved.filter((item) => !deleted.has(item.id) && item.createdAt > clearBefore).slice(0, 60));
      setSoundEnabled(localStorage.getItem(SOUND) === "true");
    } catch { setNotifications([]); }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
        .then(() => setPushState("Service Worker prêt · push serveur à connecter"))
        .catch(() => setPushState("Service Worker indisponible"));
    }
    return () => window.clearTimeout(bootTimer);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify(notifications)); } catch { /* Keep in-memory state. */ }
  }, [notifications]);

  useEffect(() => {
    const onAppNotice = (event: Event) => {
      const detail = (event as CustomEvent<Notice>).detail;
      if (!detail?.id || !detail.title) return;
      setNotifications((previous) => previous.some((item) => item.id === detail.id) ? previous : [{ ...detail, read: false }, ...previous].slice(0, 60));
      setToast({ ...detail, read: false });
      if (soundEnabled) playNoticeSound();
    };
    window.addEventListener("myteck:notification", onAppNotice);
    return () => window.removeEventListener("myteck:notification", onAppNotice);
  }, [soundEnabled]);

  useEffect(() => {
    const onScroll = () => {
      const sections = nav.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[];
      const current = sections.find((section) => section.getBoundingClientRect().top > 70 && section.getBoundingClientRect().top < 280);
      if (current) setActiveSection(current.id);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const unread = useMemo(() => notifications.filter((item) => !item.read).length, [notifications]);
  const visibleNotifications = useMemo(
    () => notifications.filter((item) => filter === "all" || !item.read),
    [notifications, filter]
  );

  function goTo(id: string) {
    setSidebarOpen(false);
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function saveRead(next: Notice[]) {
    setNotifications(next);
    try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* Keep local state. */ }
  }
  function markAllRead() { saveRead(notifications.map((item) => ({ ...item, read: true }))); }
  function deleteOne(id: string) {
    const tombstones = new Set<string>();
    try { JSON.parse(localStorage.getItem(TOMBSTONES) || "[]").forEach((value: string) => tombstones.add(value)); } catch { /* Ignore invalid cache. */ }
    tombstones.add(id);
    try { localStorage.setItem(TOMBSTONES, JSON.stringify([...tombstones].slice(-1000))); } catch { /* Ignore storage errors. */ }
    saveRead(notifications.filter((item) => item.id !== id));
    if (toast?.id === id) setToast(null);
  }
  function clearAll() {
    const now = Date.now();
    const tombstones = new Set<string>();
    try { JSON.parse(localStorage.getItem(TOMBSTONES) || "[]").forEach((value: string) => tombstones.add(value)); } catch { /* Ignore invalid cache. */ }
    notifications.forEach((item) => tombstones.add(item.id));
    try {
      localStorage.setItem(TOMBSTONES, JSON.stringify([...tombstones].slice(-1000)));
      localStorage.setItem(CLEAR_BEFORE, String(now));
      localStorage.setItem(STORE, "[]");
    } catch { /* Ignore storage errors. */ }
    setNotifications([]);
    setToast(null);
  }
  async function requestNotifications() {
    if (!("Notification" in window)) { setPushState("Notifications non prises en charge"); return; }
    const permission = await Notification.requestPermission();
    if (permission === "granted") setPushState("Autorisation accordée · serveur push à connecter");
    else if (permission === "denied") setPushState("Autorisation refusée · Réglages du navigateur");
    else setPushState("Autorisation non accordée");
  }
  function toggleSound() {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try { localStorage.setItem(SOUND, String(next)); } catch { /* Ignore storage errors. */ }
    if (next) playNoticeSound();
  }

  return (
    <main className="shell">
      <header className="topbar">
        <button className="menu-toggle" aria-label="Ouvrir le menu" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)}><Menu size={19}/></button>
        <a className="brand" href="#overview" onClick={(event) => { event.preventDefault(); goTo("overview"); }}><span className="brand-logo"><Activity size={20}/></span><span className="brand-wordmark"><strong>MYTECK</strong><b>FOOTBALL</b><small>INTELLIGENCE</small></span></a>
        <nav className="top-nav" aria-label="Navigation principale">
          {nav.slice(0, 4).map((item) => <button key={item.id} onClick={() => goTo(item.id)}>{item.label}</button>)}
        </nav>
        <div className="topbar-tools">\n          <PwaInstall />
          <span className="profile-presence" title="Interface disponible"><i/></span>
          <button className={notificationsOpen ? "notification-bell active" : "notification-bell"} aria-label="Ouvrir les notifications" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen((value) => !value); setSidebarOpen(false); }}>
            <Bell size={18}/>{unread > 0 && <i>{unread > 99 ? "99+" : unread}</i>}
          </button>
          <button className="profile-button" aria-label="Profil" title="Profil public">M</button>
        </div>
      </header>

      <aside className={sidebarOpen ? "sports-sidebar is-open" : "sports-sidebar"} aria-label="Navigation Myteck Football Intelligence">
        <div className="sidebar-drawer-head">
          <div className="sidebar-drawer-brand"><span className="sidebar-logo"><Activity size={21}/></span><div><small>MYTECK FOOTBALL</small><h2>Navigation</h2><p>Votre espace d’intelligence footballistique</p></div></div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Fermer le menu"><X size={18}/></button>
        </div>
        <div className="sidebar-install-card"><span className="sidebar-action-icon"><Database size={16}/></span><div><b>Myteck Football Intelligence</b><small>Application web · Accès public</small></div><span className="drawer-status">BÊTA</span></div>
        <button className="sidebar-push-action" onClick={() => void requestNotifications()}><span className="sidebar-action-icon"><Bell size={16}/></span><div><b>Alertes football</b><small>{pushState}</small></div><i>{pushState.startsWith("Autorisation accordée") ? "ON" : "ACTIVER"}</i></button>
        <p className="sidebar-group-label">ESPACE ANALYTIQUE</p>
        {nav.map((item) => {
          const Icon = item.icon;
          return <button key={item.id} className={activeSection === item.id ? "sidebar-link selected" : "sidebar-link"} onClick={() => goTo(item.id)}><span className="drawer-icon"><Icon size={17}/></span><div><b>{item.label}</b><small>{item.detail}</small></div>{item.id === "predictions" && unread > 0 && <span className="sidebar-count">{unread > 99 ? "99+" : unread}</span>}</button>;
        })}
        <div className="sidebar-group-label">COUVERTURE DES ÉVÉNEMENTS</div>
        {eventGroups.map((group) => <div className="sidebar-group" key={group.title}><span>{group.title}</span>{group.items.slice(0, 2).map((item) => <button className="sidebar-link compact" key={item} onClick={() => goTo("events")}><span className="drawer-icon"><CircleDot size={15}/></span><div><b>{item}</b></div></button>)}</div>)}
        <div className="sidebar-foot">MYTECK FOOTBALL INTELLIGENCE <span>Football · Modèles maison · Gratuit</span></div>
      </aside>
      {sidebarOpen && <button className="sidebar-scrim" aria-label="Fermer le menu" onClick={() => setSidebarOpen(false)}/>}

      {notificationsOpen && <section className="notification-center" aria-label="Centre de notifications">
        <div className="notification-center-head">
          <div className="notification-title-wrap"><div className="eyebrow">MYTECK FOOTBALL · ALERTES</div><h2>Notifications <span className="notification-count">{notifications.length}</span></h2><p>{unread ? unread + " nouvelle(s) à consulter" : "Tu es à jour."}</p></div>
          <button className="notification-close" aria-label="Fermer les notifications" onClick={() => setNotificationsOpen(false)}><X size={18}/></button>
        </div>
        <div className="notification-toolbar">
          <button className={soundEnabled ? "notification-tool active" : "notification-tool"} onClick={toggleSound}>{soundEnabled ? "♫ Son activé" : "♫ Activer le son"}</button>
          <button className={filter === "all" ? "notification-tool active" : "notification-tool"} onClick={() => setFilter("all")}>Toutes</button>
          <button className={filter === "unread" ? "notification-tool active" : "notification-tool"} onClick={() => setFilter("unread")}>Non lues</button>
          <button className="notification-tool" disabled={!unread} onClick={markAllRead}>Tout lire</button>
          <button className="notification-tool danger" disabled={!notifications.length} onClick={clearAll}>Tout effacer</button>
        </div>
        <div className="notification-list">
          {visibleNotifications.length ? visibleNotifications.map((item) => <article key={item.id} className={item.read ? "notification-item" : "notification-item unread"}>
            <span className={"notification-kind " + item.kind}>{iconFor(item.kind)}</span>
            <button className="notification-open" onClick={() => { saveRead(notifications.map((entry) => entry.id === item.id ? { ...entry, read: true } : entry)); setNotificationsOpen(false); if (item.href.startsWith("#")) goTo(item.href.slice(1)); }}>
              <span className="notification-item-heading"><b>{item.title}</b>{!item.read && <i>Nouveau</i>}</span><span>{item.message}</span><small>{new Date(item.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}</small>
            </button>
            <button className="notification-delete" aria-label={"Supprimer " + item.title} onClick={() => deleteOne(item.id)}><Trash2 size={15}/></button>
          </article>) : <div className="notification-empty-state"><span><Check size={20}/></span><b>Aucune notification</b><p>Les alertes de matchs, de buts, de résultats et d’analyses apparaîtront ici dès que les flux seront connectés.</p></div>}
        </div>
        <div className="notification-footer-note"><ShieldCheck size={13}/> Notifications enregistrées sur cet appareil · {pushState}</div>
      </section>}

      {toast && <aside className="live-notification-toast sport-toast" role="status" aria-live="polite">
        <span className="live-notification-icon">{iconFor(toast.kind)}</span><span className="live-notification-copy"><b>{toast.title}</b><small>{toast.message}</small></span><button className="live-notification-close" onClick={() => setToast(null)} aria-label="Fermer"><X size={17}/></button>
      </aside>}

      {booting && <FootballLoader />}\n      <div className="content" id="overview">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14}/> LE LABORATOIRE FOOTBALL DE MYTECK</div>
            <h1>Le football, analysé<br/><span>dans chaque détail.</span></h1>
            <p>Nos propres modèles apprennent des matchs, des équipes et de leurs événements pour produire des statistiques et des prévisions mesurées.</p>
            <div className="hero-tags"><span><Database size={14}/> Données structurées</span><span><BrainCircuit size={14}/> Modèles maison</span><span><ShieldCheck size={14}/> Résultats vérifiés</span></div>
          </div>
          <div className="hero-side-mark"><div className="hero-orbit"><span>⚽</span></div><div className="hero-chip chip-one"><Activity size={14}/> Event intelligence</div><div className="hero-chip chip-two"><Target size={14}/> Model learning</div></div>
        </section>

        <section className="section" id="statistics">
          <div className="section-heading"><div><div className="eyebrow">CENTRE DE CONTRÔLE</div><h2>Vue d’ensemble</h2><p>Une lecture claire de l’état réel du projet et de ses données.</p></div><span className="muted-label"><CalendarDays size={15}/> Phase de fondation</span></div>
          <div className="metrics-grid">
            <Metric label="Compétitions intégrées" value="—" detail="En attente de collecte" icon={Trophy}/>
            <Metric label="Matchs historiques" value="—" detail="Dataset en préparation" icon={Database}/>
            <Metric label="Modèles certifiés" value="0" detail="Aucun modèle promu" icon={BrainCircuit}/>
            <Metric label="Événements suivis" value="6 familles" detail="Catalogue initial défini" icon={Activity}/>
          </div>
          <MatchFeed />
        </section>

        <section className="section" id="events">
          <div className="section-heading"><div><div className="eyebrow">COUVERTURE DU MOTEUR</div><h2>Événements analysés</h2><p>Une architecture multi-événements, du résultat aux statistiques individuelles.</p></div><a className="text-link" href="https://github.com/cherelk9/myteck-football-intelligence" target="_blank" rel="noreferrer">Voir le laboratoire <ArrowUpRight size={15}/></a></div>
          <div className="event-grid">{eventGroups.map((group) => { const Icon = group.icon; return <article className="event-card" key={group.title}><div className="event-card-title"><span><Icon size={18}/></span><b>{group.title}</b><ChevronRight size={16}/></div><div className="event-pills">{group.items.map((item) => <span key={item}>{item}</span>)}</div></article>; })}</div>
        </section>

        <section className="section" id="predictions">
          <div className="section-heading"><div><div className="eyebrow">MOTEUR PRÉDICTIF</div><h2>Pronostics IA</h2><p>Les prévisions seront publiées après collecte, entraînement et validation des modèles.</p></div><span className="status-pill"><i/> En préparation</span></div>
          <FootballLab />
        </section>

        <section className="section" id="laboratory">
          <div className="section-heading"><div><div className="eyebrow">APPRENTISSAGE & QUALITÉ</div><h2>Laboratoire ML</h2><p>Les modèles ne seront publiés qu’après validation chronologique indépendante.</p></div><span className="muted-label"><Database size={14}/> Pipeline à construire</span></div>
          <div className="laboratory-panel"><div className="lab-icon"><BrainCircuit size={22}/></div><div><b>Validation avant promotion</b><p>Découpage temporel, walk-forward, contrôle des fuites de données, calibration et suivi des performances.</p></div><span>NON CERTIFIÉ</span></div>
        </section>
        <footer><span>© {new Date().getFullYear()} MYTECK FOOTBALL INTELLIGENCE</span><span>Des données vérifiées. Des modèles évalués. Aucune certitude artificielle.</span></footer>
      </div>
    </main>
  );
}

function Metric({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof Activity }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{detail}</small></div>;
}
