"use client";
import PageLoadingSkeleton from "@/components/PageLoadingSkeleton";
import {useEffect,useMemo,useState} from "react";
import {Check,Clock3,RefreshCw,X,Target,Activity,ShieldCheck,Search,Sparkles} from "lucide-react";
import {settlePick,settleTicket} from "@/lib/result-settlement";
import type {MatchResult,TicketLedger} from "@/lib/result-settlement";
const LEDGER="myteck-football-ticket-ledger-v1";
const MODEL_LEDGER="myteck-football-match-predictions-v1";
const FEEDBACK_LEDGER="myteck-football-model-feedback-v1";
type FeedbackExample={fixtureId:string;match:string;league:string;features?:Record<string,unknown>;predicted:"1"|"N"|"2";actual:"1"|"N"|"2";correct:boolean;homeGoals:number;awayGoals:number;observedAt:string};
type Payload={ok:boolean;generatedAt:string;completedMatches:number;results:MatchResult[];provider:string};
const dateLabel=(value:string)=>new Date(value+"T12:00:00").toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"});
const verdictLabel=(v:"won"|"lost"|"pending")=>v==="won"?"Réussi":v==="lost"?"Manqué":"En attente";

const normalizeSearch=(value:string)=>value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function editDistance(a:string,b:string){const row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let prev=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old;}}return row[b.length];}
function matchScore(query:string,result:MatchResult){const q=normalizeSearch(query);if(!q)return 1;const names=normalizeSearch(result.home+" "+result.away+" "+result.league);if(names.includes(q))return 1;const tokens=q.split(" ").filter(Boolean);const candidates=names.split(" ");return tokens.reduce((sum,token)=>sum+Math.max(...candidates.map(word=>Math.max(word.includes(token)||token.includes(word)?0.92:0,1-editDistance(token,word)/Math.max(token.length,word.length,1)))),0)/Math.max(tokens.length,1);}

export default function ResultsCenter(){
 const [payload,setPayload]=useState<Payload|null>(null);
 const [ledger,setLedger]=useState<TicketLedger[]>([]);
 const [modelPredictions,setModelPredictions]=useState<TicketLedger[]>([]);
 const [feedback,setFeedback]=useState<FeedbackExample[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [filter,setFilter]=useState<"all"|"predicted"|"won"|"lost">("all");
 const [search,setSearch]=useState("");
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
 useEffect(()=>{if(!payload)return;try{const previous=JSON.parse(localStorage.getItem(FEEDBACK_LEDGER)||"[]") as FeedbackExample[];const byId=new Map(previous.map(example=>[example.fixtureId,example] as const));for(const ticket of modelPredictions){for(const pick of ticket.picks){const result=resultMap.get(pick.fixtureId);if(!result)continue;const actual: "1"|"N"|"2"=result.homeGoals>result.awayGoals?"1":result.homeGoals===result.awayGoals?"N":"2";if(!["1","N","2"].includes(pick.selection))continue;byId.set(pick.fixtureId,{fixtureId:pick.fixtureId,match:pick.match,league:pick.league,features:ticket.features,predicted:pick.selection as "1"|"N"|"2",actual,correct:pick.selection===actual,homeGoals:result.homeGoals,awayGoals:result.awayGoals,observedAt:new Date().toISOString()});}}const next=[...byId.values()].slice(-1200);localStorage.setItem(FEEDBACK_LEDGER,JSON.stringify(next));setFeedback(next);}catch{/* Feedback history stays optional and local. */}},[payload,modelPredictions,resultMap]);
 const ticketStates=useMemo(()=>ledger.map(ticket=>({ticket,status:settleTicket(ticket,resultMap)})),[ledger,resultMap]);
 const predictionsByMatch=useMemo(()=>{
  const map=new Map<string,{ticketName:string;pick:TicketLedger["picks"][number];verdict:"won"|"lost"|"pending"}[]>();
  for(const ticket of [...ledger,...modelPredictions])for(const pick of ticket.picks){const list=map.get(pick.fixtureId)||[];const existing=list.find(entry=>entry.pick.selection===pick.selection);if(existing){if(!existing.ticketName.includes(ticket.ticketName))existing.ticketName+=" · "+ticket.ticketName;}else list.push({ticketName:ticket.ticketName,pick,verdict:settlePick(pick,resultMap.get(pick.fixtureId))});map.set(pick.fixtureId,list);}
  return map;
 },[ledger,modelPredictions,resultMap]);
 const counts=useMemo(()=>({all:payload?.results.length||0,predicted:(payload?.results||[]).filter(r=>predictionsByMatch.has(r.id)).length,won:[...predictionsByMatch.values()].filter(v=>v.length>0&&v.every(x=>x.verdict==="won")).length,lost:[...predictionsByMatch.values()].filter(v=>v.some(x=>x.verdict==="lost")).length}),[payload,predictionsByMatch]);
 const ranked=(payload?.results||[]).map(result=>({result,score:matchScore(search,result)})).filter(({result,score})=>{
  const picks=predictionsByMatch.get(result.id)||[];
  if(filter==="predicted"&&picks.length===0)return false;
  if(filter==="won"&&!(picks.length>0&&picks.every(x=>x.verdict==="won")))return false;
  if(filter==="lost"&&!picks.some(x=>x.verdict==="lost"))return false;
  return !search||score>=0.34;
 }).sort((a,b)=>search?b.score-a.score:(b.result.date+b.result.id).localeCompare(a.result.date+a.result.id));
 const visible=ranked.map(x=>x.result);
 const suggestions=search?ranked.slice(0,4):[];
 return <div className={`results-center${!payload&&busy?" is-loading":""}`}>
  {!payload&&busy&&<PageLoadingSkeleton variant="results"/>}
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
  <section className="model-feedback-panel"><div><span className="eyebrow">BOUCLE DE RETOUR DU MODÈLE</span><h3>Apprentissage à partir des résultats</h3><p>Les prédictions 1N2 archivées sont rapprochées des scores réels avec leur contexte pré-match (probabilités, Elo, forme et échantillon disponible).</p></div><div className="model-feedback-metrics"><span><b>{feedback.length}</b><small>observations enregistrées</small></span><span><b>{feedback.length?Math.round(feedback.filter(x=>x.correct).length/feedback.length*100):"—"}{feedback.length?" %":""}</b><small>réussite 1N2 observée</small></span><span><b>{feedback.filter(x=>!x.correct).length}</b><small>échecs à analyser</small></span></div><small className="model-feedback-note">Mémoire locale à cet appareil : ces exemples servent au suivi et à l’évaluation. Ils ne modifient pas encore les paramètres Elo/Poisson ni les probabilités publiées. Une mémoire d’entraînement partagée et persistante nécessite un stockage serveur durable.</small></section>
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
   <label className="results-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un club ou un match, même avec une faute…" aria-label="Rechercher un club ou un match"/>{search&&<button type="button" onClick={()=>setSearch("")} aria-label="Effacer la recherche"><X size={15}/></button>}</label>
   {search&&<div className="results-suggestions"><span><Sparkles size={13}/> Suggestions les plus proches</span>{suggestions.length?suggestions.map(({result,score})=><button type="button" key={result.id} onClick={()=>{setSearch(result.home+" "+result.away);setExpanded(result.id);}}><b>{result.home} – {result.away}</b><small>{result.league} · {Math.round(score*100)} % de correspondance</small></button>):<small>Aucun match proche trouvé. Essaie un nom plus court.</small>}</div>}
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
