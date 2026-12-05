type Answer = {questionId:string;outcome:string;answeredAt:Date};
type Progress = {questionId:string;lastOutcome:string;incorrectCount:number;consecutiveCorrect:number;nextReviewAt:Date};
export function deriveProgress(attempts:Answer[]):Progress[]{
 const rows=new Map<string,Progress>();
 for(const a of [...attempts].sort((a,b)=>a.answeredAt.getTime()-b.answeredAt.getTime())){
  if(a.outcome==="SKIPPED")continue;
  const prior=rows.get(a.questionId);
  const consecutiveCorrect=a.outcome==="CORRECT"?(prior?.consecutiveCorrect??0)+1:0;
  const days=[1,1,3,7,14,30][Math.min(consecutiveCorrect,5)];
  rows.set(a.questionId,{questionId:a.questionId,lastOutcome:a.outcome,incorrectCount:(prior?.incorrectCount??0)+Number(a.outcome==="INCORRECT"),consecutiveCorrect,nextReviewAt:new Date(a.answeredAt.getTime()+days*86400000)});
 }
 return [...rows.values()];
}
