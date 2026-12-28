import { NextResponse } from "next/server";
import { getIntelligenceData } from "@/lib/football-intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Market =
  | "home_win" | "draw" | "away_win" | "exact_score" | "over_goals"
  | "total_corners" | "home_corners" | "away_corners" | "first_half_corners"
  | "total_shots" | "home_shots" | "away_shots" | "shots_on_target"
  | "total_cards" | "total_fouls" | "total_offsides"
  | "possession" | "passes" | "player_scorer" | "player_shots"
  | "clear_chances" | "dangerous_attacks" | "duels";
type ScenarioEvent = { id: string; market: Market; value?: number; operator?: "gte" | "lte" | "eq"; score?: string };
type ScenarioMatch = { id: string; home: string; away: string; events: ScenarioEvent[] };
type Team = { name: string; league: string; country: string; played: number; wins: number; draws: number; losses: number; goalsFor: number; goalsAgainst: number; avgCorners: number|null; avgShots: number|null; avgShotsOnTarget: number|null; avgCards: number|null; avgFouls: number|null; avgOffsides: number|null; cornersSamples:number; shotsSamples:number; shotsOnTargetSamples:number; cardsSamples:number; foulsSamples:number; offsidesSamples:number; elo: number };
type Fixture = { home: string; away: string; league: string; prediction: { homeWin:number; draw:number; awayWin:number; expectedGoalsHome:number; expectedGoalsAway:number; sampleMatches:number } };
type Intelligence = { teams: Team[]; fixtures: Fixture[]; model: { name:string; status:string; validation:string }; coverage: { competitions:number; completedMatches:number } };

const normalize = (value:string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\b(fc|cf|afc|sc)\b/g,"").replace(/[^a-z0-9]/g,"");
function findTeam(teams:Team[], query:string) {
  const q=normalize(query);
  if(!q) return undefined;
  const ranked=teams.filter(t=>t.played>0).map(t=>({team:t,key:normalize(t.name),score:0})).map(x=>({...x,score:x.key===q?3:x.key.includes(q)||q.includes(x.key)?2:0}));
  return ranked.filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.team.played-a.team.played)[0]?.team;
}
const factorial=(n:number)=>{let f=1;for(let i=2;i<=n;i++)f*=i;return f;};
const poisson=(k:number,lambda:number)=>Math.exp(-lambda)*Math.pow(lambda,k)/factorial(k);
function countProbability(lambda:number,value:number,operator:"gte"|"lte"|"eq") {
  const target=Math.max(0,Math.round(value));
  if(operator==="eq") return poisson(target,lambda);
  let total=0;
  if(operator==="lte"){for(let i=0;i<=Math.min(target,100);i++)total+=poisson(i,lambda);return Math.min(1,total);}
  for(let i=target;i<=100;i++)total+=poisson(i,lambda);
  return Math.min(1,total);
}
function scoreProbability(homeGoals:number,awayGoals:number,homeLambda:number,awayLambda:number) {
  return poisson(homeGoals,homeLambda)*poisson(awayGoals,awayLambda);
}
function outcomeProbabilities(homeLambda:number,awayLambda:number,homeElo:number,awayElo:number) {
  let home=0,draw=0,away=0;
  for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){const p=poisson(i,homeLambda)*poisson(j,awayLambda);if(i>j)home+=p;else if(i===j)draw+=p;else away+=p;}
  const total=home+draw+away||1;
  const elo=1/(1+Math.pow(10,-((homeElo+55)-awayElo)/400));
  const h=.65*elo+.35*home/total, a=.65*(1-elo)+.35*away/total, decisive=h+a||1;
  const d=draw/total;
  return {home:(1-d)*h/decisive,draw:d,away:(1-d)*a/decisive};
}
function marketLabel(market:Market) {
  const labels:Record<Market,string>={home_win:"Victoire domicile",draw:"Match nul",away_win:"Victoire extérieur",exact_score:"Score exact",over_goals:"Total de buts",total_corners:"Corners totaux",home_corners:"Corners domicile",away_corners:"Corners extérieur",first_half_corners:"Corners 1re mi-temps",total_shots:"Tirs totaux",home_shots:"Tirs domicile",away_shots:"Tirs extérieur",shots_on_target:"Tirs cadrés",total_cards:"Cartons totaux",total_fouls:"Fautes totales",total_offsides:"Hors-jeu totaux",possession:"Possession",passes:"Passes réussies",player_scorer:"Buteur potentiel",player_shots:"Tirs par joueur",clear_chances:"Occasions franches",dangerous_attacks:"Attaques dangereuses",duels:"Duels"};
  return labels[market];
}
function evaluate(event:ScenarioEvent,home:Team,away:Team,homeLambda:number,awayLambda:number,fixture:Fixture|undefined) {
  const base={id:event.id,market:event.market,label:marketLabel(event.market)};
  const sample=Math.min(home.played,away.played);
  const reasonBase=`Échantillon historique : ${home.name} (${home.played} matchs) et ${away.name} (${away.played} matchs), dans les compétitions présentes dans la base.`;
  let probability:number|null=null,mean:number|null=null;
  const method="Elo + Poisson";
  if(event.market==="home_win"||event.market==="draw"||event.market==="away_win"){
    const p: {home:number;draw:number;away:number}=fixture?{home:fixture.prediction.homeWin/100,draw:fixture.prediction.draw/100,away:fixture.prediction.awayWin/100}:outcomeProbabilities(homeLambda,awayLambda,home.elo,away.elo);
    const key=event.market==="home_win"?"home":event.market==="away_win"?"away":"draw";
    const outcomeProbability=p[key];
    return result(base,outcomeProbability,sample,reasonBase+` Le signal combine la force Elo et la distribution de buts estimée. ${fixture?"Une prévision du calendrier existant a été réutilisée.":"Le scénario a été recalculé à partir des moyennes de buts historiques."}`,method);
  }
  if(event.market==="exact_score"){
    const match=(event.score||"").match(/^(\d{1,2})\s*[-:]\s*(\d{1,2})$/);
    if(!match)return {...base,probability:null,status:"insufficient",statusLabel:"Saisie incomplète",reason:"Saisis un score au format 3-3.",sampleMatches:sample,mean:null,method};
    probability=scoreProbability(Number(match[1]),Number(match[2]),homeLambda,awayLambda);
    return result(base,probability,sample,reasonBase+` Les deux nombres de buts sont évalués par deux lois de Poisson indépendantes, avec ${homeLambda.toFixed(2)} but attendu pour ${home.name} et ${awayLambda.toFixed(2)} pour ${away.name}. Un score exact reste naturellement un événement rare.`,method);
  }
  if(event.market==="over_goals"){
    const target=event.value??2.5;const total=homeLambda+awayLambda;
    probability=countProbability(total,Math.ceil(target),event.operator||"gte");mean=total;
    return result(base,probability,sample,reasonBase+` Moyenne de buts attendue : ${total.toFixed(2)} au total. Calcul Poisson indicatif pour le seuil ${event.operator==="lte"?"≤":event.operator==="eq"?"=":"≥"} ${target}.`,method,mean);
  }
  const metricMap:Partial<Record<Market,{home:keyof Team;away:keyof Team;samples:keyof Team;poisson:boolean}>>={
    total_corners:{home:"avgCorners",away:"avgCorners",samples:"cornersSamples",poisson:true},home_corners:{home:"avgCorners",away:"avgCorners",samples:"cornersSamples",poisson:true},away_corners:{home:"avgCorners",away:"avgCorners",samples:"cornersSamples",poisson:true},
    total_shots:{home:"avgShots",away:"avgShots",samples:"shotsSamples",poisson:true},home_shots:{home:"avgShots",away:"avgShots",samples:"shotsSamples",poisson:true},away_shots:{home:"avgShots",away:"avgShots",samples:"shotsSamples",poisson:true},
    shots_on_target:{home:"avgShotsOnTarget",away:"avgShotsOnTarget",samples:"shotsOnTargetSamples",poisson:true},total_cards:{home:"avgCards",away:"avgCards",samples:"cardsSamples",poisson:true},total_fouls:{home:"avgFouls",away:"avgFouls",samples:"foulsSamples",poisson:true},total_offsides:{home:"avgOffsides",away:"avgOffsides",samples:"offsidesSamples",poisson:true}
  };
  if(event.market==="first_half_corners"||event.market==="possession"||event.market==="passes"||event.market==="player_scorer"||event.market==="player_shots"||event.market==="clear_chances"||event.market==="dangerous_attacks"||event.market==="duels"){
    const why=event.market==="first_half_corners"?"La source ne sépare pas les corners par mi-temps.":event.market==="player_scorer"||event.market==="player_shots"?"Aucune statistique individuelle de joueur n'est disponible dans la base actuelle.":"La base actuelle ne fournit pas une distribution historique fiable pour cet événement.";
    return {...base,probability:null,status:"insufficient",statusLabel:"Données insuffisantes",reason:why+" Le laboratoire refuse d'inventer une probabilité.",sampleMatches:sample,mean:null,method:"Non calculé"};
  }
  const metric=metricMap[event.market];
  if(!metric)return {...base,probability:null,status:"insufficient",statusLabel:"Données insuffisantes",reason:"Cet événement n'est pas encore pris en charge par les données vérifiées.",sampleMatches:sample,mean:null,method:"Non calculé"};
  const hv=home[metric.home] as number|null, av=away[metric.away] as number|null;
  const observedSamples=Math.min(Number(home[metric.samples]),Number(away[metric.samples]));
  if(hv===null||av===null)return {...base,probability:null,status:"insufficient",statusLabel:"Données insuffisantes",reason:"La source ne fournit pas les moyennes nécessaires pour les deux équipes.",sampleMatches:sample,mean:null,method:"Non calculé"};
  if(observedSamples<5)return {...base,probability:null,status:"insufficient",statusLabel:"Échantillon trop faible",reason:reasonBase+" Seulement "+observedSamples+" observations statistiques comparables sont disponibles par équipe. Il en faut au moins cinq pour une estimation exploratoire.",sampleMatches:observedSamples,mean:null,method:"Non calculé"};
  if(event.market==="home_corners"||event.market==="home_shots")mean=hv;
  else if(event.market==="away_corners"||event.market==="away_shots")mean=av;
  else mean=hv+av;
  probability=countProbability(mean, event.value??0, event.operator||"gte");
  return result(base,probability,observedSamples,reasonBase+` Moyenne observée estimée : ${mean.toFixed(2)} par match. La distribution de comptage Poisson est une approximation exploratoire, non calibrée sur un historique indépendant.`, "Poisson sur moyennes observées",mean);
}
function result(base:{id:string;market:Market;label:string},probability:number,sampleMatches:number,reason:string,method:string,mean:number|null=null) {
  const pct=Number((probability*100).toFixed(1));
  const lowSample=sampleMatches<8;
  const status=lowSample?"uncertain":pct>=70?"validated":pct>=40?"uncertain":"weak";
  const statusLabel=lowSample?"Échantillon limité":status==="validated"?"Signal favorable":status==="uncertain"?"À surveiller":"Signal faible";
  return {...base,probability:pct,status,statusLabel,reason:reason+(lowSample?" La quantité d'historique reste limitée, le verdict est donc prudent.":""),sampleMatches,mean:mean===null?null:Number(mean.toFixed(2)),method};
}

export async function POST(request:Request) {
  try {
    const body=await request.json() as {matches?:ScenarioMatch[]};
    if(!Array.isArray(body.matches)||body.matches.length===0||body.matches.length>6) return NextResponse.json({error:"Ajoute entre 1 et 6 matchs."},{status:400});
    const data=await getIntelligenceData() as Intelligence;
    const results=body.matches.map(match=>{
      const home=findTeam(data.teams,match.home),away=findTeam(data.teams,match.away);
      if(!home||!away)return {id:match.id,home:match.home,away:match.away,matchStatus:"not_found",message:"Une équipe n'a pas été retrouvée dans les données historiques. Vérifie son nom ou sa compétition.",events:[]};
      const fixture=data.fixtures.find(f=>normalize(f.home)===normalize(home.name)&&normalize(f.away)===normalize(away.name));
      const homeLambda=Math.max(.15,Math.min(4.5,(home.goalsFor/home.played+away.goalsAgainst/away.played)/2));
      const awayLambda=Math.max(.15,Math.min(4.5,(away.goalsFor/away.played+home.goalsAgainst/home.played)/2));
      return {id:match.id,home:home.name,away:away.name,league:home.league===away.league?home.league:`${home.league} / ${away.league}`,matchStatus:"analyzed",homeExpectedGoals:Number(homeLambda.toFixed(2)),awayExpectedGoals:Number(awayLambda.toFixed(2)),events:(match.events||[]).map(event=>evaluate(event,home,away,homeLambda,awayLambda,fixture))};
    });
    return NextResponse.json({generatedAt:new Date().toISOString(),model:data.model.name,validation:data.model.validation,coverage:data.coverage,matches:results,disclaimer:"Résultats exploratoires, non certifiés et non garantis. Un signal favorable n'est pas une certitude."});
  } catch(e) {
    return NextResponse.json({error:e instanceof Error?e.message:"LABORATORY_UNAVAILABLE",message:"Impossible de charger les données du laboratoire pour le moment."},{status:503});
  }
}
