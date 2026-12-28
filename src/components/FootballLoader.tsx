"use client";

export default function FootballLoader() {
  return (
    <div className="football-loader" role="status" aria-label="Chargement de Myteck Football">
      <div className="loader-card">
        <div className="loader-brand">
          <span className="loader-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none"><path d="M4 17h6l3-9 5 17 4-11h6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </span>
          <span><strong>MYTECK <i>FOOTBALL</i></strong><small>INTELLIGENCE</small></span>
        </div>
        <div className="loader-copy">
          <span className="loader-eyebrow">CENTRE DE MATCH</span>
          <h2>Le jeu se prépare<span>.</span></h2>
          <p>Nous mettons le terrain en place.</p>
        </div>
        <div className="loader-pitch" aria-hidden="true">
          <span className="pitch-line pitch-midline"/>
          <span className="pitch-circle"/>
          <span className="pitch-box pitch-box-left"/>
          <span className="pitch-box pitch-box-right"/>
          <span className="loader-action">
            <span className="runner"><i/><b/><em/></span>
            <span className="chase-ball"><i/></span>
          </span>
        </div>
        <div className="loader-foot">
          <span className="loader-pulse"/><span>Chargement en cours</span>
          <span className="loader-dots"><i/><i/><i/></span>
        </div>
      </div>
    </div>
  );
}
