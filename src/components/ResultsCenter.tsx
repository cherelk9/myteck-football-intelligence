"use client";
import {useEffect,useMemo,useState} from "react";
import {Check,Clock3,RefreshCw,X,Target,Activity,ShieldCheck} from "lucide-react";
import {settlePick,settleTicket} from "@/lib/result-settlement";
import type {MatchResult,TicketLedger} from "@/lib/result-settlement";
const LEDGER="myteck-football-ticket-ledger-v1";
const MODEL_LEDGER="myteck-football-match-predictions-v1";
type Payload={ok:boolean;generatedAt:string;completedMatches:number;results:MatchResult[];provider:string};
const dateLabel=(value:string)=>new Date(value+"T12:00:00").toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"});
const verdictLabel=(v:"won"|"lost"|"pending")=>v==="won"?"Réussi":v==="lost"?"Manqué":"En attente";
export default function ResultsCenter(){
 const [payload,setPayload]=useState<Payload|null>(null);
 const [ledger,setLedger]=useState<TicketLedger[]>([]);
 const [modelPredictions,setModelPredictions]=useState<TicketLedger[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [filter,setFilter]=useState<"all"|"predicted"|"won"|"lost">("all");
 const [expanded,setExpanded]=useState<string>("");
 async function load(){
  setBusy(true);
  try{setLedger(JSON.parse(localStorage.getItem(LEDGER)||"[]") as TicketLedger[]);setModelPredictions(JSON.parse(localStorage.getItem(MODEL_LEDGER)||"[]") as TicketLedger[]);}catch{setLedger([]);setModelPredictions([]);}
  try{
   const [response]=await Promise.all([fetch("/api/football/results",{cache:"no-store"})]);
   const json=await response.json() as Payload;
   if(!response.ok||!json.ok)throw new Error("Flux de résultats indisponible.");
   setPayload(json);setError("");
   try{setLedger(JSON.parse(localStorage.getItem(LEDGER)||"[]") as TicketLedger[]);setModelPredictions(JSON.parse(localStorage.getItem(MODEL_LEDGER)||"[]") as TicketLedger[]);}catch{setLedger([]);setModelPredictions([]);}
  }catch(e){setError(e instanceof Error?e.message:"Impossible de charger les résultats.");}
  finally{setBusy(false);}
 }
 useEffect(()=>{void load();},[]);
 const resultMap=useMemo(()=>new Map<string,MatchResult>((payload?.results||[]).map(r=>[r.id,r] as const)),[payload]);
 const ticketStates=useMemo(()=>ledger.map(ticket=>({ticket,status:settleTicket(ticket,resultMap)})),[ledger,resultMap]);
 const predictionsByMatch=useMemo(()=>{
  const map=new Map<string,{ticketName:string;pick:TicketLedger["picks"][number];verdict:"won"|"lost"|"pending"}[]>();
  for(const ticket of [...ledger,...modelPredictions])for(const pick of ticket.picks){const list=map.get(pick.fixtureId)||[];const existing=list.find(entry=>entry.pick.selection===pick.selection);if(existing){if(!existing.ticketName.includes(ticket.ticketName))existing.ticketName+=" · "+ticket.ticketName;}else list.push({ticketName:ticket.ticketName,pick,verdict:settlePick(pick,resultMap.get(pick.fixtureId))});map.set(pick.fixtureId,list);}
  return map;
 },[ledger,modelPredictions,resultMap]);
 const counts=useMemo(()=>({all:payload?.results.length||0,predicted:(payload?.results||[]).filter(r=>predictionsByMatch.has(r.id)).length,won:[...predictionsByMatch.values()].filter(v=>v.length>0&&v.every(x=>x.verdict==="won")).length,lost:[...predictionsByMatch.values()].filter(v=>v.some(x=>x.verdict==="lost")).length}),[payload,predictionsByMatch]);
 const visible=(payload?.results||[]).filter(r=>{
  const picks=predictionsByMatch.get(r.id)||[];
  if(filter==="predicted")return picks.length>0;
  if(filter==="won")return picks.length>0&&picks.every(x=>x.verdict==="won");
  if(filter==="lost")return picks.some(x=>x.verdict==="lost");
  return true;
 }).slice().reverse();
 return <div className="results-center">
  <section className="results-overview">
   <div className="results-overview-copy"><span className="eyebrow">SUIVI DES RENCONTRES & VALIDATION</span><h2>Résultats des matchs</h2><p>Les scores issus des résultats historiques sont rapprochés des tickets enregistrés sur cet appareil. Une sélection non vérifiable reste en attente.</p></div>
   <button className="feed-refresh" onClick={()=>void load()} disabled={busy}><RefreshCw size={14} className={busy?"spin":""}/> Actualiser</button>
  </section>
  {error&&<div className="feed-warning">{error}</div>}
  <div className="results-metrics">
   <div><small>Matchs terminés</small><b>{payload?.completedMatches??"—"}</b></div>
   <div><small>Matchs pronostiqués</small><b>{counts.predicted}</b></div>
   <div><small>Pronostics réussis</small><b className="result-green">{counts.won}</b></div>
   <div><small>Pronostics manqués</small><b className="result-red">{counts.lost}</b></div>
  </div>
  <section className="ticket-settlement-section">
   <div className="results-section-heading"><div><span className="eyebrow">BILAN DES COMBINAISONS</span><h3>Validation des tickets</h3></div><span>{ticketStates.length} tickets enregistrés</span></div>
   {ticketStates.length? <div className="settled-ticket-list">{ticketStates.slice().reverse().map(({ticket,status})=><article className={"settled-ticket "+status} key={ticket.id}>
    <span className="settled-ticket-symbol">{status==="won"?<Check size={17}/>:status==="lost"?<X size={17}/>:<Clock3 size={17}/>}</span>
    <div className="settled-ticket-copy"><b>{ticket.ticketName}</b><small>{ticket.picks.length} sélections · généré le {new Date(ticket.generatedAt).toLocaleDateString("fr-FR")}</small><span>{ticket.picks.filter(p=>settlePick(p,resultMap.get(p.fixtureId))==="won").length}/{ticket.picks.length} événements validés</span></div>
    <strong>{status==="won"?"Gagné":status==="lost"?"Perdu":"En attente"}</strong>
   </article>)}</div>:<div className="results-empty"><Target size={20}/><b>Aucun ticket archivé pour le moment</b><p>Les nouveaux tickets générés seront conservés sur cet appareil pour permettre leur validation après les matchs.</p></div>}
  </section>
  <section className="results-match-section">
   <div className="results-section-heading"><div><span className="eyebrow">ARCHIVE DES RENCONTRES</span><h3>Tous les résultats disponibles</h3></div><span>{visible.length} affichés</span></div>
   <div className="results-filters">
    <button className={filter==="all"?"active":""} onClick={()=>setFilter("all")}>Tous ({counts.all})</button>
    <button className={filter==="predicted"?"active":""} onClick={()=>setFilter("predicted")}>Pronostiqués ({counts.predicted})</button>
    <button className={filter==="won"?"active":""} onClick={()=>setFilter("won")}>Réussis ({counts.won})</button>
    <button className={filter==="lost"?"active":""} onClick={()=>setFilter("lost")}>Manqués ({counts.lost})</button>
   </div>
   <div className="results-match-list">
    {visible.map(result=>{
     const picks=predictionsByMatch.get(result.id)||[];
     const status=picks.length===0?"none":picks.some(p=>p.verdict==="lost")?"lost":picks.every(p=>p.verdict==="won")?"won":"pending";
     const isOpen=expanded===result.id;
     const stats=[["Corners",result.stats.homeCorners,result.stats.awayCorners],["Tirs",result.stats.homeShots,result.stats.awayShots],["Tirs cadrés",result.stats.homeShotsOnTarget,result.stats.awayShotsOnTarget],["Cartons jaunes",result.stats.homeYellow,result.stats.awayYellow],["Cartons rouges",result.stats.homeRed,result.stats.awayRed],["Fautes",result.stats.homeFouls,result.stats.awayFouls],["Hors-jeu",result.stats.homeOffsides,result.stats.awayOffsides]] as const;
     return <article className={"result-match-card "+(isOpen?"expanded":"")} key={result.id}>
      <button className="result-match-trigger" onClick={()=>setExpanded(isOpen?"":result.id)} aria-expanded={isOpen}>
       <div className="result-match-main"><small>{result.league} · {dateLabel(result.date)}</small><div className="result-match-score"><b>{result.home}</b><strong>{result.homeGoals} – {result.awayGoals}</strong><b>{result.away}</b></div><span>{picks.length?picks.filter(p=>p.verdict==="won").length+"/"+picks.length+" événement(s) validé(s)": "Aucun pronostic archivé sur cet appareil"}</span></div>
       {status!=="none"&&<span className={"result-status-dot "+status} aria-label={status==="won"?"Pronostic réussi":status==="lost"?"Pronostic manqué":"En attente"}>{status==="won"?<Check size={14}/>:status==="lost"?<X size={14}/>:<Clock3 size={13}/>}</span>}
      </button>
      {isOpen&&<div className="result-match-details">
       {picks.length?<div className="result-pick-list"><b>Événements pronostiqués</b>{picks.map((entry,i)=><div className={"result-pick-line "+entry.verdict} key={entry.ticketName+"-"+i}><span>{entry.pick.selection}</span><small>{entry.ticketName} · {entry.pick.probability.toFixed(1)} %</small><strong>{verdictLabel(entry.verdict)}</strong></div>)}</div>:<p className="result-no-prediction">Aucun pronostic de ce match n’a été archivé sur cet appareil. Le score est affiché à titre de résultat, sans attribuer de réussite ou d’échec au modèle.</p>}
       <div className="result-stats-grid">{stats.map(([label,h,a])=><div key={label}><small>{label}</small><b>{h===null||a===null?"Non disponible":h+" – "+a}</b></div>)}</div>
      </div>}
     </article>;
    })}
    {!busy&&!visible.length&&<div className="results-empty"><Activity size={20}/><b>Aucun résultat dans ce filtre</b><p>Essaie un autre filtre ou actualise les données.</p></div>}
    {busy&&!payload&&<div className="results-empty"><RefreshCw size={20} className="spin"/><b>Chargement des résultats</b></div>}
   </div>
   <p className="results-source-note"><ShieldCheck size={13}/> Source : open-matchday · Les statistiques absentes ne sont pas remplacées par des zéros. L’historique des tickets est conservé localement sur cet appareil.</p>
  </section>
 </div>;
}
