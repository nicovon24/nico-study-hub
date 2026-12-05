import Link from "next/link";
import { db } from "@/lib/db";
import { requireUserId, currentGoogleUser } from "@/lib/access";
import { expireDueSessions } from "@/features/quiz/session";
import { periodStart } from "@/features/analytics/period";
import { EXAM_TARGET_PERCENT, gameResult, studyResult } from "@/features/quiz/results";
import { DeleteSessionButton } from "@/components/delete-session-button";
import { HistoryPerformanceChart } from "@/components/history-performance-chart";
import { groupings, historyPerformance } from "@/features/analytics/history-performance";
import { ResultScore, ResultVerdict } from "@/components/result-score";
import { worlds } from "../../../../docs/prototypes/red-bird/game-data.js";
import type { Prisma } from "@/generated/prisma/client";

const date=(value:Date)=>value.toLocaleDateString("es-AR",{timeZone:"America/Argentina/Cordoba"});
const catalog=worlds as Record<string,{title:string}>;
const modeLabel:Record<string,string>={PRACTICE:"Práctica",EXAM:"Simulacro",REVIEW:"Repaso"};
const statusLabel:Record<string,string>={ACTIVE:"En curso",COMPLETED:"Completada",ABANDONED:"Abandonada"};
export default async function History({searchParams}:{searchParams:Promise<{module?:string;mode?:string;period?:string;status?:string}>}){
  const userId=await requireUserId(),filters=await searchParams;
  await expireDueSessions(userId);
  const where:Prisma.StudySessionWhereInput={userId};
  if(["aws","claude","interviews"].includes(filters.module??""))where.module=filters.module;
  if(filters.mode==="PRACTICE"||filters.mode==="EXAM"||filters.mode==="REVIEW")where.mode=filters.mode;
  if(filters.status==="ACTIVE"||filters.status==="COMPLETED"||filters.status==="ABANDONED")where.status=filters.status;
  const since=periodStart(filters.period);
  if(since)where.startedAt={gte:since};
  const includeStudy=filters.mode!=="ARCHITECTURE"&&filters.module!=="system";
  const includeGame=(!filters.mode||filters.mode==="ARCHITECTURE")&&(!filters.module||filters.module==="aws"||filters.module==="system");
  const gameWhere:Prisma.GameAttemptWhereInput={userId,...(since?{createdAt:{gte:since}}:{})};
  if(filters.module==="aws")gameWhere.OR=[{missionId:"aws"},{missionId:{startsWith:"aws-"}}];
  if(filters.module==="system")gameWhere.OR=[{missionId:"system"},{missionId:{startsWith:"sd-"}}];
  const account=await currentGoogleUser();
  const [sessions,gameAttempts,user]=await Promise.all([
    includeStudy?db().studySession.findMany({where,orderBy:{startedAt:"desc"},select:{id:true,trackId:true,mode:true,status:true,startedAt:true,endedAt:true,attempts:{select:{outcome:true}}}}):[],
    includeGame&&account?db().gameAttempt.findMany({where:gameWhere,orderBy:{createdAt:"desc"},select:{id:true,missionId:true,eventIndex:true,passed:true,result:true,createdAt:true}}):[],
    db().user.findUnique({where:{id:userId},select:{timezone:true}}),
  ]);
  const performanceSessions=sessions.map(s=>({id:s.id,status:s.status,endedAt:s.endedAt,correct:s.attempts.filter(a=>a.outcome==="CORRECT").length,total:s.attempts.length}));
  const series=Object.fromEntries(groupings.map(g=>[g,historyPerformance(performanceSessions,g,user?.timezone??"America/Argentina/Cordoba")])) as Record<typeof groupings[number],ReturnType<typeof historyPerformance>>;
  return <div className="stack"><header className="page-head"><div className="eyebrow">Tu progreso</div><h1>History</h1><p>Retomá sesiones y consultá tus resultados. El objetivo de los simulacros es orientativo: {EXAM_TARGET_PERCENT}% de respuestas correctas, no una nota oficial de certificación.</p></header>
    <form className="card fields"><div className="field"><label htmlFor="module">Módulo</label><select name="module" id="module" defaultValue={filters.module??""}><option value="">Todos</option><option value="aws">AWS</option><option value="system">System Design (arquitectura)</option><option value="claude">Claude</option><option value="interviews">Interviews</option></select></div><div className="field"><label htmlFor="mode">Modalidad</label><select name="mode" id="mode" defaultValue={filters.mode??""}><option value="">Todas</option><option value="PRACTICE">Práctica</option><option value="EXAM">Simulacro de examen</option><option value="REVIEW">Repaso</option><option value="ARCHITECTURE">Simulación de arquitectura</option></select></div><div className="field"><label htmlFor="period">Período</label><select name="period" id="period" defaultValue={filters.period??""}><option value="">Todos</option><option value="7">7 días</option><option value="30">30 días</option></select></div><div className="field"><label htmlFor="status">Estado de estudio</label><select name="status" id="status" defaultValue={filters.status??""}><option value="">Todos</option><option value="COMPLETED">Completadas</option><option value="ACTIVE">En curso</option><option value="ABANDONED">Abandonadas</option></select></div><button className="button self-end">Aplicar filtros</button></form>
    {includeStudy&&<section className="card table-wrap stack"><h2>Sesiones de estudio</h2>{!sessions.length?<p className="muted">No hay sesiones para los filtros seleccionados. Empezá desde AWS, Claude o Interviews.</p>:<table><thead><tr><th>Fecha</th><th>Certificación / perfil</th><th>Modo</th><th>Estado</th><th>Resultado</th><th>Veredicto</th><th>Acción</th></tr></thead><tbody>{sessions.map(s=>{const score=studyResult(s.mode,s.status,s.attempts.filter(a=>a.outcome==="CORRECT").length,s.attempts.length);return <tr key={s.id}><td>{date(s.startedAt)}</td><td>{s.trackId}</td><td>{modeLabel[s.mode]}</td><td>{statusLabel[s.status]}</td><td><ResultScore percent={score.percent} partial={s.status==="ABANDONED"}/><small className="muted history-attempts">{s.attempts.length} intentos</small></td><td><ResultVerdict verdict={score.verdict} exam/></td><td><div className="history-actions"><Link prefetch={false} className="secondary" href={s.status==="ACTIVE"?"/study/"+s.id:"/history/"+s.id}>{s.status==="ACTIVE"?"Retomar":"Ver resultados"}</Link>{s.status==="ABANDONED"&&<DeleteSessionButton sessionId={s.id}/>}</div></td></tr>;})}</tbody></table>}</section>}
    {includeStudy&&<HistoryPerformanceChart series={series} examOnly={filters.mode==="EXAM"}/>}
    {includeGame&&<section className="card table-wrap stack"><h2>Simulaciones de arquitectura</h2><p className="muted">Porcentaje de requisitos evaluados que cumpliste en cada intento. Un evento aprobado no implica que toda la misión esté completa.</p>{!gameAttempts.length?<p className="muted">{account?"No hay simulaciones registradas para estos filtros.":"Conectá Google para registrar tus próximas simulaciones en el historial."}</p>:<table><thead><tr><th>Fecha</th><th>Misión</th><th>Evaluación</th><th>Resultado</th><th>Veredicto</th></tr></thead><tbody>{gameAttempts.map(a=>{const score=gameResult(a.result,a.eventIndex,a.passed);return <tr key={a.id}><td>{date(a.createdAt)}</td><td>{catalog[a.missionId]?.title??a.missionId}</td><td>{score.event?`Evento ${a.eventIndex+1}`:"Validación"}{score.complete&&<small className="history-attempts success">Misión completada</small>}</td><td><ResultScore percent={score.percent}/></td><td><ResultVerdict verdict={score.verdict}/></td></tr>;})}</tbody></table>}</section>}
    {!includeStudy&&!includeGame&&<p className="card muted">No hay resultados para esta combinación de filtros.</p>}</div>;
}
