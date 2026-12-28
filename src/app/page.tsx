import {
  Activity, ArrowUpRight, BarChart3, BrainCircuit, CalendarDays,
  ChevronRight, CircleDot, CloudRain, Crosshair, Database, Gauge,
  Goal, ShieldCheck, Sparkles, Target, Trophy, Waves,
} from "lucide-react";

const eventGroups = [
  { title: "Résultats & buts", icon: Goal, items: ["1N2", "Score exact", "Buts par équipe", "Mi-temps / fin de match"] },
  { title: "Corners", icon: FlagIcon, items: ["Total corners", "Corners par équipe", "1re mi-temps", "2e mi-temps"] },
  { title: "Tirs & occasions", icon: Crosshair, items: ["Tirs totaux", "Tirs cadrés", "Occasions franches", "Expected Goals"] },
  { title: "Discipline", icon: ShieldCheck, items: ["Cartons jaunes", "Cartons rouges", "Fautes", "Hors-jeu"] },
  { title: "Jeu collectif", icon: Waves, items: ["Possession", "Passes réussies", "Duels", "Attaques dangereuses"] },
  { title: "Joueurs", icon: Target, items: ["Buteur potentiel", "Tirs par joueur", "Passe décisive", "Carton joueur"] },
];

function FlagIcon({ size = 20 }: { size?: number }) {
  return <Activity size={size} />;
}

function Metric({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: typeof Activity }) {
  return (
    <div className="metric-card">
      <div className="metric-top"><span>{label}</span><Icon size={17} /></div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

export default function Home() {
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Myteck Football Intelligence">
          <span className="brand-mark"><Activity size={22} /></span>
          <span><b>MYTECK</b><small>FOOTBALL INTELLIGENCE</small></span>
        </a>
        <div className="side-label">ESPACE ANALYTIQUE</div>
        <a className="nav-item active" href="#overview"><Gauge size={18} /> Vue générale</a>
        <a className="nav-item" href="#statistics"><BarChart3 size={18} /> Statistiques</a>
        <a className="nav-item" href="#predictions"><BrainCircuit size={18} /> Pronostics IA</a>
        <a className="nav-item" href="#events"><CircleDot size={18} /> Événements</a>
        <div className="sidebar-bottom">
          <div className="system-card">
            <span className="system-dot" />
            <div><b>Laboratoire ML</b><small>Socle en construction</small></div>
          </div>
          <small className="version">MYTECK FOOTBALL · V0.1</small>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Myteck <span>/</span> Intelligence football</div>
          <div className="top-actions"><span className="live-indicator"><i /> Données en préparation</span><button className="avatar" aria-label="Profil public">M</button></div>
        </header>

        <div className="content" id="overview">
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><Sparkles size={14} /> NOTRE INTELLIGENCE FOOTBALLISTIQUE</div>
              <h1>Le football, analysé<br /><em>dans chaque détail.</em></h1>
              <p>Nos propres modèles apprennent des matchs, des équipes et de leurs événements pour produire des statistiques et des prévisions mesurées.</p>
              <div className="hero-tags"><span><Database size={14}/> Données structurées</span><span><BrainCircuit size={14}/> Modèles maison</span><span><ShieldCheck size={14}/> Résultats vérifiés</span></div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="ball"><span>球</span></div>
              <div className="visual-chip chip-one"><Activity size={15}/> Event intelligence</div>
              <div className="visual-chip chip-two"><Target size={15}/> Model learning</div>
            </div>
          </section>

          <section className="section-block" id="statistics">
            <div className="section-heading"><div><div className="eyebrow">CENTRE DE CONTRÔLE</div><h2>Vue d&apos;ensemble</h2></div><span className="muted-label"><CalendarDays size={15}/> Phase de fondation</span></div>
            <div className="metrics-grid">
              <Metric label="Compétitions intégrées" value="—" detail="En attente de collecte" icon={Trophy} />
              <Metric label="Matchs historiques" value="—" detail="Dataset en préparation" icon={Database} />
              <Metric label="Modèles certifiés" value="0" detail="Aucun modèle promu" icon={BrainCircuit} />
              <Metric label="Événements suivis" value="6 familles" detail="Catalogue initial défini" icon={Activity} />
            </div>
          </section>

          <section className="section-block" id="events">
            <div className="section-heading"><div><div className="eyebrow">COUVERTURE DU MOTEUR</div><h2>Événements analysés</h2><p>Une architecture multi-événements, du résultat aux statistiques individuelles.</p></div><a className="text-link" href="https://github.com/cherelk9/myteck-football-intelligence">Voir le laboratoire <ArrowUpRight size={15}/></a></div>
            <div className="event-grid">
              {eventGroups.map((group) => {
                const Icon = group.icon;
                return <article className="event-card" key={group.title}><div className="event-card-title"><span><Icon size={18}/></span><b>{group.title}</b><ChevronRight size={16}/></div><div className="event-pills">{group.items.map(item => <span key={item}>{item}</span>)}</div></article>;
              })}
            </div>
          </section>

          <section className="section-block" id="predictions">
            <div className="section-heading"><div><div className="eyebrow">MOTEUR PRÉDICTIF</div><h2>Pronostics IA</h2><p>Les prévisions seront publiées après collecte, entraînement et validation des modèles.</p></div><span className="status-pill"><span /> En préparation</span></div>
            <div className="empty-panel">
              <div className="empty-icon"><BrainCircuit size={25}/></div>
              <h3>Les modèles sont en construction</h3>
              <p>Aucun pronostic fictif n&apos;est affiché. Les premières analyses apparaîtront lorsque les données réelles et les tests de fiabilité seront disponibles.</p>
              <div className="empty-foot"><span><ShieldCheck size={15}/> Pas de probabilités inventées</span><span><CloudRain size={15}/> Contexte et météo selon couverture</span></div>
            </div>
          </section>

          <footer><span>MYTECK FOOTBALL INTELLIGENCE</span><span>Des données vérifiées. Des modèles évalués. Aucune certitude artificielle.</span></footer>
        </div>
      </section>
    </main>
  );
}
