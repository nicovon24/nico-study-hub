export const EXAM_TARGET_PERCENT=75;
type Verdict="passed"|"failed"|null;
type Score={percent:number|null;verdict:Verdict};
function percent(correct:number,total:number){return total>0?Math.floor(correct*1000/total)/10:null;}
export function studyResult(mode:string,status:string,correct:number,total:number):Score{
 if(status==="ACTIVE"||total===0)return {percent:null,verdict:null};
 return {percent:percent(correct,total),verdict:mode==="EXAM"&&status==="COMPLETED"?(correct*100>=total*EXAM_TARGET_PERCENT?"passed":"failed"):null};
}
function object(value:unknown):Record<string,unknown>|null{return value!==null&&typeof value==="object"&&!Array.isArray(value)?value as Record<string,unknown>:null;}
function booleanChecks(value:unknown):boolean[]|null{return Array.isArray(value)&&value.every(v=>typeof v==="boolean")?value:null;}
/** An advanced attempt is an event, not the complete mission. Its base validity is scored once. */
export function gameResult(value:unknown,eventIndex:number,passed:boolean):Score&{complete:boolean;event:boolean}{
 const result=object(value),simulation=object(result?.simulation),checks=booleanChecks(simulation?.checks);
 const event=Array.isArray(simulation?.events);
 let evaluated=checks;
 if(event){
  const current=object((simulation!.events as unknown[])[eventIndex]);
  const rules=Array.isArray(current?.checks)?booleanChecks(current.checks.map(c=>object(c)?.passed)):null;
  evaluated=checks?.length&&rules?[checks[0],...rules]:null;
 }
 return {percent:evaluated?percent(evaluated.filter(Boolean).length,evaluated.length):null,verdict:passed?"passed":"failed",complete:result?.complete===true,event};
}
