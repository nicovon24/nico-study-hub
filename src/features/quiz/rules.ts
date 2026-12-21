import type { Filters, Module, Question } from "./types";

export const studyModes = (module: Module) => module === "claude" ? ["PRACTICE", "REVIEW"] as const : ["PRACTICE", "EXAM", "REVIEW"] as const;

export function exactMatch(correct: string[], selected: string[]) {
  return selected.length === correct.length && new Set(selected).size === selected.length && correct.every(id => selected.includes(id));
}
export function eligibleQuestions(bank: Question[], filters: Filters) {
  return bank.filter(q => q.type !== "flashcard" && q.tracks[filters.track] && (!filters.locale || q.locale === filters.locale) &&
    (!filters.topic || q.topic === filters.topic || q.tracks[filters.track] === filters.topic) &&
    (!filters.subtopic || q.subtopic === filters.subtopic) && (!filters.difficulty || q.difficulty === filters.difficulty));
}
export function shuffle<T>(input: readonly T[]) {
  const values = [...input];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
export function selectQuestions(bank: Question[], filters: Filters, count: number) {
  return [...new Map(shuffle(eligibleQuestions(bank, filters)).map(q => [q.id, q])).values()].slice(0, count);
}

const weights:Record<string,Record<string,number>>={
 "CLF-C02":{"Cloud concepts":24,"Security and compliance":30,"Technology and services":34,"Costs and billing":12},
 "AIF-C01":{"Fundamentals of AI and ML":20,"Fundamentals of generative AI":24,"Applications of foundation models":28,"Responsible AI":14,"Security, compliance and governance":14},
 "SAA-C03":{"Design Secure Architectures":30,"Design Resilient Architectures":26,"Design High-Performing Architectures":24,"Design Cost-Optimized Architectures":20},
};
export function selectExam(bank:Question[],filters:Filters,count:number){
 const pool=selectQuestions(bank,filters,bank.length),target=weights[filters.track];
 if(!target||filters.topic||filters.subtopic)return pool.slice(0,count);
 const picked:Question[]=[],usedGroups=new Set<string>(),counts:Record<string,number>={};
 while(picked.length<count&&pool.length){
  const distinct=pool.filter(q=>!q.scenarioGroup||!usedGroups.has(q.scenarioGroup));
  const choices=distinct.length?distinct:pool;
  const deficit=(q:Question)=>(target[q.tracks[filters.track]]??1)*(picked.length+1)/100-(counts[q.tracks[filters.track]]??0);
  const best=choices.reduce((a,b)=>deficit(b)>deficit(a)?b:a);
  picked.push(best);pool.splice(pool.indexOf(best),1);
  const group=best.tracks[filters.track];counts[group]=(counts[group]??0)+1;
  if(best.scenarioGroup)usedGroups.add(best.scenarioGroup);
 }
 return shuffle(picked);
}
type Progress={questionId:string;lastOutcome:string;incorrectCount:number;nextReviewAt:Date|null};
export function rankReview(bank:Question[],filters:Filters,progress:Progress[],favoriteIds:string[],weakTopics:string[],review:string,count:number,now=new Date()){
 const lookup=new Map(progress.map(p=>[p.questionId,p])),favorites=new Set(favoriteIds),weak=new Set(weakTopics);
 const eligible=eligibleQuestions(bank,filters);
 const rank=(q:Question)=>{
   const p=lookup.get(q.id),due=!!p?.nextReviewAt&&p.nextReviewAt<=now;
   if(p?.lastOutcome==="INCORRECT"&&due)return 0;
   if(due)return 1;
   if((p?.incorrectCount??0)>=2)return 2;
   if(weak.has(q.topic))return 3;
   if(!p)return 4;
   if(p.lastOutcome==="INCORRECT")return 5;
   return 6;
 };
 return [...new Map(eligible.filter(q=>{const p=lookup.get(q.id);return review==="favorites"?favorites.has(q.id):review==="incorrect"?p?.lastOutcome==="INCORRECT":review==="due"?!!p?.nextReviewAt&&p.nextReviewAt<=now:review==="unseen"?!p:review==="weak"?weak.has(q.topic):review==="recurrent"?(p?.incorrectCount??0)>=2:rank(q)<6;}).map(q=>[q.id,q])).values()].sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id)).slice(0,count);
}
