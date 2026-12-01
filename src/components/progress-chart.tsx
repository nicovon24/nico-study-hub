"use client";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
export function ProgressChart({data}:{data:{name:string;accuracy:number}[]}){
 if(!data.length)return <p className="muted">No hay respuestas para este período.</p>;
 return <div style={{width:"100%",height:260}}><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid stroke="var(--border)" strokeDasharray="3 3"/><XAxis dataKey="name" tick={{fontSize:11,fill:"var(--muted)"}}/><YAxis domain={[0,100]} tick={{fontSize:11,fill:"var(--muted)"}} unit="%"/><Tooltip contentStyle={{background:"var(--surface)",borderColor:"var(--border)",color:"var(--text)"}} formatter={v=>[String(v)+"%","Exactitud"]}/><Line type="monotone" dataKey="accuracy" stroke="var(--accent)" strokeWidth={3} activeDot={{r:5}}/></LineChart></ResponsiveContainer></div>;
}
