"use client";
import {Fragment,useRef,useState} from "react";
import {mergeHighlights,removeHighlight,type HighlightRange} from "@/features/quiz/annotations";
import {QuizIcon} from "./quiz-icon";

function rangeInPrompt(root:HTMLElement):HighlightRange|null{
 const selection=window.getSelection();
 if(!selection||selection.isCollapsed||!selection.rangeCount)return null;
 const range=selection.getRangeAt(0);
 if(!root.contains(range.startContainer)||!root.contains(range.endContainer))return null;
 const before=document.createRange();
 before.selectNodeContents(root);
 before.setEnd(range.startContainer,range.startOffset);
 const start=before.toString().length,end=start+range.toString().length;
 return end>start?{start,end}:null;
}

export function AnnotatedQuestion({text,ranges,change,disabled}:{text:string;ranges:HighlightRange[];change:(ranges:HighlightRange[])=>void;disabled:boolean}){
 const prompt=useRef<HTMLHeadingElement>(null);
 const selection=useRef<HighlightRange|null>(null);
 const suppressClick=useRef(false);
 const [active,setActive]=useState(false);
 function capture(){
  selection.current=prompt.current?rangeInPrompt(prompt.current):null;
  return selection.current;
 }
 function highlight(range:HighlightRange){
  if(disabled||!prompt.current)return;
  let {start,end}=range;
  while(start<end&&/\s/u.test(text[start]))start++;
  while(end>start&&/\s/u.test(text[end-1]))end--;
  if(end<=start||start<0||end>text.length)return;
  const next=mergeHighlights(ranges,{start,end});
  if(next.length>100)return;
  selection.current=null;
  window.getSelection()?.removeAllRanges();
  change(next);
 }
 function toggle(){
  const range=(prompt.current&&rangeInPrompt(prompt.current))||selection.current;
  selection.current=null;
  if(range){highlight(range);return;}
  setActive(v=>!v);
 }
 function remove(range:HighlightRange){
  if(disabled)return;
  selection.current=null;
  change(removeHighlight(ranges,range));
 }
 return <>
  <div className="quiz-annotation-tools">
   <span className="muted text-xs">Anotaciones</span>
   <button type="button" className="quiz-icon annotation-highlight" aria-label="Resaltar texto" title="Seleccioná texto y resaltalo" aria-pressed={active} disabled={disabled} onPointerDown={e=>{capture();e.preventDefault();}} onClick={toggle}><QuizIcon name="highlight"/></button>
   <button type="button" className="quiz-icon" aria-label="Borrar resaltados" title="Borrar todos los resaltados" disabled={disabled||!ranges.length} onClick={()=>{selection.current=null;window.getSelection()?.removeAllRanges();change([]);}}><QuizIcon name="eraser"/></button>
   <span className="quiz-annotation-hint muted text-xs">{active?"Seleccioná el texto que querés resaltar.":"Seleccioná texto y pulsá el resaltador."}</span>
  </div>
  <h2 ref={prompt} className={"quiz-question whitespace-pre-wrap"+(active?" highlight-active":"")} onPointerDown={()=>{suppressClick.current=false;selection.current=null;}} onPointerUp={e=>{
   const range=prompt.current?rangeInPrompt(prompt.current):null;
   if(active&&range&&e.pointerType==="mouse"){suppressClick.current=true;highlight(range);}
  }}>
   {ranges.map((range,index)=><Fragment key={range.start+":"+range.end}>{text.slice(index?ranges[index-1].end:0,range.start)}<mark className="quiz-highlight" role="button" aria-disabled={disabled} tabIndex={disabled?-1:0} aria-label={"Quitar resaltado: "+text.slice(range.start,range.end)} title="Quitar resaltado" onClick={()=>{if(!suppressClick.current&&window.getSelection()?.isCollapsed)remove(range);}} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();remove(range);}}}>{text.slice(range.start,range.end)}</mark></Fragment>)}
   {text.slice(ranges.at(-1)?.end??0)}
  </h2>
 </>;
}
