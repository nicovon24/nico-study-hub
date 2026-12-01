import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { QuestionMedia } from "@/components/question-media";
import { requireUserId } from "@/lib/access";
import { db } from "@/lib/db";
import { itemsOf, submit, expireSession, abandonSession } from "@/features/quiz/session";
import { QuestionForm } from "@/components/question-form";
import { exactMatch } from "@/features/quiz/rules";

export const dynamic="force-dynamic";
export default async function Study({params,searchParams}:{params:Promise<{sessionId:string}>;searchParams:Promise<{i?:string}>}) {
  const userId=await requireUserId();
  const {sessionId}=await params;
  const session=await db().studySession.findFirst({where:{id:sessionId,userId}});
  if(!session)notFound();
  if(session.status!=="ACTIVE")redirect("/history/"+sessionId);
  if(session.deadlineAt&&session.deadlineAt<=new Date()){await expireSession(userId,sessionId);redirect("/history/"+sessionId);}
  const items=itemsOf(session);
  const index=Number((await searchParams).i??0);
  if(!Number.isInteger(index)||index<0||index>=items.length)redirect("/study/"+sessionId+"?i=0");
  const item=items[index],q=item.question;
  const total=items.length;
  const marked=!!await db().bookmark.findUnique({where:{userId_questionId:{userId,questionId:q.id}}});
  async function answer(data:FormData){
    "use server";
    const owner=await requireUserId();
    const intent=String(data.get("intent"));
    const jump=intent.startsWith("jump:")?Number(intent.slice(5)):null;
    if(!["previous","next","confirm","finish","exit","flag"].includes(intent)&&(jump===null||!Number.isInteger(jump)||jump<0||jump>=total))throw new Error("Acción inválida");
    const chosen=data.getAll("selected").map(String);
    const result=await submit(owner,sessionId,index,chosen,Number(data.get("seconds")),intent==="finish",intent==="confirm",intent==="flag");
    if(result==="missing")notFound();
    if(result==="complete")redirect("/history/"+sessionId);
    if(intent==="exit")redirect("/history");
    const next=jump!==null?jump:intent==="next"?Math.min(index+1,total-1):intent==="previous"?Math.max(index-1,0):index;
    redirect("/study/"+sessionId+"?i="+next);
  }
  async function saveDraft(selected: string[]) {
    "use server";
    const owner=await requireUserId();
    const owned=await db().studySession.findFirst({where:{id:sessionId,userId:owner},select:{mode:true}});
    if(!owned||owned.mode!=="EXAM")return false;
    const result=await submit(owner,sessionId,index,selected,0,false,false);
    return result==="active";
  }
  async function toggleBookmark(){
    "use server";
    const owner=await requireUserId();
    const owned=await db().studySession.findFirst({where:{id:sessionId,userId:owner}});
    if(!owned)notFound();
    const id=itemsOf(owned)[index]?.question.id;
    if(!id)notFound();
    const current=await db().bookmark.findUnique({where:{userId_questionId:{userId:owner,questionId:id}}});
    if(current)await db().bookmark.deleteMany({where:{userId:owner,questionId:id}});
    else await db().bookmark.upsert({where:{userId_questionId:{userId:owner,questionId:id}},create:{userId:owner,questionId:id},update:{}});
    revalidatePath("/study/"+sessionId);
  }
  async function abandon(){
    "use server";
    const owner=await requireUserId();
    if(!await abandonSession(owner,sessionId))notFound();
    redirect("/history/"+sessionId);
  }
  const completed=items.filter(i=>i.confirmed||i.selected.length).length;
  const correct=item.confirmed&&exactMatch(q.correct,item.selected);
  return <div className="stack">
    <header className="page-head spread"><div><div className="eyebrow">{session.module} / {session.trackId} · {session.mode}</div><h1>Sesión de estudio</h1><p>Pregunta {index+1} de {items.length} · {completed} respondidas</p></div></header>
    <div className="progress-track" aria-label="Progreso"><div style={{width:completed/items.length*100+"%"}}/></div>
    <section className="card stack">
      <div className="spread"><span className="badge">{q.topic}{q.subtopic?" · "+q.subtopic:""}</span><form action={toggleBookmark}><button className="secondary" aria-pressed={marked}>{marked?"★ Favorita":"☆ Favorita"}</button></form></div>
      <h2 className="whitespace-pre-wrap text-xl">{q.text}</h2><QuestionMedia question={q}/>
      <QuestionForm key={index+":"+String(item.confirmed)} index={index} total={items.length} type={q.type} mode={session.mode} options={item.optionIds.map(id=>q.options.find(o=>o.id===id)!)} selected={item.selected} confirmed={!!item.confirmed} deadline={session.deadlineAt?.toISOString()??null} statuses={items.map(it=>!!it.confirmed||!!it.selected.length)} flagged={items.map(it=>!!it.flagged)} currentFlag={!!item.flagged} action={answer} saveDraft={saveDraft}/>
      {item.confirmed&&session.mode!=="EXAM"&&<div className="card stack" role="status"><h3 className={correct?"success":"danger"}>{correct?"Respuesta correcta":"Respuesta incorrecta"}</h3><p>{q.explanation}</p><p><strong>Correctas:</strong> {q.options.filter(o=>q.correct.includes(o.id)).map(o=>o.text).join(" · ")}</p><p className="muted break-all text-sm">Fuente: {/notion\.(so|site|com)|app\.notion/i.test(q.source)?"Apuntes de estudio (referencia privada)":q.source}</p></div>}
    </section>
    <details className="card no-print"><summary>Abandonar sesión</summary><p className="muted my-3">Se conservarán tus intentos confirmados. El examen no será corregido.</p><form action={abandon}><button className="secondary danger">Confirmar abandono</button></form></details>
  </div>;
}
