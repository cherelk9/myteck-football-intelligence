"use client";
import {useEffect,useMemo,useState} from "react";
import {BrainCircuit,Database,Save,Trash2,Wifi,WifiOff} from "lucide-react";
import {predictMatch,type MatchInputs} from "@/lib/models";
import {clearAnalyses,listAnalyses,saveAnalysis,type SavedAnalysis} from "@/lib/local-db";
const initial:MatchInputs={home:"Équipe domicile",away:"Équipe extérieure",homeElo:1500,awayElo:1500,homeScored:1.45,homeConceded:1.1,awayScored:1.2,awayConceded:1.25};
const pct=(v:number)=>v.toFixed(1)+" %";
export default function FootballLab(){
 const [form,setForm]=useState(initial);const [saved,setSaved]=useState<SavedAnalysis[]>([]);const [dbReady,setDbReady]=useState(false);const [dbError,setDbError]=useState("");const [notice,setNotice]=useState("");
 const output=useMemo(()=>predictMatch(form),[form]);
 useEffect(()=>{listAnalyses().then(v=>{setSaved(v);setDbReady(true)}).catch(e=>setDbError(e instanceof Error?e.message:"Base locale indisponible"));},[]);
 function change<K extends keyof MatchInputs>(key:K,value:MatchInputs[K]){setForm(old=>({...old,[key]:value}));}
 async function store(){const item:SavedAnalysis={id:crypto.randomUUID(),createdAt:Date.now(),home:form.home,away:form.away,output};try{await saveAnalysis(item);setSaved(await listAnalyses());setNotice("Analyse enregistrée sur cet appareil.");}catch(e){setNotice(e instanceof Error?e.message:"Enregistrement impossible");}}
 async function clear(){await clearAnalyses();setSaved([]);setNotice("Historique local effacé.");}
 const fields:[keyof MatchInputs,string,number,number,number][]=[["homeElo","Elo domicile",500,3000,10],["awayElo","Elo extérieur",500,3000,10],["homeScored","Buts marqués domicile / match",0,5,.05],["homeConceded","Buts encaissés domicile / match",0,5,.05],["awayScored","Buts marqués extérieur / match",0,5,.05],["awayConceded","Buts encaissés extérieur / match",0,5,.05]];
 return <div className="model-workspace">
  <div className="model-intro"><span className="model-icon"><BrainCircuit size={19}/></span><div><b>Moteur maison · Elo + Poisson</b><p>Calcul local instantané. Les paramètres sont à renseigner avec des statistiques réelles avant d’interpréter une estimation.</p></div><span className="model-state">BÊTA · NON CERTIFIÉ</span></div>
  <div className="model-input-grid">
   <label>Équipe à domicile<input value={form.home} onChange={e=>change("home",e.target.value)} /></label>
   <label>Équipe extérieure<input value={form.away} onChange={e=>change("away",e.target.value)} /></label>
   {fields.map(([key,label,min,max,step])=><label key={key}>{label}<input type="number" min={min} max={max} step={step} value={form[key] as number} onChange={e=>change(key,Number(e.target.value))}/></label>)}
  </div>
  <div className="model-results"><div className="model-results-head"><div><span className="eyebrow">ESTIMATION INDICATIVE</span><h3>{form.home||"Domicile"} — {form.away||"Extérieur"}</h3></div><button className="model-save" onClick={()=>void store()}><Save size={15}/> Enregistrer</button></div>
   <div className="probability-grid"><div><small>Victoire domicile</small><strong>{pct(output.homeWin)}</strong></div><div><small>Match nul</small><strong>{pct(output.draw)}</strong></div><div><small>Victoire extérieur</small><strong>{pct(output.awayWin)}</strong></div></div>
   <div className="probability-bar"><i style={{width:output.homeWin+"%"}}/><i style={{width:output.draw+"%"}}/><i style={{width:output.awayWin+"%"}}/></div>
   <div className="event-estimates"><div><small>Buts attendus domicile</small><b>{output.homeGoals.toFixed(2)}</b></div><div><small>Buts attendus extérieur</small><b>{output.awayGoals.toFixed(2)}</b></div><div><small>Plus de 2,5 buts</small><b>{pct(output.over25)}</b></div><div><small>Les deux équipes marquent</small><b>{pct(output.btts)}</b></div></div>
   <p className="model-caveat">Ce moteur de base n’est pas un CatBoost entraîné. Il ne constitue pas une prévision certifiée : pas encore de dataset historique intégré ni de validation temporelle.</p>
  </div>
  <div className="local-db-panel"><div className="local-db-heading"><span className="model-icon"><Database size={18}/></span><div><b>Base locale de l’application</b><small>{dbReady?"IndexedDB opérationnelle sur cet appareil":dbError||"Initialisation…"}</small></div><span className={dbReady?"db-indicator ready":"db-indicator"}>{dbReady?"LOCAL":"…"}</span></div><p>Les analyses enregistrées restent dans le stockage privé du navigateur et sont disponibles hors connexion sur ce téléphone. Elles ne sont pas encore synchronisées avec le serveur.</p>{notice&&<small className="model-notice">{notice}</small>}
   <div className="saved-analysis-head"><b>Analyses sauvegardées ({saved.length})</b><button onClick={()=>void clear()} disabled={!saved.length}><Trash2 size={13}/> Effacer</button></div>
   {saved.slice(0,5).map(item=><div className="saved-analysis" key={item.id}><span><b>{item.home} – {item.away}</b><small>{new Date(item.createdAt).toLocaleString("fr-FR")}</small></span><strong>{pct(item.output.homeWin)} / {pct(item.output.draw)} / {pct(item.output.awayWin)}</strong></div>)}
  </div>
 </div>;
}
