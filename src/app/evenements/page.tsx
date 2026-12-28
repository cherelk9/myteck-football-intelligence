import Link from "next/link";
import PersistentNav from "@/components/PersistentNav";
import { ArrowUpRight, CheckCircle2, CircleAlert } from "lucide-react";
import { getIntelligenceData } from "@/lib/football-intelligence";
import "./events.css";

const markets:Record<string,{label:string;group:string;description:string;available:boolean}> = {
 "1n2":{label:"Résultat 1N2",group:"Résultats & buts",description:"Probabilités de victoire à domicile, match nul et victoire à l’extérieur.",available:true},
 "score-exact":{label:"Score exact",group:"Résultats & buts",description:"Distribution indicative des scores calculée par Poisson.",available:true},
 "buts-equipe":{label:"Buts par équipe",group:"Résultats & buts",description:"Buts attendus par équipe et total de buts.",available:true},
 "mi-temps":{label:"Mi-temps / fin de match",group:"Résultats & buts",description:"Les sources actuelles ne fournissent pas encore un historique fiable des scores à la mi-temps.",available:false},
 "corners-total":{label:"Total corners",group:"Corners",description:"Moyennes de corners observées par équipe sur les matchs historiques.",available:true},
 "corners-equipe":{label:"Corners par équipe",group:"Corners",description:"Moyennes distinctes des corners de chaque équipe.",available:true},
 "corners-1ere":{label:"Corners 1re mi-temps",group:"Corners",description:"La source ne sépare pas les corners par période.",available:false},
 "corners-2e":{label:"Corners 2e mi-temps",group:"Corners",description:"La source ne sépare pas les corners par période.",available:false},
 "tirs":{label:"Tirs totaux",group:"Tirs & occasions",description:"Moyennes de tirs observées dans les résultats historiques.",available:true},
 "tirs-cadres":{label:"Tirs cadrés",group:"Tirs & occasions",description:"Moyennes de tirs cadrés observées.",available:true},
 "occasions":{label:"Occasions franches",group:"Tirs & occasions",description:"Aucune série historique exploitable sur les occasions franches.",available:false},
 "xg":{label:"Expected Goals",group:"Tirs & occasions",description:"Le modèle estime les buts attendus à partir des buts marqués/encaissés. Ce n’est pas un xG fournisseur basé sur les tirs.",available:true},
 "jaunes":{label:"Cartons jaunes",group:"Discipline",description:"La source agrège les cartons jaunes et rouges ; elle ne permet pas de les séparer fiablement.",available:false},
 "rouges":{label:"Cartons rouges",group:"Discipline",description:"La source agrège les cartons jaunes et rouges ; elle ne permet pas de les séparer fiablement.",available:false},
 "fautes":{label:"Fautes",group:"Discipline",description:"Moyennes de fautes observées lorsque la source les renseigne.",available:true},
 "hors-jeu":{label:"Hors-jeu",group:"Discipline",description:"Moyennes de hors-jeu observées lorsque la source les renseigne.",available:true},
 "possession":{label:"Possession",group:"Jeu collectif",description:"Moyennes de possession observées ; aucune probabilité d’événement n’est fabriquée.",available:true},
 "passes":{label:"Passes réussies",group:"Jeu collectif",description:"La source contient des volumes de passes mais pas de taux de réussite fiable.",available:false},
 "duels":{label:"Duels",group:"Jeu collectif",description:"Pas de données de duels dans la base actuelle.",available:false},
 "attaques":{label:"Attaques dangereuses",group:"Jeu collectif",description:"Pas de données d’attaques dangereuses dans la base actuelle.",available:false},
 "buteur":{label:"Buteur potentiel",group:"Joueurs",description:"Pas de données individuelles de joueurs ni de compositions confirmées.",available:false},
 "tirs-joueur":{label:"Tirs par joueur",group:"Joueurs",description:"Pas de données individuelles de tirs par joueur.",available:false},
 "passe-decisive":{label:"Passe décisive",group:"Joueurs",description:"Pas de données individuelles de passes décisives.",available:false},
 "carton-joueur":{label:"Carton joueur",group:"Joueurs",description:"Pas de données disciplinaires individuelles de joueurs.",available:false}
};
type Fixture={id:string;date:string;time:string;home:string;away:string;league:string;country:string;prediction:{homeWin:number;draw:number;awayWin:number;over25:number;expectedGoalsHome:number;expectedGoalsAway:number;method:string;sampleMatches:number}};
export default async function EventsPage({searchParams}:{searchParams:Promise<{market?:string}>}) {
 const params=await searchParams;const key=params.market||"1n2";const market=markets[key]||markets["1n2"];
 const data=await getIntelligenceData() as {fixtures:Fixture[];model:{name:string;validation:string}};
 const fixtures=data.fixtures.slice(0,60);
 return <main className="events-page">
  <header className="events-top"><Link href="/" className="events-back"><ArrowLeft size={16}/> Tableau de bord</Link><span>MYTECK FOOTBALL INTELLIGENCE</span></header>
  <section className="events-hero"><div className="events-eyebrow">MARCHÉS & ÉVÉNEMENTS · {market.group.toUpperCase()}</div><h1>{market.label}</h1><p>{market.description}</p><div className={market.available?"events-status ready":"events-status pending"}>{market.available?<CheckCircle2 size={15}/>:<CircleAlert size={15}/>} {market.available?"Données historiques présentes — disponibilité vérifiée match par match":"Marché non calculable avec les sources actuellement connectées"}</div></section>
  <section className="events-match-section"><div className="events-section-head"><div><h2>Rencontres à analyser</h2><p>{fixtures.length} matchs du calendrier prévisionnel · sélectionne une rencontre pour ouvrir son dossier complet.</p></div></div>
   <div className="events-match-list">{fixtures.map(f=><Link className="events-match" href={`/match?fixture=${encodeURIComponent(f.id)}&market=${key}`} key={f.id}><div><small>{f.country} · {f.league} · {new Date(f.date+"T12:00:00").toLocaleDateString("fr-FR")}</small><b>{f.home} <i>—</i> {f.away}</b><span>{market.available?f.prediction.method:"Aucune estimation fiable pour ce marché"}</span></div><strong>{market.available?(key==="1n2"?`1 ${f.prediction.homeWin}% · N ${f.prediction.draw}% · 2 ${f.prediction.awayWin}%`:key==="xg"?`xG ${f.prediction.expectedGoalsHome} – ${f.prediction.expectedGoalsAway}`:"Ouvrir les données"):"Voir les données disponibles"}</strong><ArrowUpRight size={16}/></Link>)}</div>
   {!fixtures.length&&<p className="events-empty">Aucun match n’est disponible dans le calendrier analytique pour le moment.</p>}
  </section>
  <p className="events-footnote">Moteur actuel : {data.model.name}. {data.model.validation} Les événements non couverts sont signalés comme indisponibles plutôt que de recevoir des chiffres inventés.</p>
 </main>;
}
