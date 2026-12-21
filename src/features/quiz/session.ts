import "server-only";
import { db } from "@/lib/db";
import type { Prisma, StudySession } from "@/generated/prisma/client";
import { bankFor } from "./catalog";
import { exactMatch, selectQuestions, selectExam, rankReview, shuffle, studyModes } from "./rules";
import { deriveProgress } from "./progress";
import { normalizeAnnotations } from "./annotations";
import { tracks, type Module, type Filters, type SessionItem } from "./types";

export function itemsOf(session: StudySession): SessionItem[] {
  return session.items as unknown as SessionItem[];
}
const json = (items: SessionItem[]) => items as unknown as Prisma.InputJsonValue;
const validModes = ["PRACTICE", "EXAM", "REVIEW"] as const;
type Mode = typeof validModes[number];
export async function startSession(userId: string, module: Module, filters: Filters, count: number, mode: Mode, review: string) {
  if (!Object.hasOwn(tracks, module) || !Object.hasOwn(tracks[module], filters.track) || !validModes.includes(mode) || !studyModes(module).some(allowed => allowed === mode) || !Number.isInteger(count) || count < 1 || count > 100) throw new Error("Configuración inválida");
  const source = await bankFor(module);
  const bank = module==="claude"?source.map(q=>({...q,topic:q.tracks[filters.track]??q.topic})):source;
  let selected;
  if (mode === "REVIEW") {
    const [marks,progress,attempts]=await Promise.all([
      db().bookmark.findMany({where:{userId}}),
      db().questionAttempt.findMany({where:{userId,session:{status:"COMPLETED"},outcome:{not:"SKIPPED"}},select:{questionId:true,outcome:true,answeredAt:true},orderBy:[{answeredAt:"asc"},{id:"asc"}]}),
      db().questionAttempt.groupBy({by:["topic","outcome"],where:{userId,module,session:{status:"COMPLETED"},outcome:{not:"SKIPPED"}},_count:{_all:true}}),
    ]);
    const topics=new Map<string,{total:number;correct:number}>();
    for(const a of attempts){const t=topics.get(a.topic)??{total:0,correct:0};t.total+=a._count._all;if(a.outcome==="CORRECT")t.correct+=a._count._all;topics.set(a.topic,t);}
    const weak=[...topics].filter(([,t])=>t.total>=3&&t.correct/t.total<.7).map(([topic])=>topic);
    selected=rankReview(bank,filters,deriveProgress(progress),marks.map(m=>m.questionId),weak,review,count);
  } else selected=mode==="EXAM"?selectExam(bank,filters,count):selectQuestions(bank,filters,count);
  if (!selected.length) return null;
  const items = selected.map(question => ({ question, optionIds: shuffle(question.options.map(o => o.id)), selected: [], seconds: 0 }));
  return db().studySession.create({ data: { userId, module, trackId: filters.track, mode, filters, items: json(items), deadlineAt: mode === "EXAM" ? new Date(Date.now() + selected.length * 90_000) : null } });
}

async function saveAttempt(tx: Prisma.TransactionClient, session: StudySession, item: SessionItem) {
  const q = item.question;
  const outcome = item.selected.length === 0 ? "SKIPPED" : exactMatch(q.correct, item.selected) ? "CORRECT" : "INCORRECT";
  await tx.questionAttempt.create({ data: {
    userId: session.userId, sessionId: session.id, questionId: q.id, questionVersion: q.version, locale: q.locale,
    module: session.module, trackId: session.trackId, topic: q.topic, subtopic: q.subtopic, difficulty: q.difficulty, type: q.type,
    selectedOptionIds: item.selected, outcome, score: outcome === "CORRECT" ? 1 : 0, responseSeconds: item.seconds,
    feedback: q.explanation, snapshot: q as unknown as Prisma.InputJsonValue,
  } });

}
async function lockedSession(tx: Prisma.TransactionClient, userId: string, sessionId: string) {
  await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
  await tx.$queryRaw`SELECT id FROM "StudySession" WHERE id = ${sessionId} AND "userId" = ${userId} FOR UPDATE`;
  return tx.studySession.findFirst({ where: { id: sessionId, userId } });
}
async function close(tx: Prisma.TransactionClient, session: StudySession, items: SessionItem[]) {
  for (const item of items) {
    if (!item.confirmed) {
      await saveAttempt(tx, session, item);
      item.confirmed = true;
    }
  }
  await tx.studySession.update({ where: { id: session.id }, data: { status: "COMPLETED", endedAt: new Date(), items: json(items), activeSeconds: items.reduce((sum,i)=>sum+i.seconds,0) } });
}
export async function submit(userId: string, sessionId: string, index: number, selected: string[], seconds: number, finish: boolean, confirm: boolean, flag: boolean = false, annotations?:unknown) {
  return db().$transaction(async tx => {
    const session = await lockedSession(tx, userId, sessionId);
    if (!session) return "missing";
    if (session.status !== "ACTIVE") return "complete";
    const items = itemsOf(session);
    if (session.deadlineAt && session.deadlineAt <= new Date()) {
      await close(tx, session, items);
      return "complete";
    }
    const item = items[index];
    if (!item || !Number.isFinite(seconds)) throw new Error("Pregunta inválida");
    if (new Set(selected).size !== selected.length || selected.some(id => !item.optionIds.includes(id)) || (item.question.type === "single" && selected.length > 1)) throw new Error("Respuesta inválida");
    if(annotations!==undefined)item.annotations=normalizeAnnotations(annotations,item.question.text.length,item.optionIds);
    if (!item.confirmed) {
      item.selected = selected;
      item.seconds = Math.min(3600, item.seconds + Math.max(0, Math.floor(seconds)));
      if (session.mode !== "EXAM" && confirm && selected.length > 0) {
        await saveAttempt(tx, session, item);
        item.confirmed = true;
      }
    }
    if (flag) item.flagged=!item.flagged;
    if (finish) {
      await close(tx, session, items);
      return "complete";
    }
    await tx.studySession.update({ where: { id: session.id }, data: { items: json(items), activeSeconds: items.reduce((sum,i)=>sum+i.seconds,0) } });
    return "active";
  }, { timeout: 120000, maxWait: 15000 });
}
export async function expireSession(userId: string, sessionId: string) {
  return db().$transaction(async tx => {
    const session = await lockedSession(tx, userId, sessionId);
    if (session?.status === "ACTIVE" && session.deadlineAt && session.deadlineAt <= new Date()) await close(tx, session, itemsOf(session));
  }, { timeout: 120000, maxWait: 15000 });
}

export async function expireDueSessions(userId:string){
  const due=await db().studySession.findMany({where:{userId,status:"ACTIVE",deadlineAt:{lte:new Date()}},select:{id:true}});
  for(const session of due)await expireSession(userId,session.id);
}

export async function abandonSession(userId:string,sessionId:string){
 return db().$transaction(async tx=>{
  const session=await lockedSession(tx,userId,sessionId);
  if(!session)return false;
  if(session.status==="ACTIVE")await tx.studySession.update({where:{id:sessionId},data:{status:"ABANDONED",endedAt:new Date()}});
  return true;
 },{maxWait:15000});
}


export async function deleteAbandonedSession(userId:string,sessionId:string){
 return db().$transaction(async tx=>{
  const session=await lockedSession(tx,userId,sessionId);
  if(session?.status!=="ABANDONED")return false;
  await tx.questionAttempt.deleteMany({where:{userId,sessionId}});
  const result=await tx.studySession.deleteMany({where:{id:sessionId,userId,status:"ABANDONED"}});
  if(result.count!==1)throw new Error("No se pudo eliminar la sesión");
  return true;
 },{maxWait:15000});
}


export async function saveSessionAnnotations(userId:string,sessionId:string,index:number,annotations:unknown){
 return db().$transaction(async tx=>{
  const session=await lockedSession(tx,userId,sessionId);
  if(!session||session.status!=="ACTIVE"||(session.deadlineAt&&session.deadlineAt<=new Date()))return false;
  const items=itemsOf(session),item=items[index];
  if(!Number.isInteger(index)||index<0||!item)return false;
  item.annotations=normalizeAnnotations(annotations,item.question.text.length,item.optionIds);
  await tx.studySession.update({where:{id:sessionId},data:{items:json(items)}});
  return true;
 },{timeout:120000,maxWait:15000});
}
