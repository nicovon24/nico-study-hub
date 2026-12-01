"use client";
import { useEffect, useRef, useState } from "react";
import { PendingButton } from "./pending-button";
import { useRouter } from "next/navigation";
export function QuestionForm({ index, total, mode, type, options, selected, confirmed, deadline, statuses, flagged, currentFlag, action, saveDraft }: {
  index:number; total:number; mode:string; type:string; options:{id:string;text:string}[]; selected:string[]; confirmed:boolean; deadline:string|null; statuses:boolean[]; flagged:boolean[]; currentFlag:boolean; action:(data:FormData)=>Promise<void>; saveDraft:(selected:string[])=>Promise<boolean>
}) {
  const [value,setValue]=useState(selected);
  const [saving,setSaving]=useState(false);
  const [draftError,setDraftError]=useState(false);
  const [remaining,setRemaining]=useState<number|null>(null);
  const start=useRef(0);
  const seconds=useRef<HTMLInputElement>(null);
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
  return <form action={action} onSubmit={()=>{const now=Date.now(); if(seconds.current) seconds.current.value=String(Math.max(0,Math.floor((now-start.current)/1000)));start.current=now;}} className="stack">
    <div className="spread"><span className="badge">{type==="multiple"?"Seleccioná todas las correctas":"Seleccioná una respuesta"}</span>{remaining!==null&&<span className={remaining<60?"danger":"muted"} aria-label="Tiempo restante">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</span>}</div>
    <fieldset className="stack" disabled={saving}><legend className="sr-only">Opciones de respuesta</legend>{options.map(o=><label className="option" key={o.id}><input type={type==="multiple"?"checkbox":"radio"} name="selected" value={o.id} checked={value.includes(o.id)} disabled={confirmed} onChange={()=>void select(o.id)}/><span className="whitespace-pre-wrap">{o.text}</span></label>)}</fieldset>
    {mode==="EXAM"&&<p className="muted text-sm" aria-live="polite">{saving?"Guardando borrador…":draftError?"No se guardó automáticamente; usá Guardar y siguiente o Guardar y salir.":"Borrador guardado automáticamente"}</p>}
    <input type="hidden" name="seconds" ref={seconds} defaultValue="0"/>
    <div className="spread"><div className="row">
      <PendingButton name="intent" value="previous" className="secondary" disabled={saving||index===0}>← Anterior</PendingButton>
      {!confirmed&&mode!=="EXAM"&&<PendingButton name="intent" value="confirm" className="button" disabled={saving||!value.length}>Confirmar respuesta</PendingButton>}
      <PendingButton name="intent" value="next" className={mode==="EXAM"||confirmed?"button":"secondary"} disabled={saving||index===total-1}>{mode==="EXAM"?"Guardar y siguiente":"Siguiente"} →</PendingButton>
    </div>{mode==="EXAM"&&<PendingButton disabled={saving} name="intent" value="flag" className="secondary" aria-pressed={currentFlag}>{currentFlag?"Quitar marca":"Marcar para revisar"}</PendingButton>}<PendingButton disabled={saving} name="intent" value="exit" className="secondary">Guardar y salir</PendingButton><PendingButton disabled={saving} name="intent" value="finish" className="secondary" onClick={e=>{if(!window.confirm("¿Finalizar la sesión? Las preguntas sin respuesta quedarán omitidas."))e.preventDefault();}}>Finalizar</PendingButton></div>
    <div className="mt-4"><h3 className="mb-2">Navegación</h3><div className="row">{statuses.map((done,i)=><PendingButton type="submit" name="intent" value={"jump:"+i} disabled={saving||i===index} className={i===index?"button":"secondary"} key={i} aria-label={"Ir a pregunta "+(i+1)}>{i+1}{done?" ✓":""}{flagged[i]?" ⚑":""}</PendingButton>)}</div></div>
  </form>;
}
