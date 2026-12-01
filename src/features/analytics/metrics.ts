type Attempt = { questionId:string; outcome:string; score:number; module:string; trackId:string; topic:string; subtopic:string|null; answeredAt:Date };
type Session = {status:string; activeSeconds:number; attempts:{score:number}[]};
export function summarize(attempts: Attempt[], sessions: Session[], timezone="America/Argentina/Cordoba", now=new Date()) {
  const answered=attempts.filter(a=>a.outcome!=="SKIPPED");
  const correct=answered.filter(a=>a.outcome==="CORRECT").length;
  const completed=sessions.filter(s=>s.status==="COMPLETED"&&s.attempts.length);
  const dateKey=(d:Date)=>new Intl.DateTimeFormat("en-CA",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).format(d);
  const days=new Set(answered.map(a=>dateKey(a.answeredAt)));
  const today=dateKey(now); const cursor=new Date(today+"T12:00:00Z");
  if(!days.has(today))cursor.setUTCDate(cursor.getUTCDate()-1);
  let streak=0;
  while(days.has(cursor.toISOString().slice(0,10))){streak++;cursor.setUTCDate(cursor.getUTCDate()-1);}
  function grouped(key:(a:Attempt)=>string){
    const groups=new Map<string,{name:string;total:number;correct:number}>();
    for(const a of answered){const name=key(a),entry=groups.get(name)??{name,total:0,correct:0};entry.total++;if(a.outcome==="CORRECT")entry.correct++;groups.set(name,entry);}
    return [...groups.values()].map(g=>({...g,accuracy:Math.round(100*g.correct/g.total)})).sort((a,b)=>a.name.localeCompare(b.name));
  }
  return {answered:answered.length,unique:new Set(answered.map(a=>a.questionId)).size,correct,accuracy:answered.length?Math.round(100*correct/answered.length):null,
    average:completed.length?Math.round(100*completed.reduce((sum,s)=>sum+s.attempts.reduce((n,a)=>n+a.score,0)/s.attempts.length,0)/completed.length):null,
    seconds:sessions.reduce((n,s)=>n+s.activeSeconds,0),streak,completed:completed.length,
    byTrack:grouped(a=>a.trackId),byTopic:grouped(a=>a.topic),bySubtopic:grouped(a=>a.subtopic?a.topic+" / "+a.subtopic:a.topic),byDay:grouped(a=>dateKey(a.answeredAt)),
  };
}
