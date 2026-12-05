export const groupings=["attempt","day","week","month","year"] as const;
export type Grouping=typeof groupings[number];
export type HistorySession={id:string;status:string;endedAt:Date|null;correct:number;total:number};
export function historyPerformance(sessions:HistorySession[],group:Grouping,timezone:string){
 const valid=sessions.filter(s=>s.status==="COMPLETED"&&s.endedAt&&s.total>0).sort((a,b)=>a.endedAt!.getTime()-b.endedAt!.getTime()||a.id.localeCompare(b.id));
 const formatter=new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"});
 const groups=new Map<string,{key:string;label:string;count:number;sum:number}>();
 let sum=0,best=0;
 const round=(n:number)=>Math.floor(n*10+1e-9)/10;
 valid.forEach((s,index)=>{
  const date=formatter.format(s.endedAt!),score=100*s.correct/s.total;
  let key=date,label=date;
  if(group==="attempt"){key=s.id;label=`#${index+1} · ${date}`;}
  if(group==="week"){const monday=new Date(date+"T12:00:00Z");monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);key=monday.toISOString().slice(0,10);label="Semana del "+key;}
  if(group==="month"){key=date.slice(0,7);label=key;}
  if(group==="year"){key=date.slice(0,4);label=key;}
  const row=groups.get(key)??{key,label,count:0,sum:0};
  row.count++;row.sum+=score;groups.set(key,row);sum+=score;best=Math.max(best,score);
 });
 return {count:valid.length,average:valid.length?round(sum/valid.length):null,best:valid.length?round(best):null,points:[...groups.values()].map(({key,label,count,sum})=>({key,label,count,percent:round(sum/count)}))};
}
