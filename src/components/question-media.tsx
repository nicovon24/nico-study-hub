import type { Question } from "@/features/quiz/types";
export function QuestionMedia({question}:{question:Pick<Question,"codeSnippet"|"diagram">}){
 return <>
 {question.codeSnippet&&<pre className="overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 text-sm"><code>{question.codeSnippet.text}</code></pre>}
 {question.diagram&&<figure className="card table-wrap"><svg role="img" aria-label={question.diagram.alt} viewBox={`0 0 ${question.diagram.nodes.length*153} 100`} style={{width:"100%",minWidth:500}}>{question.diagram.nodes.map((name,i)=><g key={i}><rect x={i*153+5} y={25} width={120} height={48} rx={8} fill="var(--surface)" stroke="var(--accent)"/><text x={i*153+65} y={54} textAnchor="middle" fontSize="13" fill="var(--text)">{name}</text>{i<question.diagram!.nodes.length-1&&<path d={`M${i*153+125} 49 h27 m-7 -5 l7 5 -7 5`} stroke="var(--muted)" fill="none" strokeWidth="1.8"/>}</g>)}</svg><figcaption className="muted text-sm">{question.diagram.alt}</figcaption></figure>}
 </>;
}
