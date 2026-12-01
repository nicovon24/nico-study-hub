export function Metrics({stats}:{stats:{answered:number;unique:number;accuracy:number|null;average:number|null;seconds:number;streak:number}}){
 const values=[["Respondidas",stats.answered],["Preguntas únicas",stats.unique],["Exactitud",stats.accuracy===null?"—":stats.accuracy+"%"],["Puntuación promedio",stats.average===null?"—":stats.average+"%"],["Tiempo de estudio",Math.floor(stats.seconds/60)+" min"],["Racha diaria",stats.streak+" días"]];
 return <div className="cards">{values.map(([label,value])=><div className="card" key={label}><div className="muted text-sm font-medium">{label}</div><div className="metric">{value}</div></div>)}</div>;
}
