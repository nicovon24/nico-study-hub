import { notFound, redirect } from "next/navigation";
import { requireUserId } from "@/lib/access";
import { bankFor, readArtifact } from "@/features/quiz/catalog";
import { tracks, type Module } from "@/features/quiz/types";
import { startSession } from "@/features/quiz/session";
import { ReviewMap, type StudyMap } from "@/components/review-map";
import { Setup } from "@/components/setup";

export default async function ModulePage({ params, searchParams }: { params:Promise<{module:string}>; searchParams:Promise<{error?:string;review?:string;track?:string;locale?:string}> }) {
  const { module: name }=await params;
  if (!Object.hasOwn(tracks,name)) notFound();
  const moduleName=name as Module;
  await requireUserId();
  const bank=await bankFor(moduleName);
  const maps=moduleName==="aws"?await readArtifact<StudyMap>("aws-maps"):[];
  const objective=bank.filter(q=>q.type!=="flashcard");
  const cards=bank.filter(q=>q.type==="flashcard");
  const {error,review,track,locale}=await searchParams;
  async function start(data:FormData) {
    "use server";
    const userId=await requireUserId();
    const get=(key:string)=>String(data.get(key)??"");
    const mode=get("mode");
    if(mode!=="PRACTICE"&&mode!=="EXAM"&&mode!=="REVIEW" || moduleName==="claude"&&mode==="EXAM") redirect("/"+moduleName+"?error=1");
    const session=await startSession(userId,moduleName,{track:get("track"),topic:get("topic"),subtopic:get("subtopic"),difficulty:get("difficulty"),locale:get("locale")},Number(get("count")),mode,get("review"));
    if(!session) redirect("/"+moduleName+"?error=1");
    redirect("/study/"+session.id+"?i=0");
  }
  return <div className="stack">
    <header className="page-head"><div className="eyebrow">Módulos de estudio / {moduleName}</div><h1>{moduleName==="aws"?"AWS Certifications":moduleName==="claude"?"Claude Foundations":"Technical Interviews"}</h1><p>Elegí tu objetivo y configurá una sesión a tu ritmo.</p></header>
    {moduleName==="claude"&&<section className="card stack"><div><span className="badge">Práctica disponible</span></div><h2>Associate, Developer y Architect Foundations</h2><p className="muted">Estos bancos propios permiten practicar y repasar temas. La cobertura y el formato todavía no representan los exámenes oficiales; por eso el simulacro está pendiente.</p><div className="row"><a className="secondary" href="https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf" target="_blank" rel="noopener noreferrer">Guía Associate ↗</a><a className="secondary" href="https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf" target="_blank" rel="noopener noreferrer">Guía Developer ↗</a><a className="secondary" href="https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf" target="_blank" rel="noopener noreferrer">Guía Architect ↗</a></div></section>}
    <div className="cards">{Object.entries(tracks[moduleName]).map(([id,title])=><article className="card" key={id}><div className="eyebrow">{id}</div><h2>{title}</h2><div className="metric">{new Set(objective.filter(q=>q.tracks[id]).map(q=>q.id)).size}</div><p className="muted">Preguntas objetivas</p></article>)}</div>
    <section className="card stack"><h2>Configurar sesión</h2>{error&&<p className="danger" role="alert">No hay preguntas para estos filtros. Probá otra configuración.</p>}{!bank.length&&<p className="muted">Banco privado no instalado. Importá los HTML originales antes de empezar.</p>}
      <Setup module={moduleName} trackLabels={tracks[moduleName]} questions={objective.map(({id,locale,tracks,topic,subtopic,difficulty})=>({id,locale,tracks,topic,subtopic,difficulty}))} action={start} initialReview={review} initialTrack={track} initialLocale={locale} allowExam={moduleName!=="claude"}/>
    </section>
    {!!maps.length&&<section className="card stack"><h2>Mapas visuales de repaso · CLF-C02</h2><p className="muted">{maps.length} mapas de conceptos del simulador original.</p>{maps.map(map=><ReviewMap key={map.id} map={map}/>)}</section>}
    {!!cards.length&&<section className="card stack"><div><h2>Tarjetas de entrevista</h2><p className="muted">{cards.length} preguntas abiertas del banco original. Repasá la respuesta modelo sin inventar una puntuación.</p></div>{cards.map(q=><details className="card" key={q.id}><summary className="cursor-pointer font-semibold">{q.text}</summary><p className="mt-3 whitespace-pre-wrap">{q.explanation}</p><p className="muted mt-2 text-sm">{q.topic} · {q.subtopic}</p></details>)}</section>}
  </div>;
}
