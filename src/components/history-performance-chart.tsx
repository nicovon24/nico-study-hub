"use client";
import {useState} from "react";
import {ResponsiveContainer,LineChart,Line,XAxis,YAxis,Tooltip,CartesianGrid,ReferenceLine} from "recharts";
import {groupings,type Grouping,type historyPerformance} from "@/features/analytics/history-performance";
import {EXAM_TARGET_PERCENT} from "@/features/quiz/results";
const labels:Record<Grouping,string>={attempt:"Intento",day:"Día",week:"Semana",month:"Mes",year:"Año"};
const percent=(value:number|null)=>value===null?"—":value.toLocaleString("es-AR",{maximumFractionDigits:1})+"%";
export function HistoryPerformanceChart({series,examOnly}:{series:Record<Grouping,ReturnType<typeof historyPerformance>>;examOnly:boolean}){
 const [group,setGroup]=useState<Grouping>("attempt");
 const data=series[group];
 return <section className="card stack history-performance" aria-labelledby="performance-title">
  <div className="spread"><div><h2 id="performance-title">Evolución del rendimiento</h2><p className="muted text-sm">Solo sesiones completadas · promedio por sesión</p></div><div className="history-group" role="group" aria-label="Agrupar rendimiento">{groupings.map(g=><button key={g} type="button" aria-pressed={group===g} onClick={()=>setGroup(g)}>{labels[g]}</button>)}</div></div>
  <div className="history-performance-summary">{[["Promedio",percent(data.average)],["Mejor resultado",percent(data.best)],["Sesiones completadas",String(data.count)]].map(([label,value])=><div key={label}><span className="muted text-sm">{label}</span><strong>{value}</strong></div>)}</div>
  {data.points.length?<><div className="history-chart"><ResponsiveContainer width="100%" height="100%" minWidth={0}><LineChart data={data.points} margin={{top:12,right:16,left:0,bottom:8}}><CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" tick={{fontSize:11,fill:"var(--muted)"}} minTickGap={20}/><YAxis domain={[0,100]} ticks={[0,25,50,75,100]} width={50} tick={{fontSize:11,fill:"var(--muted)"}} unit="%"/><Tooltip contentStyle={{background:"var(--surface)",borderColor:"var(--border)",color:"var(--text)"}} labelStyle={{color:"var(--text)"}} formatter={(v)=>[percent(Number(v)),group==="attempt"?"Resultado":"Promedio"]} labelFormatter={(label,payload)=>`${label} · ${payload?.[0]?.payload?.count??0} sesión(es)`}/>{examOnly&&<ReferenceLine y={EXAM_TARGET_PERCENT} stroke="var(--muted)" strokeDasharray="5 4"/>}<Line type="linear" dataKey="percent" stroke="var(--accent)" strokeWidth={2.5} dot={{r:3}} activeDot={{r:5}} isAnimationActive={false}/></LineChart></ResponsiveContainer></div>{examOnly&&<p className="muted text-sm">Línea de referencia: {EXAM_TARGET_PERCENT}% (objetivo orientativo).</p>}
  <details><summary>Datos del gráfico</summary><ul className="stack">{data.points.map(p=><li key={p.key}>{p.label}: {percent(p.percent)} · {p.count} sesión(es)</li>)}</ul></details></>:<p className="history-empty muted">Todavía no hay sesiones completadas con resultados para estos filtros.</p>}
 </section>;
}
