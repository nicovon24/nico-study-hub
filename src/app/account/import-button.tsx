"use client";
import { useState } from "react";
export function ImportButton({accountId,sessions}:{accountId:string;sessions:number}){
 const [status,setStatus]=useState(""),[pending,setPending]=useState(false);
 async function run(){
 let game=null;let original:string|null=null;
 try{original=localStorage.getItem("red-bird-lab:v1");game=JSON.parse(original??"null");}catch{setStatus("No pudimos leer el avance local.");return;}
 const diagrams=Object.keys(game?.missions??{}).length;
 if(!confirm(`Importar ${sessions} sesiones de examen y ${diagrams} misiones de este navegador a tu cuenta? Se conservarán los datos existentes de la cuenta.`))return;
 setPending(true);
 try{
 const response=await fetch("/api/account/import",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({accountId,confirm:true,game})});
 if(!response.ok)throw new Error();
 if(localStorage.getItem("red-bird-lab:v1")===original)localStorage.removeItem("red-bird-lab:v1");setStatus("Importación completada. Ya podés continuar desde tu cuenta.");
 }catch{setStatus("No se pudo confirmar la importación. Tus datos locales se conservaron.");}finally{setPending(false);}
 }
 return <div className="stack"><button className="button" disabled={pending} onClick={run}>{pending?"Importando…":"Importar avances del navegador"}</button><p role="status">{status}</p></div>;
}
