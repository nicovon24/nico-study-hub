type Node={id:string;x:number;y:number;title:string;sub?:string};
type Edge={a:string;b:string;label:string;control:boolean};
export type StudyMap={id:string;title:string;goal:string;nodes:Node[];edges:Edge[];steps:string[];confusion:string;question:string;answer:string;source:string};
export function ReviewMap({map}:{map:StudyMap}){
 const nodes=new Map(map.nodes.map(n=>[n.id,n]));
 const width=Math.max(...map.nodes.map(n=>n.x))+265,height=Math.max(...map.nodes.map(n=>n.y))+100;
 return <details className="card"><summary className="cursor-pointer font-semibold">{map.title}</summary><div className="stack mt-4"><p>{map.goal}</p>
  <div className="table-wrap"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={map.title+": "+map.goal} style={{width:"100%",minWidth:600}}>
    <defs><marker id={"arrow-"+map.id} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7Z" fill="var(--muted)"/></marker></defs>
    {map.edges.map((e,i)=>{const a=nodes.get(e.a),b=nodes.get(e.b);if(!a||!b)return null;return <g key={i}><line x1={a.x+100} y1={a.y+30} x2={b.x+100} y2={b.y+30} stroke="var(--muted)" strokeWidth="2" strokeDasharray={e.control?"5 4":undefined} markerEnd={`url(#arrow-${map.id})`}/>{e.label&&<text x={(a.x+b.x)/2+100} y={(a.y+b.y)/2+19} fontSize="11" textAnchor="middle" fill="var(--muted)">{e.label}</text>}</g>;})}
    {map.nodes.map(n=><g key={n.id}><rect x={n.x} y={n.y} width="210" height="65" rx="8" fill="var(--surface)" stroke="var(--accent)"/><text x={n.x+105} y={n.y+23} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--text)">{n.title}</text><foreignObject x={n.x+8} y={n.y+29} width="194" height="34"><div className="text-center" style={{fontSize:11,color:"var(--muted)"}}>{n.sub}</div></foreignObject></g>)}
  </svg></div>
  <ol className="list-decimal pl-5">{map.steps.map(s=><li key={s}>{s}</li>)}</ol><p><strong>Confusión frecuente:</strong> {map.confusion}</p><details><summary>{map.question}</summary><p>{map.answer}</p></details><p className="muted break-all text-sm">Fuente: {map.source}</p>
 </div></details>;
}
