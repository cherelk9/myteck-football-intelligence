"use client";

import Link from "next/link";
import PageLoadingSkeleton from "@/components/PageLoadingSkeleton";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, CalendarDays, Clock3, RefreshCw, Search, Star, Trophy } from "lucide-react";
import "./matches-center.css";

type Fixture = {
  id: number;
  kickoff: string;
  timeKnown?: boolean;
  status: string;
  league: string;
  country: string;
  home: { id: number; name: string; logo: string | null };
  away: { id: number; name: string; logo: string | null };
  goals: { home: number | null; away: number | null };
};
type Feed = {
  ok: boolean;
  message?: string;
  fixtures?: Fixture[];
  liveMatches?: Fixture[];
  liveFeedStatus?: string;
  successfulSources?: number;
  totalSources?: number;
  generatedAt?: string;
  cached?: boolean;
};

const majorLeagues = [
  "Ligue des champions", "Premier League anglaise", "La Liga", "Serie A",
  "Bundesliga", "Ligue 1 française", "Ligue Europa",
];
const majorTeams = [
  "manchester city", "man city", "manchester united", "man utd", "liverpool",
  "arsenal", "chelsea", "tottenham", "real madrid", "barcelona", "fc barcelona",
  "atletico madrid", "atlético de madrid", "bayern", "borussia dortmund",
  "paris saint-germain", "psg", "juventus", "inter", "internazionale", "milan",
  "ac milan", "napoli", "roma", "ajax", "benfica", "sporting", "porto",
];

function importance(fixture: Fixture) {
  const league = majorLeagues.indexOf(fixture.league);
  const teams = [fixture.home.name, fixture.away.name].map((name) => name.toLowerCase());
  const famousTeams = teams.filter((name) => majorTeams.some((team) => name.includes(team) || team.includes(name))).length;
  return (league >= 0 ? 100 - league * 5 : 0) + famousTeams * 18;
}
function isFeatured(fixture: Fixture) {
  return importance(fixture) >= 18;
}
function localDate(value: string, includeTime = true) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Hora à confirmer";
  return date.toLocaleString("fr-FR", {
    timeZone: "Africa/Douala",
    weekday: "short",
    day: "2-digit",
    month: "short",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}
function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}
function MatchRow({ fixture, live = false }: { fixture: Fixture; live?: boolean }) {
  return (
    <Link
      href={"/match?home=" + encodeURIComponent(fixture.home.name) + "&away=" + encodeURIComponent(fixture.away.name)}
      className={live ? "mc-match mc-match-live" : "mc-match"}
    >
      <div className="mc-match-meta">
        <span>{fixture.country ? fixture.country + " · " : ""}{fixture.league}</span>
        {live ? <b className="mc-live-pill"><i/> EN DIRECT</b> : isFeatured(fixture) ? <b className="mc-featured-pill"><Star size={11}/> À suivre</b> : null}
      </div>
      <div className="mc-teams">
        <div className="mc-team">
          {fixture.home.logo ? <img src={fixture.home.logo} alt="" loading="lazy"/> : <span className="mc-team-fallback">{initials(fixture.home.name)}</span>}
          <b>{fixture.home.name}</b>
        </div>
        <strong className={live ? "mc-score" : "mc-vs"}>{live ? (fixture.goals.home ?? "–") + " : " + (fixture.goals.away ?? "–") : "VS"}</strong>
        <div className="mc-team mc-away">
          <b>{fixture.away.name}</b>
          {fixture.away.logo ? <img src={fixture.away.logo} alt="" loading="lazy"/> : <span className="mc-team-fallback">{initials(fixture.away.name)}</span>}
        </div>
      </div>
      <div className="mc-match-bottom">
        <span>{live ? fixture.status : localDate(fixture.kickoff)}</span>
        <span>Ouvrir le match ↗</span>
      </div>
    </Link>
  );
}

export default function MatchesCenter() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [tab, setTab] = useState<"live" | "upcoming">("upcoming");
  const [country, setCountry] = useState("Tous");
  const [league, setLeague] = useState("Tous");
  const [gender, setGender] = useState("Hommes");
  const [level, setLevel] = useState("Tous");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch("/api/football/fixtures", { cache: "no-store" });
      const json = await response.json() as Feed;
      if (!response.ok || !json.ok) throw new Error(json.message || "Calendrier temporairement indisponible.");
      setFeed(json);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de charger les matchs.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 60_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const live = useMemo(() => feed?.liveMatches || [], [feed]);
  const upcoming = useMemo(() => (feed?.fixtures || [])
    .filter((fixture) => Date.parse(fixture.kickoff) >= Date.now() - 5 * 60_000)
    .sort((a, b) => Date.parse(a.kickoff) - Date.parse(b.kickoff)), [feed]);
  const countries = useMemo(() => ["Tous", ...Array.from(new Set([...live, ...upcoming].map((fixture) => fixture.country).filter(Boolean))).sort((a, b) => a.localeCompare(b, "fr"))], [live, upcoming]);
  const competitions = useMemo(() => ["Tous", ...Array.from(new Set([...live, ...upcoming].filter((fixture) => country === "Tous" || fixture.country === country).map((fixture) => fixture.league))).sort((a, b) => a.localeCompare(b, "fr"))], [live, upcoming, country]);
  const current = tab === "live" ? live : upcoming;
  const levelOf = (name: string) => /U\s?21|under.?21|development|premier league 2/i.test(name) ? "U21" : /U\s?20|under.?20/i.test(name) ? "U20" : /U\s?19|under.?19/i.test(name) ? "U19" : "Professionnels";
  const filtered = current.filter((fixture) => {
    const matchesCountry = country === "Tous" || fixture.country === country;
    const matchesLeague = league === "Tous" || fixture.league === league;
    const needle = search.trim().toLowerCase();
    const matchesSearch = !needle || [fixture.home.name, fixture.away.name, fixture.league, fixture.country].join(" ").toLowerCase().includes(needle);
    const matchesLevel = level === "Tous" || levelOf(fixture.league) === level;
    return matchesCountry && matchesLeague && matchesLevel && gender === "Hommes" && matchesSearch;
  });
  const featured = upcoming.filter(isFeatured).sort((a, b) => importance(b) - importance(a) || Date.parse(a.kickoff) - Date.parse(b.kickoff)).slice(0, 6);

  return (
    <main className={`mc-page${!feed&&busy?" is-loading":""}`}>
      <section className="mc-heading">
        <div>
          <div className="eyebrow"><Activity size={14}/> CENTRE DES RENCONTRES</div>
          <h1>Tous les matchs</h1>
          <p>Le direct, les prochaines rencontres et les grandes affiches des championnats suivis par Myteck Football.</p>
        </div>
        <button className="mc-refresh" onClick={() => void load()} disabled={busy}><RefreshCw size={15} className={busy ? "mc-spin" : ""}/> Actualiser</button>
      </section>

      {!feed&&busy&&<PageLoadingSkeleton variant="matches"/>}

      <section className="mc-summary">
        <button className={tab === "live" ? "mc-tab active" : "mc-tab"} onClick={() => setTab("live")}>
          <span className="mc-live-dot"/> Live <b>{live.length}</b>
        </button>
        <button className={tab === "upcoming" ? "mc-tab active" : "mc-tab"} onClick={() => setTab("upcoming")}>
          <CalendarDays size={16}/> À venir <b>{upcoming.length}</b>
        </button>
        <span className="mc-sync">{feed?.successfulSources ?? "—"}/{feed?.totalSources ?? "—"} compétitions synchronisées</span>
      </section>

      {tab === "upcoming" && featured.length > 0 && (
        <section className="mc-featured">
          <div className="mc-section-title"><div><span>LES AFFICHES À NE PAS MANQUER</span><h2>Les grands rendez-vous</h2></div><Trophy size={19}/></div>
          <div className="mc-featured-grid">{featured.map((fixture) => <MatchRow key={fixture.id} fixture={fixture}/>)}</div>
        </section>
      )}

      <section className="mc-all">
        <div className="mc-section-title"><div><span>{tab === "live" ? "SUIVI EN TEMPS RÉEL" : "CALENDRIER COMPLET"}</span><h2>{tab === "live" ? "Matchs en cours" : "Toutes les prochaines rencontres"}</h2></div><b>{filtered.length} match(s)</b></div>
        <label className="mc-search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un club ou un championnat…"/>{search && <button onClick={() => setSearch("")} aria-label="Effacer la recherche">×</button>}</label>
        <div className="mc-country-filter" aria-label="Choisir un pays">
          {countries.map((item) => <button key={item} className={country === item ? "selected" : ""} onClick={() => { setCountry(item); setLeague("Tous"); }}>{item === "Tous" ? "Tous les pays" : item}</button>)}
        </div>
        <div className="mc-league-filter" aria-label="Choisir un championnat">
          {competitions.map((item) => <button key={item} className={league === item ? "selected" : ""} onClick={() => setLeague(item)}>{item === "Tous" ? "Tous les championnats" : item}</button>)}
        </div>
        <div className="mc-category-filter" aria-label="Catégorie de compétition">
          <button className={gender === "Hommes" ? "selected" : ""} onClick={() => setGender("Hommes")}>Hommes</button>
          <button disabled title="Aucune source féminine n’est connectée actuellement">Femmes · source à connecter</button>
          {["Tous", "Professionnels", "U21", "U20", "U19"].map((item) => <button key={item} className={level === item ? "selected" : ""} onClick={() => setLevel(item)}>{item === "Tous" ? "Toutes catégories" : item}</button>)}
        </div>
        {error && <p className="mc-error">{error}</p>}
        {tab === "live" && feed?.liveFeedStatus !== "available" && live.length === 0 && (
          <div className="mc-empty"><Activity size={21}/><b>Flux live momentanément indisponible</b><p>Myteck ne va pas inventer de scores. Réessaie dans un instant ou consulte les matchs à venir.</p></div>
        )}
        {tab === "live" && feed?.liveFeedStatus === "available" && filtered.length === 0 && (
          <div className="mc-empty"><Clock3 size={21}/><b>Aucun match en direct dans ce filtre</b><p>Les rencontres apparaîtront ici dès que la source les signalera en cours de jeu.</p></div>
        )}
        {tab === "upcoming" && filtered.length === 0 && !error && (
          <div className="mc-empty"><CalendarDays size={21}/><b>Aucun match trouvé</b><p>Modifie le filtre ou la recherche pour consulter d’autres rencontres.</p></div>
        )}
        <div className="mc-list">{filtered.map((fixture) => <MatchRow key={fixture.id} fixture={fixture} live={tab === "live"}/>)}</div>
        <p className="mc-note">Les heures sont affichées selon le fuseau de Yaoundé. Les scores et statuts live dépendent de la disponibilité de la source en direct.</p>
      </section>
    </main>
  );
}
