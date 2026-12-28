"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowLeft, BadgeCheck, BrainCircuit, CircleAlert, CircleCheck, CircleX, Plus, RefreshCw, ShieldCheck, Trash2, WandSparkles } from "lucide-react";

type Market="home_win"|"draw"|"away_win"|"exact_score"|"over_goals"|"total_corners"|"home_corners"|"away_corners"|"first_half_corners"|"total_shots"|"home_shots"|"away_shots"|"shots_on_target"|"total_cards"|"total_fouls"|"total_offsides"|"possession"|"passes"|"player_scorer"|"player_shots"|"clear_chances"|"dangerous_attacks"|"duels";
type EventDraft={id:string;market:Market;value:number;operator:"gte"|"lte"|"eq";score:string};
type MatchDraft={id:string;home:string;away:string;events:EventDraft[]};
type EventResult={id:string;market:Market;label:string;probability:number|null;status:"validated"|"uncertain"|"weak"|"insufficient";statusLabel:string;reason:string;sampleMatches:number;mean:number|null;method:string};
type MatchResult={id:string;home:string;away:string;league?:string;matchStatus:string;message?:string;homeExpectedGoals?:number;awayExpectedGoals?:number;events:EventResult[]};
type Analysis={generatedAt:string;model:string;validation:string;coverage:{competitions:number;completedMatches:number};matches:MatchResult[];disclaimer:string};

const marketOptions:{value:Market;label:string;kind:"outcome"|"score"|"count"|"unsupported";initial:number}[]=[
{value:"home_win",label:"Victoire de l'équipe à domicile",kind:"outcome",initial:0},{value:"draw",label:"Match nul",kind:"outcome",initial:0},{value:"away_win",label:"Victoire de l'équipe extérieure",kind:"outcome",initial:0},
{value:"exact_score",label:"Score exact",kind:"score",initial:0},{value:"over_goals",label:"Total de buts",kind:"count",initial:2.5},
{value:"total_corners",label:"Corners totaux (match)",kind:"count",initial:9.5},{value:"home_corners",label:"Corners équipe domicile",kind:"count",initial:4.5},{value:"away_corners",label:"Corners équipe extérieure",kind:"count",initial:4.5},{value:"first_half_corners",label:"Corners 1re mi-temps",kind:"count",initial:5.5},
{value:"total_shots",label:"Tirs totaux",kind:"count",initial:22.5},{value:"home_shots",label:"Tirs domicile",kind:"count",initial:11.5},{value:"away_shots",label:"Tirs extérieur",kind:"count",initial:10.5},{value:"shots_on_target",label:"Tirs cadrés",kind:"count",initial:7.5},
{value:"total_cards",label:"Cartons totaux",kind:"count",initial:3.5},{value:"total_fouls",label:"Fautes totales",kind:"count",initial:20.5},{value:"total_offsides",label:"Hors-jeu totaux",kind:"count",initial:2.5},
{value:"possession",label:"Possession",kind:"unsupported",initial:50},{value:"passes",label:"Passes réussies",kind:"unsupported",initial:400},{value:"player_scorer",label:"Buteur potentiel",kind:"unsupported",initial:0},{value:"player_shots",label:"Tirs par joueur",kind:"unsupported",initial:0},{value:"clear_chances",label:"Occasions franches",kind:"unsupported",initial:0},{value:"dangerous_attacks",label:"Attaques dangereuses",kind:"unsupported",initial:0},{value:"duels",label:"Duels",kind:"unsupported",initial:0}
];
const market=(value:Market)=>marketOptions.find(x=>x.value===value)!;
const id=()=>Math.random().toString(36).slice(2,10);
const makeEvent=(value:Market="draw"):EventDraft=>({id:id(),market:value,value:market(value).initial,operator:"gte",score:"3-3"});
const makeMatch=(home="",away="",events:EventDraft[]=[makeEvent()]):MatchDraft=>({id:id(),home,away,events});
const initialMatches:MatchDraft[]=[
 makeMatch("Manchester City","Arsenal",[makeEvent("draw"),makeEvent("exact_score")]),
 makeMatch("Barcelona","Real Madrid",[makeEvent("first_half_corners")])
];
const statusIcon=(status:EventResult["status"])=>status==="validated"?CircleCheck:status==="weak"?CircleX:CircleAlert;
const statusClass=(status:EventResult["status"])=>status==="validated"?"good":status==="weak"?"bad":"warn";

export default function ScenarioLab(){
 const [matches,setMatches]=useState<MatchDraft[]>(initialMatches);
 const [analysis,setAnalysis]=useState<Analysis|null>(null);
 const [teamNames,setTeamNames]=useState<string[]>([]);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const [lastRun,setLastRun]=useState("");
 useEffect(()=>{let live=true;fetch("/api/football/intelligence",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(data=>{if(live&&data?.teams)setTeamNames(data.teams.map((t:{name:string})=>t.name));}).catch(()=>{});return()=>{live=false;};},[]);
 const supportedCount=useMemo(()=>matches.reduce((n,m)=>n+m.events.filter(e=>market(e.market).kind!=="unsupported"&&e.market!=="first_half_corners").length,0),[matches]);
 function updateMatch(matchId:string,patch:Partial<MatchDraft>){setMatches(old=>old.map(m=>m.id===matchId?{...m,...patch}:m));}
 function updateEvent(matchId:string,eventId:string,patch:Partial<EventDraft>){setMatches(old=>old.map(m=>m.id!==matchId?m:{...m,events:m.events.map(e=>e.id===eventId?{...e,...patch}:e)}));}
 function addEvent(matchId:string){setMatches(old=>old.map(m=>m.id===matchId?{...m,events:[...m.events,makeEvent("total_corners")]}:m));}
 function removeEvent(matchId:string,eventId:string){setMatches(old=>old.map(m=>m.id===matchId?{...m,events:m.events.filter(e=>e.id!==eventId)}:m));}
 async function runAnalysis(){setLoading(true);setError("");setAnalysis(null);try{const payload={matches:matches.map(m=>({...m,events:m.events.map(e=>({...e}))}))};const response=await fetch("/api/football/laboratory",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const json=await response.json();if(!response.ok)throw new Error(json.message||json.error||"Analyse impossible");setAnalysis(json);setLastRun(new Date(json.generatedAt).toLocaleString("fr-FR",{dateStyle:"medium",timeStyle:"short"}));}catch(e){setError(e instanceof Error?e.message:"Impossible de joindre le moteur.");}finally{setLoading(false);}}
 return <main className="scenario-shell">
  <header className="scenario-topbar"><a href="/" className="scenario-back"><ArrowLeft size={16}/> Retour au tableau de bord</a><div className="scenario-brand"><span><Activity size={18}/></span><b>MYTECK <i>FOOTBALL</i></b></div><span className="scenario-beta">LABORATOIRE · BÊTA</span></header>
  <div className="scenario-content">
   <section className="scenario-hero"><div><div className="scenario-eyebrow"><BrainCircuit size={14}/> SIMULATEUR D'ÉVÉNEMENTS</div><h1>Laboratoire <span>de scénarios.</span></h1><p>Construis un ou plusieurs scénarios de match. Le moteur confronte chaque événement aux données historiques et explique son niveau de probabilité.</p><div className="scenario-tags"><span><ShieldCheck size={13}/> Données historiques</span><span><WandSparkles size={13}/> Analyse événementielle</span><span><BadgeCheck size={13}/> Verdict expliqué</span></div></div><div className="scenario-hero-mark"><BrainCircuit size={54}/><small>MODEL<br/>SANDBOX</small></div></section>
   <section className="scenario-notice"><CircleAlert size={17}/><p><b>Un verdict n'est pas une garantie.</b> Les probabilités actuelles sont exploratoires : le modèle Elo + Poisson n'a pas encore passé une validation walk-forward indépendante. Les événements sans données suffisantes seront explicitement refusés.</p></section>
   <div className="scenario-section-heading"><div><span className="scenario-eyebrow">CONSTRUCTION DU TEST</span><h2>Scénarios à évaluer</h2><p>Modifie les exemples, ajoute des matchs et sélectionne les événements à tester.</p></div><button className="scenario-add-match" onClick={()=>setMatches(old=>[...old,makeMatch("","",[makeEvent("draw")])])}><Plus size={15}/> Ajouter un match</button></div>
   <datalist id="myteck-team-options">{teamNames.map((name,i)=><option key={name+"-"+i} value={name}/>)}</datalist>
   <div className="scenario-match-list">{matches.map((match,index)=><article className="scenario-match-card" key={match.id}>
    <div className="scenario-match-head"><span className="scenario-match-number">{String(index+1).padStart(2,"0")}</span><div><b>Match à simuler</b><small>Les équipes sont rapprochées des données historiques disponibles.</small></div>{matches.length>1&&<button className="scenario-icon-button" aria-label="Supprimer le match" onClick={()=>setMatches(old=>old.filter(m=>m.id!==match.id))}><Trash2 size={15}/></button>}</div>
    <div className="scenario-team-inputs"><label><span>Équipe domicile</span><input list="myteck-team-options" value={match.home} onChange={e=>updateMatch(match.id,{home:e.target.value})} placeholder="Ex. Manchester City"/></label><span className="scenario-vs">VS</span><label><span>Équipe extérieure</span><input list="myteck-team-options" value={match.away} onChange={e=>updateMatch(match.id,{away:e.target.value})} placeholder="Ex. Arsenal"/></label></div>
    <div className="scenario-events-head"><b>Événements proposés</b><span>{match.events.length} test(s)</span></div>
    <div className="scenario-event-list">{match.events.map((event,eventIndex)=>{const option=market(event.market);return <div className="scenario-event-row" key={event.id}><span className="scenario-event-index">{eventIndex+1}</span><label className="scenario-market-select"><span>Événement</span><select value={event.market} onChange={e=>{const next=e.target.value as Market;updateEvent(match.id,event.id,{market:next,value:market(next).initial});}}>{marketOptions.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>{option.kind==="score"?<label className="scenario-value-input"><span>Score visé</span><input value={event.score} onChange={e=>updateEvent(match.id,event.id,{score:e.target.value})} placeholder="3-3"/></label>:option.kind==="count"? <><label className="scenario-operator"><span>Condition</span><select value={event.operator} onChange={e=>updateEvent(match.id,event.id,{operator:e.target.value as EventDraft["operator"]})}><option value="gte">Au moins ≥</option><option value="lte">Au plus ≤</option><option value="eq">Exactement =</option></select></label><label className="scenario-value-input"><span>Seuil</span><input type="number" min="0" step="0.5" value={event.value} onChange={e=>updateEvent(match.id,event.id,{value:Number(e.target.value)})}/></label></>:option.kind==="outcome"?<div className="scenario-event-hint">Issue sélectionnée : {option.label}</div>:<div className="scenario-event-hint unsupported-hint">Vérification de la disponibilité des données requise</div>}<button className="scenario-icon-button scenario-remove-event" aria-label="Supprimer l'événement" onClick={()=>removeEvent(match.id,event.id)} disabled={match.events.length===1}><Trash2 size={14}/></button></div>;})}</div>
    <button className="scenario-add-event" onClick={()=>addEvent(match.id)}><Plus size={14}/> Ajouter un événement</button>
   </article>)}</div>
   <div className="scenario-run-row"><div><b>{matches.length} match(s) · {matches.reduce((n,m)=>n+m.events.length,0)} événement(s)</b><small>Évaluations possibles selon les données chargées</small></div><button className="scenario-run" onClick={()=>void runAnalysis()} disabled={loading||!matches.length||matches.some(m=>!m.home.trim()||!m.away.trim()||!m.events.length)}>{loading?<><RefreshCw size={16} className="scenario-spin"/> Analyse en cours…</>:<><WandSparkles size={16}/> Analyser les scénarios</>}</button></div>
   {error&&<div className="scenario-error"><CircleAlert size={17}/>{error}</div>}
   {analysis&&<section className="scenario-results"><div className="scenario-results-head"><div><span className="scenario-eyebrow">RAPPORT DU MOTEUR</span><h2>Résultats de l'analyse</h2><p>{analysis.model} · {analysis.coverage.completedMatches.toLocaleString("fr-FR")} matchs historiques · {analysis.coverage.competitions} compétitions</p></div><button className="scenario-retry" onClick={()=>void runAnalysis()} disabled={loading}><RefreshCw size={14}/> Recalculer</button></div>
    {analysis.matches.map(match=><article className="scenario-result-match" key={match.id}><div className="scenario-result-match-head"><div><small>{match.league||"Données historiques"}</small><h3>{match.home} <i>—</i> {match.away}</h3></div>{match.matchStatus==="analyzed"?<span className="scenario-match-ok"><i/> Équipes identifiées</span>:<span className="scenario-match-missing">Non identifié</span>}</div>
      {match.matchStatus!=="analyzed"?<p className="scenario-no-match">{match.message}</p>:<><div className="scenario-expected-goals"><span>Buts attendus : <b>{match.homeExpectedGoals}</b> — <b>{match.awayExpectedGoals}</b></span><small>Estimation du modèle de base</small></div><div className="scenario-result-events">{match.events.map(event=>{const Icon=statusIcon(event.status);return <article className={"scenario-result-event "+statusClass(event.status)} key={event.id}><div className="scenario-result-event-top"><span className="scenario-result-icon"><Icon size={18}/></span><div><b>{event.label}</b><small>{event.statusLabel}</small></div><strong>{event.probability===null?"—":event.probability.toFixed(1)+" %"}</strong></div><div className="scenario-probability-track"><i style={{width:(event.probability??0)+"%"}}/></div><p>{event.reason}</p><div className="scenario-result-meta"><span>Échantillon : {event.sampleMatches} matchs par équipe</span><span>Méthode : {event.method}</span></div></article>;})}</div></>}
    </article>)}
    <div className="scenario-report-foot"><ShieldCheck size={15}/><span>{analysis.disclaimer}</span></div>
    <p className="scenario-generated">Analyse effectuée le {lastRun}. Le laboratoire ne modifie pas les modèles de production et n'entraîne aucun modèle avec ces scénarios.</p>
   </section>}
   <section className="scenario-coverage"><div><span className="scenario-eyebrow">ÉTAT DE COUVERTURE</span><h2>Ce que le moteur sait évaluer aujourd'hui</h2></div><div className="scenario-coverage-grid"><div><b>Disponible avec approximation</b><p>1N2, score exact, buts, corners de match, tirs, tirs cadrés, cartons, fautes et hors-jeu lorsque les moyennes historiques existent.</p></div><div><b>En attente de données adaptées</b><p>Corners par mi-temps, possession avancée, passes, duels, attaques dangereuses, occasions franches et statistiques individuelles des joueurs.</p></div></div></section>
   <footer className="scenario-footer">© {new Date().getFullYear()} MYTECK FOOTBALL INTELLIGENCE <span>Laboratoire expérimental · Résultats non certifiés</span></footer>
  </div>
 </main>;
}
