"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FocusToggle } from "./quiz-focus";
import { QuizIcon } from "./quiz-icon";
import { PendingButton } from "./pending-button";
import { useRouter } from "next/navigation";
export function QuestionForm({ index, total, mode, type, options, selected, confirmed, deadline, statuses, flagged, currentFlag, action, saveDraft, track, completed, question, feedback, bookmark, abandon }: {
  index:number; total:number; mode:string; type:string; options:{id:string;text:string}[]; selected:string[]; confirmed:boolean; deadline:string|null; statuses:boolean[]; flagged:boolean[]; currentFlag:boolean; action:(data:FormData)=>Promise<void>; saveDraft:(selected:string[])=>Promise<boolean>; track:string; completed:number; question:ReactNode; feedback:ReactNode; bookmark:ReactNode; abandon:ReactNode
}) {
  const [value,setValue]=useState(selected);
  const [saving,setSaving]=useState(false);
  const [draftError,setDraftError]=useState(false);
  const [remaining,setRemaining]=useState<number|null>(null);
  const start=useRef(0);
  const seconds=useRef<HTMLInputElement>(null);
  const confirming=useRef(false);
  const router=useRouter();
  useEffect(()=>{start.current=Date.now();},[]);
  useEffect(()=>{
    if(!deadline)return;
    const tick=()=>{const left=Math.max(0,Math.ceil((new Date(deadline).getTime()-Date.now())/1000));setRemaining(left);if(left===0){clearInterval(interval);router.refresh();}};
    const interval=setInterval(tick,1000);tick();return()=>clearInterval(interval);
  },[deadline,router]);
  async function select(id:string){
    const next=type==="single"?[id]:value.includes(id)?value.filter(v=>v!==id):[...value,id];
    setValue(next);
    if(mode!=="EXAM")return;
    setSaving(true);setDraftError(false);
    try { if(!await saveDraft(next))router.refresh(); }
    catch { setDraftError(true); }
    finally { setSaving(false); }
  }
  return <div className={"quiz-frame"+(mode==="EXAM"?" quiz-exam":"")}>
    <header className="quiz-header">
      <div className="quiz-heading"><h1>Sesión de estudio</h1><span className="muted">{track} · {mode==="EXAM"?"Examen":mode==="REVIEW"?"Repaso":"Práctica"}</span></div>
      {mode!=="EXAM"&&<div className="quiz-position"><strong>Pregunta {index+1} de {total}</strong><span className="muted">{completed} respondidas</span></div>}
      <div className="quiz-toolbar">
        {remaining!==null&&<span className={"quiz-time "+(remaining<60?"danger":"")} aria-label="Tiempo restante">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</span>}
        {bookmark}
        {mode==="EXAM"&&<PendingButton iconOnly form="quiz-answer" type="submit" disabled={saving} name="intent" value="flag" className="quiz-icon" aria-pressed={currentFlag} aria-label={currentFlag?"Quitar marca":"Marcar para revisar"} title={currentFlag?"Quitar marca":"Marcar para revisar"}><QuizIcon name="flag" filled={currentFlag}/></PendingButton>}
        {mode!=="EXAM"&&<FocusToggle/>}
        <details className="quiz-menu"><summary className="quiz-icon" aria-label="Más opciones" title="Más opciones"><QuizIcon name="more"/></summary><div className="quiz-popover">{abandon}</div></details>
      </div>
    </header>
    <div className="progress-track quiz-progress" aria-label="Progreso"><div style={{width:completed/total*100+"%"}}/></div>
    <form id="quiz-answer" action={action} onSubmit={()=>{const now=Date.now(); if(seconds.current) seconds.current.value=String(Math.max(0,Math.floor((now-start.current)/1000)));start.current=now;}} className="quiz-form">
      <div className="quiz-content">
        {mode==="EXAM"&&<div className="exam-question-number">PREGUNTA {String(index+1).padStart(2,"0")}</div>}
        {question}
        <div className="quiz-kind">{type==="multiple"?"Seleccioná todas las correctas":"Seleccioná una respuesta"}</div>
        <fieldset className="quiz-options" disabled={saving}><legend className="sr-only">Opciones de respuesta</legend>{options.map(o=><label className="option" key={o.id}><input type={type==="multiple"?"checkbox":"radio"} name="selected" value={o.id} checked={value.includes(o.id)} disabled={confirmed} onChange={()=>void select(o.id)}/><span className="whitespace-pre-wrap">{o.text}</span></label>)}</fieldset>
        {mode==="EXAM"&&<p className="muted text-xs" aria-live="polite">{saving?"Guardando borrador…":draftError?"No se guardó automáticamente; usá Guardar y siguiente o Guardar y salir.":"Borrador guardado automáticamente"}</p>}
        {feedback}
      </div>
      <input type="hidden" name="seconds" ref={seconds} defaultValue="0"/>
      <footer className="quiz-footer">
        {mode==="EXAM"&&<div className="exam-footer-progress"><strong>Pregunta {index+1} de {total}</strong><span>{completed} respondidas</span></div>}
        <div className="quiz-nav">
          <PendingButton iconOnly name="intent" value="previous" className="quiz-icon" aria-label="Anterior" title="Anterior" disabled={saving||index===0}><QuizIcon name="previous"/></PendingButton>
          {!confirmed&&mode!=="EXAM"&&<PendingButton name="intent" value="confirm" className="button quiz-confirm" disabled={saving||!value.length}>Confirmar respuesta</PendingButton>}
          {mode==="EXAM"?
            <PendingButton name="intent" value="next" className={value.length?"button exam-advance":"secondary exam-advance"} aria-label="Guardar y siguiente" title={value.length?"Guardar y avanzar":"Saltar pregunta"} disabled={saving||index===total-1}>{value.length?"Guardar y avanzar":"Saltar pregunta"}<QuizIcon name="next"/></PendingButton>:
            <PendingButton iconOnly name="intent" value="next" className="quiz-icon quiz-next" aria-label="Siguiente" title="Siguiente" disabled={saving||index===total-1}><QuizIcon name="next"/></PendingButton>}
        </div>
        <div className="quiz-nav">
          <details className="quiz-palette"><summary className="quiz-icon" aria-label="Navegador de preguntas" title="Navegador de preguntas"><QuizIcon name="grid"/></summary><div className="quiz-popover quiz-palette-panel"><h3>Navegación</h3><div className="quiz-grid">{statuses.map((done,i)=><PendingButton type="submit" name="intent" value={"jump:"+i} disabled={saving||i===index} className={i===index?"button":"secondary"} key={i} aria-current={i===index?"step":undefined} aria-label={"Ir a pregunta "+(i+1)+(done?", respondida":"")+(flagged[i]?", marcada":"")}>{i+1}{done?" ✓":""}{flagged[i]?" ⚑":""}</PendingButton>)}</div></div></details>
          {mode==="EXAM"&&<FocusToggle/>}
          <PendingButton iconOnly disabled={saving} name="intent" value="exit" className="quiz-icon" aria-label="Guardar y salir" title="Guardar y salir"><QuizIcon name="exit"/></PendingButton>
          <PendingButton disabled={saving} name="intent" value="finish" className={mode==="EXAM"&&index===total-1?"button quiz-finish":"secondary quiz-finish"} onClick={async e=>{
            e.preventDefault();if(confirming.current)return;
            const button=e.currentTarget,form=button.form;confirming.current=true;
            try{
              const {default:Swal}=await import("sweetalert2");
              const result=await Swal.fire({heightAuto:false,title:"¿Finalizar la sesión?",text:"Las preguntas sin respuesta quedarán omitidas.",icon:"warning",showCancelButton:true,confirmButtonText:"Finalizar examen",cancelButtonText:"Cancelar",focusCancel:true,allowOutsideClick:false,customClass:{popup:"study-confirm-popup"},showClass:{popup:""},hideClass:{popup:""}});
              if(result.isConfirmed&&form?.isConnected&&button.isConnected&&!button.disabled)form.requestSubmit(button);
            }finally{confirming.current=false;}
          }}>Finalizar</PendingButton>
        </div>
      </footer>
    </form>
  </div>;
}
