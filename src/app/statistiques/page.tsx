import PersistentNav from "@/components/PersistentNav";
import IntelligenceDashboard from "@/components/IntelligenceDashboard";
export default function StatisticsPage(){return <><PersistentNav active="statistics"/><main className="content independent-space"><section className="space-intro"><div className="eyebrow">DONNÉES & INDICATEURS</div><h1>Statistiques</h1><p>Explore les performances historiques, la forme des équipes et les indicateurs réellement disponibles.</p></section><IntelligenceDashboard view="statistics"/></main></>;}
