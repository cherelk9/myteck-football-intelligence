import Link from "next/link";
import { ArrowLeft, CalendarDays, ChartNoAxesCombined, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { getIntelligenceData } from "@/lib/football-intelligence";
import "./match.css";

type Team={name:string;league:string;country:string;played:number;wins:number;draws:number;losses:number;goalsFor:number;goalsAgainst:number;form:string;avgCorners:number|null;avgShots:number|null;avgShotsOnTarget:number|null;avgCards:number|null;avgFouls:number|null;avgOffsides:number|null;avgPossession:number|null;avgPasses:number|null;avgSaves:number|null;avgBlockedShots:number|null;cornersSamples:number;shotsSamples:number;shotsOnTargetSamples:number;cardsSamples:number;foulsSamples:number;offsidesSamples:number;possessionSamples?:number;passesSamples?:number;elo:number};
type Fixture={id:string;date:string;time:string;home:string;away:string;league:string;country:string;odds:{home:number|null;draw:number|null;away:number|null;over25:number|null;btts:number|null;books:number;updatedAt:string|null};prediction:{homeWin:number;draw:number;awayWin:number;over25:number;btts:number;expectedGoalsHome:number;expectedGoalsAway:number;method:string;sampleMatches:number}};
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const poisson=(k:number,l:number)=>{let f=1;for(let i=2;i<=k;i++)f*=i;return Math.exp(-l)*Math.pow(l,k)/f;};
function tailProbability(mean:number,threshold:number){let sum=0;for(let k=threshold;k<100;k++)sum+=poisson(k,mean);return Math.min(1,sum);}
function deriveFixture(home:Team,away:Team):Fixture{
 const hl=Math.max(.2,Math.min(4.2,(home.goalsFor/Math.max(1,home.played)+away.goalsAgainst/Math.max(1,away.played))/2));
 const al=Math.max(.2,Math.min(4.2,(away.goalsFor/Math.max(1,away.played)+home.goalsAgainst/Math.max(1,home.played))/2));
 let h=0,d=0,a=0,o=0,b=0;
 for(let x=0;x<=8;x++)for(let y=0;y<=8;y++){const p=poisson(x,hl)*poisson(y,al);if(x>y)h+=p;else if(x===y)d+=p;else a+=p;if(x+y>=3)o+=p;if(x>0&&y>0)b+=p;}
 const elo=1/(1+Math.pow(10,-((home.elo+55)-away.elo)/400));const decisive=.65*elo+.35*h/(h+a||1);const other=.65*(1-elo)+.35*a/(h+a||1);const win=1-d;
 return {id:"historical-"+home.name+"-"+away.name,date:new Date().toISOString().slice(0,10),time:"",home:home.name,away:away.name,league:home.league,country:home.country,odds:{home:null,draw:null,away:null,over25:null,btts:null,books:0,updatedAt:null},prediction:{homeWin:Number((win*decisive/(decisive+other)*100).toFixed(1)),draw:Number((d*100).toFixed(1)),awayWin:Number((win*other/(decisive+other)*100).toFixed(1)),over25:Number((o*100).toFixed(1)),btts:Number((b*100).toFixed(1)),expectedGoalsHome:Number(hl.toFixed(2)),expectedGoalsAway:Number(al.toFixed(2)),method:"Elo + Poisson · estimation depuis l’historique des équipes",sampleMatches:home.played+away.played}};
}
function averages(t:Team){return [
 ["Buts marqués / match",t.played?Number((t.goalsFor/t.played).toFixed(2)):null,""],
 ["Buts encaissés / match",t.played?Number((t.goalsAgainst/t.played).toFixed(2)):null,""],
 ["Corners / match",t.avgCorners,t.cornersSamples+" matchs observés"],
 ["Tirs / match",t.avgShots,t.shotsSamples+" matchs observés"],
 ["Tirs cadrés / match",t.avgShotsOnTarget,t.shotsOnTargetSamples+" matchs observés"],
 ["Cartons / match",t.avgCards,t.cardsSamples+" matchs observés"],
 ["Fautes / match",t.avgFouls,t.foulsSamples+" matchs observés"],
 ["Hors-jeu / match",t.avgOffsides,t.offsidesSamples+" matchs observés"],
 ["Possession moyenne",t.avgPossession===null?null:t.avgPossession+" %",(t.possessionSamples??0)+" observations renseignées"],
 ["Passes / match",t.avgPasses,null],
 ["Arrêts / match",t.avgSaves,null],
 ["Tirs bloqués / match",t.avgBlockedShots,null]
] as [string,string|number|null,string|null][];}
function TeamPanel({team,side}:{team:Team;side:string}){
 return <section className="match-team-panel"><div className="match-team-head"><span>{side==="home"?"DOMICILE":"EXTÉRIEUR"}</span><h2>{team.name}</h2><small>{team.league} · {team.country}</small></div><div className="match-team-summary"><div><b>{team.played}</b><small>Matchs</small></div><div><b>{team.wins}-{team.draws}-{team.losses}</b><small>V-N-D</small></div><div><b>{team.goalsFor}:{team.goalsAgainst}</b><small>Buts</small></div><div><b>{team.elo}</b><small>Elo</small></div></div><div className="match-form"><span>Forme récente</span><strong>{team.form||"Non disponible"}</strong></div><div className="match-stat-grid">{averages(team).map(([label,value,sample])=><div className="match-stat" key={label}><small>{label}</small><b>{value===null?"—":value}</b>{sample&&<i>{sample}</i>}</div>)}</div></section>;
}
export default async function MatchPage({searchParams}:{searchParams:Promise<{fixture?:string;home?:string;away?:string;market?:string}>}){
 const params=await searchParams;const data=await getIntelligenceData() as {teams:Team[];fixtures:Fixture[];model:{name:string;validation:string}};
 const scheduledFixture=params.fixture?data.fixtures.find(f=>f.id===params.fixture):data.fixtures.find(f=>norm(f.home)===norm(params.home||"")&&norm(f.away)===norm(params.away||""));
 const homeName=scheduledFixture?.home||params.home||"";const awayName=scheduledFixture?.away||params.away||"";
 const home=data.teams.find(t=>norm(t.name)===norm(homeName));const away=data.teams.find(t=>norm(t.name)===norm(awayName));
 const fixture=scheduledFixture||(home&&away&&home.played>0&&away.played>0?deriveFixture(home,away):undefined);
 const activeMarket=params.market||"";
 if(!fixture||!home||!away)return <main className="match-page"><Link className="match-back" href="/"><ArrowLeft size={16}/> Retour aux matchs</Link><section className="match-not-found"><h1>Analyse non disponible</h1><p>Cette rencontre n’a pas de correspondance exploitable dans le calendrier et l’historique actuellement connectés. Aucun pronostic ne sera inventé.</p><Link href="/">Revenir au tableau de bord</Link></section></main>;
 const lambdaHome=fixture.prediction.expectedGoalsHome,lambdaAway=fixture.prediction.expectedGoalsAway;
 const exact=Array.from({length:6},(_,h)=>Array.from({length:6},(_,a)=>({score:h+" – "+a,p:poisson(h,lambdaHome)*poisson(a,lambdaAway)}))).flat().sort((a,b)=>b.p-a.p).slice(0,5);
 const metricRows=[["Corners",home.avgCorners,away.avgCorners,home.cornersSamples,away.cornersSamples],["Tirs",home.avgShots,away.avgShots,home.shotsSamples,away.shotsSamples],["Tirs cadrés",home.avgShotsOnTarget,away.avgShotsOnTarget,home.shotsOnTargetSamples,away.shotsOnTargetSamples],["Cartons agrégés",home.avgCards,away.avgCards,home.cardsSamples,away.cardsSamples],["Fautes",home.avgFouls,away.avgFouls,home.foulsSamples,away.foulsSamples],["Hors-jeu",home.avgOffsides,away.avgOffsides,home.offsidesSamples,away.offsidesSamples]];
 const countMarkets=[
  {label:"Corners totaux",mean:home.avgCorners!==null&&away.avgCorners!==null?home.avgCorners+away.avgCorners:null,threshold:10,samples:Math.min(home.cornersSamples,away.cornersSamples),unit:"10 ou plus"},
  {label:"Corners domicile",mean:home.avgCorners,threshold:5,samples:home.cornersSamples,unit:"5 ou plus"},
  {label:"Corners extérieur",mean:away.avgCorners,threshold:5,samples:away.cornersSamples,unit:"5 ou plus"},
  {label:"Tirs totaux",mean:home.avgShots!==null&&away.avgShots!==null?home.avgShots+away.avgShots:null,threshold:20,samples:Math.min(home.shotsSamples,away.shotsSamples),unit:"20 ou plus"},
  {label:"Tirs cadrés totaux",mean:home.avgShotsOnTarget!==null&&away.avgShotsOnTarget!==null?home.avgShotsOnTarget+away.avgShotsOnTarget:null,threshold:8,samples:Math.min(home.shotsOnTargetSamples,away.shotsOnTargetSamples),unit:"8 ou plus"},
  {label:"Cartons agrégés",mean:home.avgCards!==null&&away.avgCards!==null?home.avgCards+away.avgCards:null,threshold:4,samples:Math.min(home.cardsSamples,away.cardsSamples),unit:"4 ou plus"},
  {label:"Fautes totales",mean:home.avgFouls!==null&&away.avgFouls!==null?home.avgFouls+away.avgFouls:null,threshold:22,samples:Math.min(home.foulsSamples,away.foulsSamples),unit:"22 ou plus"},
  {label:"Hors-jeu totaux",mean:home.avgOffsides!==null&&away.avgOffsides!==null?home.avgOffsides+away.avgOffsides:null,threshold:3,samples:Math.min(home.offsidesSamples,away.offsidesSamples),unit:"3 ou plus"}
 ];
 return <main className="match-page"><header className="match-top"><Link className="match-back" href="/"><ArrowLeft size={16}/> Tous les matchs</Link><span>MYTECK · DOSSIER MATCH</span></header>
 <section className="match-hero"><div className="match-league-label">{fixture.country} · {fixture.league}</div><div className="match-versus"><div><span className="match-team-initial">{home.name.slice(0,1)}</span><h1>{home.name}</h1><small>DOMICILE</small></div><b>VS</b><div><span className="match-team-initial">{away.name.slice(0,1)}</span><h1>{away.name}</h1><small>EXTÉRIEUR</small></div></div><div className="match-date"><CalendarDays size={14}/>{scheduledFixture?new Date(fixture.date+"T12:00:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+" "+fixture.time:"Rencontre hors calendrier — estimation historique"}</div><div className="match-model-label"><ShieldCheck size={14}/> {scheduledFixture?"Analyse du calendrier · ":"Estimation historique · "}{data.model.name}</div></section>
 <section className="match-analysis-block"><div className="match-block-title"><div><span>01 · PRÉDICTIONS DU MODÈLE</span><h2>Scénarios de résultat</h2></div><small>{fixture.prediction.method}</small></div><div className="match-outcomes"><div><small>1 · {home.name}</small><b>{fixture.prediction.homeWin.toFixed(1)}%</b></div><div><small>N · Match nul</small><b>{fixture.prediction.draw.toFixed(1)}%</b></div><div><small>2 · {away.name}</small><b>{fixture.prediction.awayWin.toFixed(1)}%</b></div></div><div className="match-probability-bar"><i style={{width:fixture.prediction.homeWin+"%"}}/><i style={{width:fixture.prediction.draw+"%"}}/><i style={{width:fixture.prediction.awayWin+"%"}}/></div><div className="match-secondary-preds"><div><small>Plus de 2,5 buts</small><b>{fixture.prediction.over25.toFixed(1)}%</b></div><div><small>Les deux équipes marquent</small><b>{fixture.prediction.btts.toFixed(1)}%</b></div><div><small>Buts attendus</small><b>{lambdaHome.toFixed(2)} – {lambdaAway.toFixed(2)}</b></div></div></section>
 <section className="match-analysis-block"><div className="match-block-title"><div><span>02 · DISTRIBUTION DES SCORES</span><h2>Scores exacts les plus probables</h2></div><small>Poisson · indicatif</small></div><div className="match-score-list">{exact.map(x=><div key={x.score}><b>{x.score}</b><span><i style={{width:Math.max(3,x.p*100)+"%"}}/></span><strong>{(x.p*100).toFixed(2)}%</strong></div>)}</div></section>
 <section className="match-analysis-block"><div className="match-block-title"><div><span>03 · PRÉVISIONS STATISTIQUES</span><h2>Projections des événements disponibles</h2></div><small>Poisson · moyennes historiques</small></div><div className="match-market-grid">{countMarkets.map(m=><div className="match-market-card" key={m.label}><small>{m.label}</small><b>{m.mean===null?"—":m.mean.toFixed(1)}</b><span>{m.mean!==null&&m.samples>=5?(tailProbability(m.mean,m.threshold)*100).toFixed(1)+" % · "+m.unit:"Données insuffisantes"}</span><i>{m.samples} observations disponibles</i></div>)}</div><p className="match-market-caveat">Les seuils affichés sont des repères statistiques exploratoires, pas des cotes ni des recommandations de pari. La loi de Poisson appliquée aux moyennes n’est pas calibrée indépendamment. Les statistiques par mi-temps et par joueur ne sont pas disponibles dans la source actuelle.</p></section>
 <section className="match-analysis-block"><div className="match-block-title"><div><span>04 · STATISTIQUES COMPARÉES</span><h2>Indicateurs historiques des équipes</h2></div><small>Par match · valeurs observées</small></div><div className="match-comparison"><div className="match-comparison-head"><b>{home.name}</b><span>Indicateur</span><b>{away.name}</b></div>{metricRows.map(([label,h,a,hs,as])=><div className="match-comparison-row" key={label}><strong>{h===null?"—":h}</strong><span>{label}<small>{hs} / {as} observations</small></span><strong>{a===null?"—":a}</strong></div>)}</div></section>
 <section className="match-teams-grid"><TeamPanel team={home} side="home"/><TeamPanel team={away} side="away"/></section>
 <section className="match-odds-note"><TrendingUp size={16}/><div><b>Cotes de marché</b><p>{fixture.odds.books>0? "Source disponible pour "+fixture.odds.books+" bookmaker(s). Les cotes ne sont affichées que lorsqu’elles sont réellement fournies.":"Aucune cote bookmaker fiable n’est fournie pour ce match."}</p></div></section>
 <p className="match-disclaimer"><ShieldCheck size={14}/> Échantillon : {fixture.prediction.sampleMatches} matchs cumulés pour les deux équipes. {data.model.validation} Les scores exacts et probabilités sont indicatifs, non certifiés et ne constituent pas une garantie. Les champs sans observations restent affichés « — ».</p>
 {activeMarket&&<Link className="match-market-return" href={`/evenements?market=${activeMarket}`}>Retour au marché sélectionné</Link>}
 </main>;
}
