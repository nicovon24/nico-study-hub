import Link from "next/link";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/access";
import { expireDueSessions } from "@/features/quiz/session";
import { periodStart } from "@/features/analytics/period";
import type { Prisma } from "@/generated/prisma/client";
export default async function History({searchParams}:{searchParams:Promise<{module?:string;mode?:string;period?:string}>}){
  const userId=await requireUserId(),filters=await searchParams;
  await expireDueSessions(userId);
  const where:Prisma.StudySessionWhereInput={userId};
  if(["aws","claude","interviews"].includes(filters.module??""))where.module=filters.module;
  if(filters.mode==="PRACTICE"||filters.mode==="EXAM"||filters.mode==="REVIEW")where.mode=filters.mode;
  const since=periodStart(filters.period);
  if(since)where.startedAt={gte:since};
  const sessions=await db().studySession.findMany({where,orderBy:{startedAt:"desc"},select:{id:true,trackId:true,mode:true,status:true,startedAt:true,_count:{select:{attempts:true}}}});
  return <div className="stack"><header className="page-head"><div className="eyebrow">Tu progreso</div><h1>History</h1><p>Retomá sesiones y consultá todos tus intentos.</p></header>
    <form className="card fields"><div className="field"><label htmlFor="module">Módulo</label><select name="module" id="module" defaultValue={filters.module??""}><option value="">Todos</option><option value="aws">AWS</option><option value="claude">Claude</option><option value="interviews">Interviews</option></select></div><div className="field"><label htmlFor="mode">Modalidad</label><select name="mode" id="mode" defaultValue={filters.mode??""}><option value="">Todas</option><option value="PRACTICE">Práctica</option><option value="EXAM">Examen</option><option value="REVIEW">Repaso</option></select></div><div className="field"><label htmlFor="period">Período</label><select name="period" id="period" defaultValue={filters.period??""}><option value="">Todos</option><option value="7">7 días</option><option value="30">30 días</option></select></div><button className="button self-end">Aplicar filtros</button></form>
    <section className="card table-wrap">{!sessions.length?<p className="muted">No hay sesiones para los filtros seleccionados. Empezá desde AWS, Claude o Interviews.</p>:<table><thead><tr><th>Fecha</th><th>Certificación / perfil</th><th>Modo</th><th>Estado</th><th>Intentos</th><th>Acción</th></tr></thead><tbody>{sessions.map(s=><tr key={s.id}><td>{s.startedAt.toLocaleDateString("es-AR",{timeZone:"America/Argentina/Cordoba"})}</td><td>{s.trackId}</td><td>{s.mode}</td><td>{s.status}</td><td>{s._count.attempts}</td><td><Link prefetch={false} className="secondary" href={s.status==="ACTIVE"?"/study/"+s.id:"/history/"+s.id}>{s.status==="ACTIVE"?"Retomar":"Ver resultados"}</Link></td></tr>)}</tbody></table>}</section></div>;
}
