"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { QuizIcon } from "./quiz-icon";

const FocusContext=createContext({focused:false,toggle:()=>{}});
export function QuizFocus({children}:{children:ReactNode}){
 const [focused,setFocused]=useState(false);
 const native=useRef(false);
 const active=useRef(false);
 useEffect(()=>{
  function changed(){
   if(native.current&&!document.fullscreenElement){native.current=false;setFocused(false);}
  }
  function escape(e:KeyboardEvent){if(e.key==="Escape"&&!document.fullscreenElement)setFocused(false);}
  document.addEventListener("fullscreenchange",changed);
  document.addEventListener("keydown",escape);
  active.current=true;
  return ()=>{
   active.current=false;
   document.removeEventListener("fullscreenchange",changed);
   document.removeEventListener("keydown",escape);
   if(native.current&&document.fullscreenElement)void document.exitFullscreen().catch(()=>{});
  };
 },[]);
 async function toggle(){
  if(focused){
   setFocused(false);
   if(native.current&&document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
   native.current=false;
   return;
  }
  setFocused(true);
  if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
   try{
    await document.documentElement.requestFullscreen();
    if(!active.current){await document.exitFullscreen().catch(()=>{});return;}
    native.current=!!document.fullscreenElement;
   }catch{/* CSS focus view remains available. */}
  }
 }
 return <FocusContext.Provider value={{focused,toggle:()=>void toggle()}}><div className="quiz-shell" data-focus={focused}>{children}</div></FocusContext.Provider>;
}
export function FocusToggle(){
 const {focused,toggle}=useContext(FocusContext);
 const label=focused?"Salir de pantalla completa":"Pantalla completa";
 return <button type="button" className="quiz-icon" aria-label={label} title={label} aria-pressed={focused} onClick={toggle}><QuizIcon name={focused?"collapse":"expand"}/></button>;
}
