import PersistentNav from "@/components/PersistentNav";
import IntelligenceDashboard from "@/components/IntelligenceDashboard";
export default function PredictionsPage(){return <><PersistentNav active="predictions"/><main className="content independent-space"><section className="space-intro"><div className="eyebrow">MODÈLES & PROBABILITÉS</div><h1>Pronostics IA</h1><p>Consulte les probabilités, les tickets et les analyses match par match dans un espace dédié.</p></section><IntelligenceDashboard view="predictions"/></main></>;}
