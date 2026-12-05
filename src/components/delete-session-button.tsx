"use client";
import { useState } from "react";
import { deleteHistorySession } from "@/app/(study)/history/actions";

export function DeleteSessionButton({sessionId}:{sessionId:string}){
 const [busy,setBusy]=useState(false);
 async function remove(){
  setBusy(true);
  try{
   const {default:Swal}=await import("sweetalert2");
   const result=await Swal.fire({title:"¿Eliminar sesión abandonada?",text:"Se eliminarán esta sesión, sus respuestas y notas. No se puede deshacer. Tus favoritos y otras sesiones se conservarán.",icon:"warning",showCancelButton:true,confirmButtonText:"Eliminar sesión",cancelButtonText:"Cancelar",focusCancel:true,allowOutsideClick:false,heightAuto:false,customClass:{popup:"study-confirm-popup history-delete-confirm"}});
   if(!result.isConfirmed)return;
   let success=false;
   try{success=await deleteHistorySession(sessionId);}catch{}
   await Swal.fire({toast:true,position:"top-end",icon:success?"success":"error",title:success?"Sesión eliminada":"No se pudo eliminar la sesión",showConfirmButton:false,timer:3500,timerProgressBar:true,customClass:{popup:"study-confirm-popup"}});
  }finally{setBusy(false);}
 }
 return <button type="button" className="secondary history-delete" title="Eliminar sesión abandonada" aria-label="Eliminar sesión abandonada" disabled={busy} aria-busy={busy} onClick={remove}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M5 6l1 14h12l1-14M10 10v6m4-6v6"/></svg></button>;
}
