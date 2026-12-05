import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { db } from "@/lib/db";
import { QuestionMedia } from "@/components/question-media";
import { requireUserId } from "@/lib/access";
import type { Question } from "@/features/quiz/types";
import { PrintButton } from "@/components/print";
import { studyResult, EXAM_TARGET_PERCENT } from "@/features/quiz/results";
import { ResultScore, ResultVerdict } from "@/components/result-score";
export default async function Results({params,searchParams}:{params:Promise<{sessionId:string}>;searchParams:Promise<{saved?:string}>}){
  const userId=await requireUserId();const {sessionId}=await params;const {saved}=await searchParams;
  const session=await db().studySession.findFirst({where:{id:sessionId,userId},include:{attempts:{orderBy:{answeredAt:"asc"}}}});
  if(!session)notFound();if(session.status==="ACTIVE")redirect("/study/"+sessionId);
  const correct=session.attempts.filter(a=>a.outcome==="CORRECT").length;
  const score=studyResult(session.mode,session.status,correct,session.attempts.length);
  async function saveNote(data:FormData){
    "use server";
    const owner=await requireUserId();const id=String(data.get("attemptId")),note=String(data.get("note")??"");
    if(note.length>4000)throw new Error("Nota demasiado larga");
    await db().questionAttempt.updateMany({where:{id,userId:owner,sessionId},data:{personalNotes:note}});
    revalidatePath("/history/"+sessionId);
    redirect("/history/"+sessionId+"?saved="+encodeURIComponent(id));
  }
  return <div className="stack"><header className="spread page-head"><div><div className="eyebrow">{session.module} / {session.trackId} · {session.mode}</div><h1>Resultados</h1>{session.status==="ABANDONED"&&<p className="muted">Sesión abandonada · solo intentos confirmados</p>}<p>{session.attempts.length} preguntas · {correct} correctas</p></div><PrintButton/></header>
    <div className="cards"><article className="card"><div className="muted">Puntuación</div><div className="metric"><ResultScore percent={score.percent} partial={session.status==="ABANDONED"}/></div>{score.verdict&&<div className="result-detail"><ResultVerdict verdict={score.verdict} exam/><small className="muted">Objetivo orientativo: {EXAM_TARGET_PERCENT}%</small></div>}</article><article className="card"><div className="muted">Correctas</div><div className="metric success">{correct}</div></article><article className="card"><div className="muted">Omitidas</div><div className="metric">{session.attempts.filter(a=>a.outcome==="SKIPPED").length}</div></article></div>
    <Link className="secondary no-print" href="/history">Volver al historial</Link>
    {session.attempts.map((a,i)=>{const q=a.snapshot as unknown as Question;const selected=a.selectedOptionIds as string[];return <article className="card stack" key={a.id}><div className="spread"><span className="badge">Pregunta {i+1} · {a.topic}</span><strong className={a.outcome==="CORRECT"?"success":"danger"}>{a.outcome}</strong></div><h2 className="whitespace-pre-wrap">{q.text}</h2><QuestionMedia question={q}/><p><strong>Tu respuesta:</strong> {q.options.filter(o=>selected.includes(o.id)).map(o=>o.text).join(" · ")||"Omitida"}</p><p><strong>Correcta:</strong> {q.options.filter(o=>q.correct.includes(o.id)).map(o=>o.text).join(" · ")}</p><p>{a.feedback}</p><p className="muted text-sm break-all">Fuente: {/notion\.(so|site|com)|app\.notion/i.test(q.source)?"Apuntes de estudio (referencia privada)":q.source}</p><form action={saveNote} className="field no-print"><input type="hidden" name="attemptId" value={a.id}/><label htmlFor={"note-"+a.id}>Notas personales</label><textarea id={"note-"+a.id} name="note" defaultValue={a.personalNotes??""} maxLength={4000}/><button className="secondary">Guardar nota</button>{saved===a.id&&<p className="success" role="status">Nota guardada</p>}</form></article>;})}
  </div>;
}
