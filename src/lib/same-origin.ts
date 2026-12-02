/** Next may normalize its internal request URL to localhost; use the actual HTTP Host. */
export function sameOrigin(request:Request){
 const origin=request.headers.get("origin"),host=request.headers.get("host");
 if(!origin||!host)return false;
 try{
 const url=new URL(origin),protocol=process.env.VERCEL?"https:":new URL(request.url).protocol;
 return url.protocol===protocol&&url.host===host&&url.origin===origin;
 }catch{return false;}
}
