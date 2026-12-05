import {EXAM_TARGET_PERCENT} from "@/features/quiz/results";

export function ResultScore({percent,partial=false}:{percent:number|null;partial?:boolean}){
 return <span className="history-score">{percent===null?<span className="muted">—</span>:<><strong>{percent.toLocaleString("es-AR",{maximumFractionDigits:1})}%</strong>{partial&&<small className="muted">Parcial</small>}</>}</span>;
}
export function ResultVerdict({verdict,exam=false}:{verdict:"passed"|"failed"|null;exam?:boolean}){
 if(!verdict)return <span className="muted">—</span>;
 return <span className={"result-badge "+(verdict==="passed"?"result-pass":"result-fail")} title={exam?`Objetivo orientativo: ${EXAM_TARGET_PERCENT}%`:undefined}>{verdict==="passed"?"Aprobado":"No aprobado"}</span>;
}
