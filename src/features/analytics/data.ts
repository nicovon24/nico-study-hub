import "server-only";
import { db } from "@/lib/db";
import { expireDueSessions } from "@/features/quiz/session";
import { deriveProgress } from "@/features/quiz/progress";
import { summarize } from "./metrics";
import type { Prisma } from "@/generated/prisma/client";
export async function studyStats(userId:string,filters:{module?:string;mode?:string;period?:string;track?:string}={}){
  await expireDueSessions(userId);
  const scope:Prisma.StudySessionWhereInput={userId};
  if(["aws","claude","interviews"].includes(filters.module??""))scope.module=filters.module;
  if(filters.mode==="PRACTICE"||filters.mode==="EXAM"||filters.mode==="REVIEW")scope.mode=filters.mode;
  if(filters.track)scope.trackId=filters.track;
  const days=filters.period==="7"?7:filters.period==="30"?30:0;
  const since=days?new Date(Date.now()-days*86400000):undefined;
  if(since)scope.startedAt={gte:since};
  const completedScope={...scope,status:"COMPLETED" as const};
  const [user,attempts,sessions,progressAttempts]=await Promise.all([
    db().user.findUnique({where:{id:userId},select:{timezone:true}}),
    db().questionAttempt.findMany({where:{userId,session:completedScope},select:{questionId:true,module:true,trackId:true,topic:true,subtopic:true,outcome:true,score:true,answeredAt:true}}),
    db().studySession.findMany({where:scope,orderBy:{startedAt:"desc"},select:{id:true,trackId:true,module:true,mode:true,status:true,startedAt:true,activeSeconds:true,attempts:{select:{score:true}}}}),
    db().questionAttempt.findMany({where:{userId,session:{status:"COMPLETED"},outcome:{not:"SKIPPED"}},select:{questionId:true,outcome:true,answeredAt:true},orderBy:[{answeredAt:"asc"},{id:"asc"}]}),
  ]);
  const eligibleIds=filters.module||filters.track||filters.mode||since?new Set(attempts.map(a=>a.questionId)):null;
  const relevant=deriveProgress(progressAttempts).filter(p=>!eligibleIds||eligibleIds.has(p.questionId));
  const now=new Date();
  const candidate=relevant.filter(p=>p.nextReviewAt&&p.nextReviewAt<=now).sort((a,b)=>Number(b.lastOutcome==="INCORRECT")-Number(a.lastOutcome==="INCORRECT")||a.questionId.localeCompare(b.questionId))[0]??relevant.filter(p=>p.lastOutcome==="INCORRECT").sort((a,b)=>b.incorrectCount-a.incorrectCount||a.questionId.localeCompare(b.questionId))[0];
  const latest = candidate ? await db().questionAttempt.findFirst({where:{userId,questionId:candidate.questionId,session:{status:"COMPLETED"},outcome:{not:"SKIPPED"}},orderBy:{answeredAt:"desc"},select:{module:true,trackId:true,locale:true}}) : null;
  const recommendedModule=latest?.module;
  const metrics=summarize(attempts,sessions.filter(s=>s.status==="COMPLETED"),user?.timezone);
  return {...metrics,sessions,recommendedModule,recommendedTrack:latest?.trackId,recommendedLocale:latest?.locale,recurrentIds:relevant.filter(p=>p.incorrectCount>=2).map(p=>p.questionId),due:relevant.filter(p=>p.nextReviewAt&&p.nextReviewAt<=new Date()).length,recurrent:relevant.filter(p=>p.incorrectCount>=2).length,incorrect:relevant.filter(p=>p.lastOutcome==="INCORRECT").length};
}
