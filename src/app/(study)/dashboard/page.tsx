import Link from "next/link";
import { requireUserId } from "@/lib/access";
import { studyStats } from "@/features/analytics/data";
import { Metrics } from "@/components/metrics";
export const dynamic="force-dynamic";
export default async function Dashboard(){
 const userId=await requireUserId(),stats=await studyStats(userId);
 const weak=stats.byTopic.filter(t=>t.total>=3&&t.accuracy<70).sort((a,b)=>a.accuracy-b.accuracy)[0];
 return <div className="stack">
  <header className="page-head spread"><div><div className="eyebrow">Tu espacio de aprendizaje</div><h1>Dashboard</h1><p>Organizá tu preparación, una sesión a la vez.</p></div><Link className="button" href="/aws">Empezar a estudiar →</Link></header>
  <Metrics stats={stats}/>
  <div className="cards">
    {([["AWS","/aws","3 certificaciones"],["Claude","/claude","Certificaciones en desarrollo"],["Interviews","/interviews","Entrevistas técnicas"],["Architecture Game","/architecture-game","120 misiones de AWS y System Design"]] as const).map(([title,href,desc])=><Link key={href} href={href} className="card stack"><div className="eyebrow">Módulo</div><h2>{title}</h2><p className="muted">{desc}</p>{href==="/claude"?<span className="badge self-start">In progress</span>:<span className="font-semibold" style={{color:"var(--accent)"}}>{href==="/architecture-game"?"Jugar →":"Configurar sesión →"}</span>}</Link>)}
  </div>
  <section className="card stack"><div><div className="eyebrow">Plan de hoy</div><h2>Recomendaciones diarias</h2></div>{stats.due?<p>{stats.due} preguntas vencidas: retomá el repaso espaciado.</p>:stats.incorrect?<p>Repasá {stats.incorrect} preguntas incorrectas para reforzar conceptos.</p>:weak?<p>Reforzá {weak.name}: {weak.accuracy}% de aciertos en {weak.total} respuestas.</p>:<p>Empezá por preguntas nuevas para establecer una línea de base. Las recomendaciones se ajustarán con tus intentos.</p>}<div className="row"><Link href={stats.recommendedModule?"/"+stats.recommendedModule+"?review="+(stats.due?"due":"incorrect")+"&track="+encodeURIComponent(stats.recommendedTrack??"")+"&locale="+encodeURIComponent(stats.recommendedLocale??"en"):"/aws"} className="secondary">{stats.recommendedModule==="claude"?"Claude · In progress":stats.recommendedModule?"Iniciar repaso recomendado":"Elegir módulo"}</Link><Link href="/analytics" className="secondary">Ver tus estadísticas</Link></div></section>
  <section className="card stack"><div className="spread"><h2>Sesiones recientes</h2><Link href="/history" className="secondary">Ver historial</Link></div>{stats.sessions.length?stats.sessions.slice(0,5).map(s=><div key={s.id} className="spread border-b border-[var(--border)] pb-3"><div><strong>{s.trackId}</strong><p className="muted text-sm">{s.mode} · {s.status} · {s.attempts.length} intentos</p></div><Link className="secondary" href={s.status==="ACTIVE"?"/study/"+s.id:"/history/"+s.id}>{s.status==="ACTIVE"?"Retomar":"Resultados"}</Link></div>):<p className="muted">Todavía no hay sesiones registradas.</p>}</section>
 </div>;
}
