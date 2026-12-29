"use client";
import {useEffect,useState} from "react";
import {Check, X, Sparkles, Trophy} from "lucide-react";
import {settleTicket} from "@/lib/result-settlement";
import type {MatchResult,TicketLedger} from "@/lib/result-settlement";
const LEDGER="myteck-football-ticket-ledger-v1";
const CELEBRATED="myteck-football-celebrated-tickets-v1";
type Payload={ok:boolean;results:MatchResult[]};
export default function TicketSettlementWatcher(){
 const [winners,setWinners]=useState<string[]>([]);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  let alive=true;
  async function check(){
   try{
    const ledger=JSON.parse(localStorage.getItem(LEDGER)||"[]") as TicketLedger[];
    if(!ledger.length)return;
    const response=await fetch("/api/football/results",{cache:"no-store"});
    if(!response.ok)return;
    const payload=await response.json() as Payload;
    if(!payload.ok||!alive)return;
    const resultMap=new Map<string,MatchResult>(payload.results.map(result=>[result.id,result] as const));
    const celebrated=new Set<string>(JSON.parse(localStorage.getItem(CELEBRATED)||"[]"));
    const newlyWon=ledger.filter(ticket=>settleTicket(ticket,resultMap)==="won"&&!celebrated.has(ticket.id));
    if(!newlyWon.length)return;
    newlyWon.forEach(ticket=>celebrated.add(ticket.id));
    localStorage.setItem(CELEBRATED,JSON.stringify([...celebrated].slice(-500)));
    const names=newlyWon.map(ticket=>ticket.ticketName);
    if(!alive)return;
    setWinners(names);setOpen(true);
    const notice={id:"ticket-won-"+newlyWon.map(t=>t.id).join("-").slice(0,150),title:newlyWon.length===1?"Un ticket est passé !":newlyWon.length+" tickets sont passés !",message:names.join(" · ")+" · Tous les pronostics de ces tickets sont validés.",kind:"result",createdAt:Date.now(),href:"/resultats"};
    window.dispatchEvent(new CustomEvent("myteck:notification",{detail:notice}));
    if("Notification"in window&&Notification.permission==="granted"){
      try{const reg=await navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"});await reg.showNotification(notice.title,{body:notice.message,icon:"/icon-192.png",tag:"myteck-ticket-won-"+newlyWon.map(t=>t.ticketId).join("-")});}catch{/* Browser push is optional. */}
    }
   }catch{/* Keep the app usable if local history or results are unavailable. */}
  }
  void check();
  const timer=window.setInterval(()=>void check(),15*60*1000);
  return()=>{alive=false;window.clearInterval(timer);};
 },[]);
 useEffect(()=>{if(!open)return;const timer=window.setTimeout(()=>setOpen(false),8500);return()=>window.clearTimeout(timer);},[open]);
 if(!open||!winners.length)return null;
 return <div className="ticket-celebration" role="dialog" aria-live="polite" aria-label="Tickets gagnants">
  <div className="ticket-celebration-glow"/>
  <div className="ticket-celebration-particles" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{left:(9+i*7.3)+"%",top:(42+(i%3)*8)+"%"}}/>)}</div>
  <button className="ticket-celebration-close" onClick={()=>setOpen(false)} aria-label="Fermer"><X size={17}/></button>
  <span className="ticket-celebration-icon"><Trophy size={25}/></span>
  <span className="ticket-celebration-kicker"><Sparkles size={13}/> VALIDATION MYTECK</span>
  <h2>{winners.length===1?"Le ticket est passé !":winners.length+" tickets sont passés !"}</h2>
  <p>{winners.join(" · ")}</p>
  <span className="ticket-celebration-check"><Check size={14}/> Tous les événements validés</span>
 </div>;
}
