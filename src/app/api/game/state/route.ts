import { sameOrigin } from "@/lib/same-origin";
import { currentGoogleUser } from "@/lib/access";
import { readGame, mutateGame, Conflict, Invalid } from "@/features/game/state";
const respond=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(){
 const user=await currentGoogleUser();
 return respond(user?await readGame(user.id):{authenticated:false});
}
export async function POST(request:Request){
 const user=await currentGoogleUser();
 if(!user)return respond({error:"Sesión requerida"},401);
 if(!sameOrigin(request))return respond({error:"Origen inválido"},403);
 try{
 const raw=await request.text();if(raw.length>4_000_000)return respond({error:"Datos demasiado grandes"},413);
 const body=JSON.parse(raw);
 if(body.accountId!==user.id)return respond({error:"Cuenta diferente"},403);
 const result=await mutateGame(user.id,body);
 return respond(result);
 }catch(e){if(!(e instanceof Conflict||e instanceof Invalid||e instanceof SyntaxError))console.error("Game synchronization failed",e instanceof Error?e.name:"unknown",typeof e==="object"&&e&&"code" in e?e.code:"");return respond({error:e instanceof Conflict?"Cambios desde otro dispositivo":e instanceof Invalid||e instanceof SyntaxError?"Datos inválidos":"No se pudo guardar"},e instanceof Conflict?409:e instanceof Invalid||e instanceof SyntaxError?400:500);}
}
