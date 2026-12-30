"use client";
import "./PageLoadingSkeleton.css";

type Variant = "predictions" | "statistics" | "results" | "matches";

export default function PageLoadingSkeleton({ variant }: { variant: Variant }) {
  const label = {
    predictions: "Préparation des tickets et des analyses de pronostics",
    statistics: "Préparation des tableaux et indicateurs statistiques",
    results: "Préparation des résultats et du bilan des tickets",
    matches: "Préparation du calendrier et des rencontres",
  }[variant];

  return (
    <section className={`page-skeleton page-skeleton--${variant}`} role="status" aria-live="polite" aria-label={label}>
      <div className="page-skeleton__intro"><span className="page-skeleton__shimmer page-skeleton__eyebrow"/><span className="page-skeleton__shimmer page-skeleton__title"/><span className="page-skeleton__shimmer page-skeleton__description"/></div>
      {(variant === "predictions" || variant === "statistics" || variant === "results") && (
        <div className="page-skeleton__metrics">{[0,1,2,3].map((item) => <div className="page-skeleton__metric" key={item}><i/><b/><span/></div>)}</div>
      )}
      {variant === "predictions" && <><div className="page-skeleton__section-head"><i/><span/></div><div className="page-skeleton__tickets">{[0,1,2].map((ticket) => <article className="page-skeleton__ticket" key={ticket}><header><i/><span/><b/></header>{[0,1,2,3].map((pick) => <div className="page-skeleton__pick" key={pick}><i/><span/><b/></div>)}</article>)}</div><div className="page-skeleton__section-head"><i/><span/></div>{[0,1,2,3].map((row) => <div className="page-skeleton__prediction" key={row}><span/><b/><i/><em/></div>)}</>}
      {variant === "statistics" && <><div className="page-skeleton__section-head"><i/><span/></div><div className="page-skeleton__chart"><div>{[38,64,49,82,58,72,44,91,61,76,52,85].map((height,index)=><i key={index} style={{height:height+"%"}}/>)}</div></div>{[0,1,2,3,4,5].map((row)=><div className="page-skeleton__table-row" key={row}><i/><span/><b/><b/><b/><em/></div>)}</>}
      {variant === "results" && <><div className="page-skeleton__section-head"><i/><span/></div>{[0,1,2,3].map((row)=><div className="page-skeleton__result-row" key={row}><i/><span/><b/><em/></div>)}<div className="page-skeleton__section-head"><i/><span/></div>{[0,1,2].map((row)=><div className="page-skeleton__ticket-row" key={row}><i/><span/><b/></div>)}</>}
      {variant === "matches" && <><div className="page-skeleton__filters">{[0,1,2,3,4].map((item)=><i key={item}/>)}</div>{[0,1,2,3,4,5].map((row)=><div className="page-skeleton__match-row" key={row}><small/><div><i/><b/><i/></div><div><i/><b/><i/></div><em/></div>)}</>}
      <p className="page-skeleton__foot"><i/> Les éléments de cette page apparaissent dès que leurs données sont disponibles.</p>
    </section>
  );
}
