import { Activity, BrainCircuit, Database, Sparkles } from "lucide-react";

export default function IntelligenceLoading({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? "intelligence-loading intelligence-loading--compact" : "intelligence-loading"} role="status" aria-live="polite" aria-label="Chargement progressif des données football">
      <div className="intelligence-loading-head">
        <span className="intelligence-loading-mark"><Activity size={19}/></span>
        <div><small>MYTECK FOOTBALL INTELLIGENCE</small><h3>Les données prennent forme</h3><p>Les informations disponibles sont préparées pendant le chargement.</p></div>
        <span className="intelligence-loading-live"><i/> EN COURS</span>
      </div>
      <div className="intelligence-loading-stages">
        <span><Database size={14}/> Sources & résultats</span><span><Activity size={14}/> Statistiques</span><span><BrainCircuit size={14}/> Analyses</span>
      </div>
      <div className="intelligence-loading-preview" aria-hidden="true">
        <div className="intelligence-loading-metrics">{[0,1,2,3].map((n)=><div className="intelligence-loading-card" key={n}><i/><b/><span/></div>)}</div>
        <div className="intelligence-loading-content">
          <div className="intelligence-loading-chart"><div className="intelligence-loading-chart-head"><Sparkles size={13}/> Préparation des indicateurs</div><div className="intelligence-loading-bars">{[42,68,52,84,61,74,48,91,57,76,63,86].map((h,i)=><i key={i} style={{height:h+"%"}}/>)}</div></div>
          <div className="intelligence-loading-list">{[0,1,2].map((n)=><div className="intelligence-loading-row" key={n}><i/><span><b/><small/></span><em/></div>)}</div>
        </div>
      </div>
      <div className="intelligence-loading-foot"><span className="intelligence-loading-pulse"/> Collecte, organisation et calcul en cours — les données apparaîtront dès qu&apos;elles seront prêtes.</div>
    </section>
  );
}
