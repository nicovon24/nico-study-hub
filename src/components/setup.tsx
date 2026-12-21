"use client";
import { PendingButton } from "./pending-button";
import { useState } from "react";

type Meta = { id: string; locale: string; tracks: Record<string,string>; topic:string; subtopic:string|null; difficulty:string|null };
export function Setup({ module, trackLabels, questions, action, initialReview, initialTrack, initialLocale, allowExam=true }: { module:string; trackLabels:Record<string,string>; questions:Meta[]; action:(data:FormData)=>Promise<void>; initialReview?:string; initialTrack?:string; initialLocale?:string; allowExam?:boolean }) {
  const [track,setTrack]=useState(initialTrack&&Object.hasOwn(trackLabels,initialTrack)?initialTrack:Object.keys(trackLabels)[0]);
  const [locale,setLocale]=useState(initialLocale==="es"?"es":"en");
  const [topic,setTopic]=useState("");
  const [subtopic,setSubtopic]=useState("");
  const [difficulty,setDifficulty]=useState("");
  const [mode,setMode]=useState(initialReview?"REVIEW":"PRACTICE");
  const scope=questions.filter(q=>q.tracks[track]);
  const locales=[...new Set(scope.map(q=>q.locale))];
  const byLocale=scope.filter(q=>q.locale===locale);
  const topicOf=(q:Meta)=>module==="claude"?q.tracks[track]:q.topic;
  const topics=[...new Set(byLocale.map(topicOf))].sort();
  const byTopic=byLocale.filter(q=>!topic||topicOf(q)===topic);
  const subs=[...new Set(byTopic.flatMap(q=>q.subtopic?[q.subtopic]:[]))].sort();
  const levels=[...new Set(byTopic.flatMap(q=>q.difficulty?[q.difficulty]:[]))];
  const available=new Set(byTopic.filter(q=>(!subtopic||q.subtopic===subtopic)&&(!difficulty||q.difficulty===difficulty)).map(q=>q.id)).size;
  return <form action={action} className="stack">
    <input type="hidden" name="module" value={module}/>
    <div className="fields">
      <div className="field"><label htmlFor="track">Certificación / perfil</label><select id="track" name="track" value={track} onChange={e=>{setTrack(e.target.value);setLocale("en");setTopic("");setSubtopic("");setDifficulty("");}}>{Object.entries(trackLabels).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></div>
      <div className="field"><label htmlFor="locale">Idioma</label><select id="locale" name="locale" value={locale} onChange={e=>{setLocale(e.target.value);setTopic("");setSubtopic("");setDifficulty("");}}>{locales.length?locales.map(v=><option value={v} key={v}>{v==="en"?"English":"Español (banco histórico)"}</option>):<option value="en">Sin contenido</option>}</select></div>
      <div className="field"><label htmlFor="topic">Tema</label><select id="topic" name="topic" value={topic} onChange={e=>{setTopic(e.target.value);setSubtopic("");setDifficulty("");}}><option value="">Todos</option>{topics.map(t=><option key={t}>{t}</option>)}</select></div>
      <div className="field"><label htmlFor="subtopic">Subtema</label><select id="subtopic" name="subtopic" value={subtopic} onChange={e=>setSubtopic(e.target.value)}><option value="">Todos</option>{subs.map(t=><option key={t}>{t}</option>)}</select></div>
      <div className="field"><label htmlFor="difficulty">Dificultad</label><select id="difficulty" name="difficulty" value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="">Todas</option>{levels.map(t=><option key={t}>{t}</option>)}</select></div>
      <div className="field"><label htmlFor="mode">Modo</label><select id="mode" name="mode" value={mode} onChange={e=>setMode(e.target.value)}><option value="PRACTICE">Práctica</option>{allowExam&&<option value="EXAM">Examen</option>}<option value="REVIEW">Repaso</option></select></div>
      {mode==="REVIEW"&&<div className="field"><label htmlFor="review">Repasar</label><select id="review" name="review" defaultValue={initialReview??"recommended"}><option value="recommended">Recomendado</option><option value="incorrect">Incorrectas</option><option value="weak">Temas débiles</option><option value="recurrent">Errores recurrentes</option><option value="favorites">Favoritas</option><option value="due">Vencidas</option><option value="unseen">Sin practicar</option></select></div>}
      <div className="field"><label htmlFor="count">Cantidad</label><input type="number" id="count" name="count" min={1} max={Math.max(1,Math.min(100,available))} defaultValue={Math.min(10,available||1)} required/></div>
    </div>
    <div className="spread"><span className="muted" aria-live="polite">{available} preguntas disponibles {mode==="REVIEW"?"antes del filtro de repaso":""}</span><PendingButton type="submit" className="button" disabled={!available}>Iniciar sesión de estudio →</PendingButton></div>
  </form>;
}
