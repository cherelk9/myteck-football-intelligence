"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {Activity,Flag,Target,ShieldCheck,Waves,ChevronDown,Users,Goal} from "lucide-react";
const groups=[
 {title:"Résultats & buts",icon:Goal,items:[["1N2","1n2"],["Score exact","score-exact"],["Buts par équipe","buts-equipe"],["Mi-temps / fin de match","mi-temps"]]},
 {title:"Corners",icon:Flag,items:[["Total corners","corners-total"],["Corners par équipe","corners-equipe"],["1re mi-temps","corners-1ere"],["2e mi-temps","corners-2e"]]},
 {title:"Tirs & occasions",icon:Target,items:[["Tirs totaux","tirs"],["Tirs cadrés","tirs-cadres"],["Occasions franches","occasions"],["Expected Goals","xg"]]},
 {title:"Discipline",icon:ShieldCheck,items:[["Cartons jaunes","jaunes"],["Cartons rouges","rouges"],["Fautes","fautes"],["Hors-jeu","hors-jeu"]]},
 {title:"Jeu collectif",icon:Waves,items:[["Possession","possession"],["Passes réussies","passes"],["Duels","duels"],["Attaques dangereuses","attaques"]]},
 {title:"Joueurs",icon:Activity,items:[["Buteur potentiel","buteur"],["Tirs par joueur","tirs-joueur"],["Passe décisive","passe-decisive"],["Carton joueur","carton-joueur"]]}
] as const;
export default function EventMarketFilters({active}:{active:string}){
 const [expanded,setExpanded]=useState<string>("Corners");const router=useRouter();
 function choose(key:string){router.push("/evenements?market="+encodeURIComponent(key),{scroll:false});window.setTimeout(()=>document.getElementById("events-match-section")?.scrollIntoView({behavior:"smooth",block:"start"}),80);}
 return <section className="event-explorer" aria-label="Filtres des événements">
  <div className="event-explorer-head"><div><span className="eyebrow">EXPLORER LES MARCHÉS</span><h2>Choisis un indicateur</h2><p>Déplie une catégorie, puis sélectionne un filtre. Les rencontres correspondantes s’affichent plus bas.</p></div><span className="event-explorer-mark"><Users size={18}/></span></div>
  <div className="event-accordion-list">{groups.map(group=>{const Icon=group.icon;const open=expanded===group.title;return <article className={open?"event-accordion open":"event-accordion"} key={group.title}>
   <button className="event-accordion-trigger" aria-expanded={open} onClick={()=>setExpanded(open?"":group.title)}><span className="event-accordion-icon"><Icon size={19}/></span><b>{group.title}</b><ChevronDown size={18}/></button>
   {open&&<div className="event-filter-options">{group.items.map(([label,key])=><button key={key} className={active===key?"event-filter-chip selected":"event-filter-chip"} onClick={()=>choose(key)}>{label}</button>)}</div>}
  </article>})}</div>
 </section>;
}
