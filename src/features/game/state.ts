import "server-only";
import { worlds, blueprints, playableMissions } from "../../../docs/prototypes/red-bird/game-data.js";
import { decodeProgress } from "../../../docs/prototypes/red-bird/progress.js";
import { blueprintEdges, evaluateMission } from "../../../docs/prototypes/red-bird/slots.js";
import { validPlan } from "../../../docs/prototypes/red-bird/library-rules.js";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

type Node = {id:number;kind:string};
const json = (value:unknown) => JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
type MissionState={nodes:Node[];phase:number;eventCursor:number;validated:boolean;passed:boolean;showFailure:boolean;hand:string|null};
type Progress={lastWorld:string;lastByCampaign:Record<string,string>;skipped:boolean;completed:string[];missions:Record<string,MissionState>;drafts:Record<string,string>;favorites:string[];architectures:{id:string;missionId:string;name:string;nodes:Node[];createdAt:string}[]};
export const cleanProgress = (data:unknown) => decodeProgress(JSON.stringify(data),worlds,blueprints) as Progress;
/** Legacy claims are not attempts; recompute the current layout before restoring its event prefix. */
export function importedMissionState(id:string,state:MissionState){
 const b=blueprints[id as keyof typeof blueprints];
 const evaluation=evaluateMission(id,state.nodes,blueprintEdges(id,state.nodes,b.wiring,b.slots).active);
 const events="events" in evaluation?evaluation.events as {passed:boolean}[]:undefined;
 const firstFailed=events?.findIndex(e=>!e.passed)??-1;
 const cursor=events?Math.min(state.eventCursor,firstFailed<0?events.length:firstFailed):0;
 const passed=events?cursor===events.length:state.validated&&evaluation.checks.every(Boolean);
 return {...state,eventCursor:cursor,passed,validated:passed||state.validated&&state.passed===false,showFailure:false};
}
export class Conflict extends Error {}
export class Invalid extends Error {}
export function validateProgress(raw:unknown){
 if(!raw||typeof raw!=="object")throw new Invalid();
 const data=raw as Record<string,unknown>;
 if(data.version!==1||!Array.isArray(data.favorites)||!Array.isArray(data.architectures)||!data.missions||typeof data.missions!=="object"||Array.isArray(data.missions)||!data.drafts||typeof data.drafts!=="object"||Array.isArray(data.drafts))throw new Invalid();
 const clean=cleanProgress(data);
 if(clean.favorites.length!==data.favorites.length||clean.architectures.length!==data.architectures.length||Object.keys(clean.missions).length!==Object.keys(data.missions).length||Object.keys(clean.drafts).length!==Object.keys(data.drafts).length||Object.keys(clean.missions).some(id=>!playableMissions.includes(id)))throw new Invalid();
 return clean;
}

export async function readGame(userId:string,client:Prisma.TransactionClient=db()) {
 // One statement sees a coherent profile, mission and library snapshot even during concurrent writes.
 const [row]=await client.$queryRaw<{profileRevision:number;revisions:Record<string,number>;data:unknown}[]>`
 SELECT COALESCE((SELECT revision FROM "GameProfile" WHERE "userId"=${userId}),0) AS "profileRevision",
 COALESCE((SELECT jsonb_object_agg("missionId",revision) FROM "GameProgress" WHERE "userId"=${userId}),'{}'::jsonb) AS revisions,
 jsonb_build_object(
 'version',1,
 'lastWorld',COALESCE((SELECT "lastMission" FROM "GameProfile" WHERE "userId"=${userId}),'tutorial'),
 'lastByCampaign',COALESCE((SELECT "lastByCampaign" FROM "GameProfile" WHERE "userId"=${userId}),'{}'::jsonb),
 'skipped',COALESCE((SELECT skipped FROM "GameProfile" WHERE "userId"=${userId}),false),
 'completed',COALESCE((SELECT jsonb_agg("missionId" ORDER BY "missionId") FROM "GameProgress" WHERE "userId"=${userId} AND ("completedAt" IS NOT NULL OR "importedCompletion")),'[]'::jsonb),
 'missions',COALESCE((SELECT jsonb_object_agg("missionId",state) FROM "GameProgress" WHERE "userId"=${userId}),'{}'::jsonb),
 'drafts',COALESCE((SELECT jsonb_object_agg("missionId",draft) FROM "GameProgress" WHERE "userId"=${userId}),'{}'::jsonb),
 'favorites',COALESCE((SELECT jsonb_agg("missionId" ORDER BY "createdAt") FROM "GameBookmark" WHERE "userId"=${userId}),'[]'::jsonb),
 'architectures',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',id,'missionId',"missionId",'name',name,'nodes',nodes,'createdAt',to_char("createdAt",'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) ORDER BY "createdAt") FROM "SavedArchitecture" WHERE "userId"=${userId}),'[]'::jsonb)
 ) AS data`;
 return {authenticated:true,accountId:userId,...row};
}
export async function mutateGame(userId:string,body:Record<string,unknown>) {
 return db().$transaction(async tx=>{
 await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
 const missionId=String(body.missionId??"");
 if(body.type==="attempt"){
 const profile=await tx.gameProfile.findUnique({where:{userId}});
 if((profile?.revision??0)!==body.profileRevision)throw new Conflict();
 if(!playableMissions.includes(missionId)||typeof body.requestId!=="string"||body.requestId.length>100)throw new Invalid();
 const existing=await tx.gameAttempt.findUnique({where:{userId_requestId:{userId,requestId:body.requestId}}});
 if(existing)return {...await readGame(userId,tx),result:existing.result};
 const nodes=validPlan(missionId,body.nodes,worlds,blueprints) as Node[]|null;
 if(!nodes)throw new Invalid();
 const old=await tx.gameProgress.findUnique({where:{userId_missionId:{userId,missionId}}});
 const previous=old?.state as {nodes?:Node[];eventCursor?:number}|undefined;
 if((old?.revision??0)!==body.revision)throw new Conflict();
 const index=Number(body.eventIndex);
 const b=blueprints[missionId as keyof typeof blueprints];
 const simulation=evaluateMission(missionId,nodes,blueprintEdges(missionId,nodes,b.wiring,b.slots).active);
 const events="events" in simulation ? simulation.events as {passed:boolean}[] : undefined;
 const cursor=JSON.stringify(previous?.nodes)===JSON.stringify(nodes)?previous?.eventCursor??0:0;
 if(!Number.isInteger(index)||index!==cursor||index<0||(events?index>=events.length:index!==0))throw new Invalid();
 const passed=events?events[index].passed:simulation.checks.every(Boolean);
 const next=events&&passed?index+1:index;
 const complete=events?next===events.length:passed;
 const state={nodes,phase:missionId==="tutorial"?3:1,eventCursor:next,validated:!passed||complete,passed,showFailure:false,hand:null};
 const response={simulation,state,complete};
 await tx.gameProgress.upsert({where:{userId_missionId:{userId,missionId}},create:{userId,missionId,state:json(state),completedAt:complete?new Date():null},update:{state:json(state),revision:{increment:1},completedAt:old?.completedAt??(complete?new Date():null)}});
 await tx.gameProfile.upsert({where:{userId},create:{userId,revision:1},update:{revision:{increment:1}}});
 await tx.gameAttempt.create({data:{userId,missionId,requestId:body.requestId,version:"2.1",nodes:json(nodes),eventIndex:index,passed,result:json(response)}});
 return {...await readGame(userId,tx),result:response};
 }
 if(body.type!=="save")throw new Invalid();
 const data=validateProgress(body.data);
 const profile=await tx.gameProfile.findUnique({where:{userId}});
 if((profile?.revision??0)!==body.profileRevision)throw new Conflict();
 const revisions=body.revisions as Record<string,number>|undefined;
 if(!revisions||typeof revisions!=="object")throw new Invalid();
 const persisted=new Map((await tx.gameProgress.findMany({where:{userId}})).map(p=>[p.missionId,p]));
 for(const [id,state] of Object.entries(data.missions)){
 const old=persisted.get(id);
 const existing=old?.state as Record<string,unknown>|undefined;
 const draft=data.drafts[id]??"";
 if(JSON.stringify(existing?.nodes)===JSON.stringify(state.nodes)&&old?.draft===draft&&existing?.phase===state.phase&&existing?.hand===state.hand&&Number(existing?.eventCursor??0)<=state.eventCursor)continue;
 if((old?.revision??0)!==(revisions[id]??0))throw new Conflict();
 const same=JSON.stringify(existing?.nodes)===JSON.stringify(state.nodes);
 const b=blueprints[id as keyof typeof blueprints];
 const evaluation=evaluateMission(id,state.nodes,blueprintEdges(id,state.nodes,b.wiring,b.slots).active);
 const events="events" in evaluation?evaluation.events as {passed:boolean}[]:undefined;
 const failedAt=events?.findIndex(e=>!e.passed)??-1;
 const prefix=events?(failedAt<0?events.length:failedAt):0;
 const cursor=Math.min(Number(existing?.eventCursor??0),state.eventCursor,prefix);
 const safe={...state,eventCursor:cursor,validated:same&&cursor===existing?.eventCursor?existing?.validated??false:false,passed:same&&cursor===existing?.eventCursor?existing?.passed??false:false,showFailure:false};
 await tx.gameProgress.upsert({where:{userId_missionId:{userId,missionId:id}},create:{userId,missionId:id,state:json(safe),draft},update:{state:json(safe),draft,revision:{increment:1}}});
 }
 await tx.gameProfile.upsert({where:{userId},create:{userId,lastMission:data.lastWorld,lastByCampaign:json(data.lastByCampaign),skipped:data.skipped,revision:1},update:{lastMission:data.lastWorld,lastByCampaign:json(data.lastByCampaign),skipped:data.skipped,revision:{increment:1}}});
 await tx.gameBookmark.deleteMany({where:{userId,missionId:{notIn:data.favorites}}});
 await tx.gameBookmark.createMany({data:data.favorites.map((missionId:string)=>({userId,missionId})),skipDuplicates:true});
 const snapshots=data.architectures as {id:string;missionId:string;name:string;nodes:Node[];createdAt:string}[];
 await tx.savedArchitecture.deleteMany({where:{userId,id:{notIn:snapshots.map(s=>s.id)}}});
 await tx.savedArchitecture.createMany({data:snapshots.map(s=>({...s,createdAt:new Date(s.createdAt),nodes:json(s.nodes),userId,version:"2.1"})),skipDuplicates:true});
 return readGame(userId,tx);
 },{maxWait:15000,timeout:60000});
}
