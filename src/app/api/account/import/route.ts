import { sameOrigin } from "@/lib/same-origin";
import { currentGoogleUser } from "@/lib/access";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { STUDY_COOKIE, browserSubject,validBrowserToken,newBrowserToken } from "@/lib/browser-identity";
import { cleanProgress, importedMissionState, validateProgress } from "@/features/game/state";
import type { Prisma } from "@/generated/prisma/client";
const json=(x:unknown)=>JSON.parse(JSON.stringify(x)) as Prisma.InputJsonValue;
export async function POST(request:Request){
 const user=await currentGoogleUser();
 if(!user)return Response.json({error:"Sesión requerida"},{status:401});
 if(!sameOrigin(request))return Response.json({error:"Origen inválido"},{status:403});
 const jar=await cookies(),token=jar.get(STUDY_COOKIE)?.value;
 if(!validBrowserToken(token))return Response.json({error:"Navegador inválido"},{status:400});
 try{
 const raw=await request.text();if(raw.length>4_000_000)return Response.json({error:"Datos demasiado grandes"},{status:413});
 const body=JSON.parse(raw);if(body.accountId!==user.id||body.confirm!==true)return Response.json({error:"Confirmación requerida"},{status:403});
 // Older backup versions predate the library arrays; preserve compatible data without silently dropping records.
 const backup=body.game;if(backup!==null&&(!backup||backup.version!==1))throw new Error("invalid-backup");
 const game=backup===null?cleanProgress(null):validateProgress({...backup,favorites:backup.favorites??[],architectures:backup.architectures??[]});
 const source=await db().user.upsert({where:{provider_providerSubject:{provider:"browser",providerSubject:browserSubject(token)}},create:{provider:"browser",providerSubject:browserSubject(token)},update:{}});
 await db().$transaction(async tx=>{
 for(const id of [user.id,source.id].sort())await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${id} FOR UPDATE`;
 const prior=await tx.browserImport.findUnique({where:{sourceUserId:source.id}});
 if(prior){if(prior.destinationUserId!==user.id)throw new Error("already-imported");return;}
 await tx.studySession.updateMany({where:{userId:source.id},data:{userId:user.id}});
 const marks=await tx.bookmark.findMany({where:{userId:source.id}});
 await tx.bookmark.createMany({data:marks.map(m=>({...m,userId:user.id})),skipDuplicates:true});
 await tx.bookmark.deleteMany({where:{userId:source.id}});
 await tx.questionProgress.deleteMany({where:{userId:{in:[source.id,user.id]}}});
 const attempts=await tx.questionAttempt.findMany({where:{userId:user.id,outcome:{not:"SKIPPED"}},orderBy:[{answeredAt:"asc"},{id:"asc"}]});
 const progress=new Map<string,{questionId:string;attempts:number;incorrectCount:number;consecutiveCorrect:number;lastOutcome:"CORRECT"|"INCORRECT";lastAttemptAt:Date;nextReviewAt:Date}>();
 for(const a of attempts){
 const p=progress.get(a.questionId),correct=a.outcome==="CORRECT",streak=correct?(p?.consecutiveCorrect??0)+1:0;
 progress.set(a.questionId,{questionId:a.questionId,attempts:(p?.attempts??0)+1,incorrectCount:(p?.incorrectCount??0)+(correct?0:1),consecutiveCorrect:streak,lastOutcome:correct?"CORRECT":"INCORRECT",lastAttemptAt:a.answeredAt,nextReviewAt:new Date(+a.answeredAt+[1,1,3,7,14,30][Math.min(streak,5)]*86400000)});
 }
 await tx.questionProgress.createMany({data:[...progress.values()].map(p=>({...p,userId:user.id}))});
 for(const [missionId,state] of Object.entries(game.missions)){
 const importedCompletion=game.completed.includes(missionId);
 await tx.gameProgress.upsert({where:{userId_missionId:{userId:user.id,missionId}},create:{userId:user.id,missionId,state:json(importedMissionState(missionId,state)),draft:game.drafts[missionId]??"",importedCompletion},update:importedCompletion?{importedCompletion:true,revision:{increment:1}}:{}});
 }
 await tx.gameProfile.upsert({where:{userId:user.id},create:{userId:user.id,lastMission:game.lastWorld,lastByCampaign:json(game.lastByCampaign),skipped:game.skipped,revision:1},update:{revision:{increment:1}}});
 await tx.gameBookmark.createMany({data:game.favorites.map(missionId=>({userId:user.id,missionId})),skipDuplicates:true});
 const currentIds=await tx.savedArchitecture.findMany({where:{userId:user.id},select:{id:true}});
 if(new Set([...currentIds.map(s=>s.id),...game.architectures.map(s=>s.id)]).size>500)throw new Error("library-limit");
 await tx.savedArchitecture.createMany({data:game.architectures.map(s=>({...s,userId:user.id,version:"2.1",createdAt:new Date(s.createdAt),nodes:json(s.nodes)})),skipDuplicates:true});
 await tx.browserImport.create({data:{sourceUserId:source.id,destinationUserId:user.id}});
 },{maxWait:15000,timeout:60000});
 jar.set(STUDY_COOKIE,newBrowserToken(),{httpOnly:true,secure:!!process.env.VERCEL,sameSite:"lax",path:"/",maxAge:60*60*24*365*5});
 return Response.json({ok:true});
 }catch{return Response.json({error:"No se pudo importar. Tus datos locales se conservan."},{status:409});}
}
