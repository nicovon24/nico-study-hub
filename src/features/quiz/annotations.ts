export type HighlightRange={start:number;end:number};
export type QuestionAnnotations={highlights:HighlightRange[];crossedOut:string[]};
export const EMPTY_ANNOTATIONS:QuestionAnnotations={highlights:[],crossedOut:[]};

function compact(ranges:HighlightRange[]):HighlightRange[]{
 const result:HighlightRange[]=[];
 for(const range of [...ranges].sort((a,b)=>a.start-b.start||a.end-b.end)){
  const last=result.at(-1);
  if(last&&range.start<=last.end)last.end=Math.max(last.end,range.end);
  else result.push({...range});
 }
 return result;
}
export function mergeHighlights(ranges:HighlightRange[],range:HighlightRange){return compact([...ranges,range]);}
export function removeHighlight(ranges:HighlightRange[],range:HighlightRange){return ranges.filter(r=>r.start!==range.start||r.end!==range.end);}

export function normalizeAnnotations(input:unknown,textLength:number,optionIds:string[]):QuestionAnnotations{
 if(!input||typeof input!=="object"||Array.isArray(input))throw new Error("Anotaciones inválidas");
 const {highlights,crossedOut}=input as Record<string,unknown>;
 if(!Array.isArray(highlights)||highlights.length>100||!Array.isArray(crossedOut)||crossedOut.length>optionIds.length)throw new Error("Anotaciones inválidas");
 const valid=highlights.map((r:unknown)=>{
  if(!r||typeof r!=="object"||Array.isArray(r))throw new Error("Resaltado inválido");
  const {start,end}=r as HighlightRange;
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>textLength)throw new Error("Resaltado inválido");
  return {start,end};
 });
 if(crossedOut.some(id=>typeof id!=="string"||!optionIds.includes(id)))throw new Error("Opción descartada inválida");
 return {highlights:compact(valid),crossedOut:[...new Set(crossedOut as string[])]};
}
