// Deterministic rules, independent of DOM. Units are fictional.
function slotCost(nodes,catalog,id,kind){
 const previous=nodes.find(n=>n.id===id);
 return nodes.reduce((sum,n)=>sum+(catalog[n.kind]?.cost??0),0)-(catalog[previous?.kind]?.cost??0)+catalog[kind].cost;
}
function placementError(nodes,catalog,budget,id,kind,slots){
 const slot=slots.find(s=>s.id===id);
 if(id===0||!slot)return 'La entrada no se puede reemplazar.';
 if(!Object.hasOwn(catalog,kind))return 'Carta desconocida.';
 if(slot.kinds&&!slot.kinds.includes(kind))return 'Esta carta no corresponde al rol de este casillero.';
 if(slotCost(nodes,catalog,id,kind)>budget)return 'No hay energía suficiente para colocar esta carta aquí.';
 return null;
}
function canPlace(...args){return placementError(...args)===null;}
function placeCard(nodes,catalog,budget,id,kind,slots){
 if(!canPlace(nodes,catalog,budget,id,kind,slots))return nodes;
 return [...nodes.filter(n=>n.id!==id),{id,kind}].sort((a,b)=>a.id-b.id);
}
function hasEdge(edges,a,b){return edges.some(([x,y])=>x===a&&y===b);}
function tutorialReady(phase,nodes,edges,hand,result){
 return [hand==='app',nodes.some(n=>n.id===1&&n.kind==='app')&&hasEdge(edges,0,1),result===true][phase-1]??false;
}
// The arrows show request/dependency direction, not every packet or return path.
const relationships={
 tutorial:{'source:app':['HTTP(S)','El cliente solicita una página a la aplicación en EC2.']},
 aws:{
  'source:lb':['HTTP(S)','El cliente envía la solicitud al Application Load Balancer.'],
  'lb:app':['Tráfico a instancia','El ALB distribuye solicitudes HTTP(S) a aplicaciones EC2 sanas mediante un target group (abstraído).'],
  'app:db':['SQL','La aplicación consulta o escribe en RDS mediante el protocolo del motor de base de datos.'],
  'app:cache':['Lectura / escritura','La aplicación consulta o actualiza ElastiCache; no es un enlace directo entre caché y RDS.']
 },
 system:{
  'source:api':['HTTP(S)','El cliente llama a la API.'],
  'api:db':['SQL','La API consulta o escribe en PostgreSQL, la fuente de verdad.'],
  'api:cache':['Lectura / escritura','La API consulta Redis; ante un cache miss puede consultar PostgreSQL.'],
  'api:queue':['Publicar mensaje','La API publica un mensaje. El consumidor queda fuera de este escenario.']
 },
 claude:{
  'source:model':['Solicitud','El usuario envía la solicitud al host del asistente.'],
  'model:ctx':['Consultar contexto','El host recupera contexto para preparar la solicitud al modelo.'],
  'model:guard':['Propuesta de acción','El modelo propone; el host solicita autorización humana antes de ejecutar.'],
  'model:tool':['Sin aprobación','Ruta insegura para esta misión: el host ejecutaría sin pasar por aprobación.',true],
  'guard:tool':['Ejecución autorizada','Tras la aprobación, el host llama a la herramienta simulada. No se ejecuta una herramienta real.']
 }
};
// Browser uses classic scripts; Node's existing CommonJS tests load the same rules.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const awsCampaignRules=typeof module!=='undefined'?require('./aws-campaign.js'):null;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const systemCampaignRules=typeof module!=='undefined'?require('./system-campaign.js'):null;
function connectionInfo(world,from,to,a,b){
 const campaign=(awsCampaignRules?.awsRelation|| (typeof awsRelation==='function'?awsRelation:null))?.(world,from,to,a,b);if(campaign)return campaign;
 const sd=(systemCampaignRules?.systemRelation||(typeof systemRelation==='function'?systemRelation:null))?.(world,from,to,a,b);if(sd)return sd;
 const item=relationships[world]?.[from+':'+to];return item?{label:item[0],description:item[1],warning:!!item[2]}:null;
}
function edgeError(world,nodes,edges,a,b){
 const source=nodes.find(n=>n.id===a),target=nodes.find(n=>n.id===b);
 if(!source||!target||a===b)return 'Seleccioná dos componentes distintos.';
 if(!connectionInfo(world,source.kind,target.kind)){
  if(world==='aws'&&source.kind==='source'&&target.kind==='app')return 'En esta misión el cliente debe entrar por el ALB, no directamente a una EC2.';
  return 'No hay una dependencia de ese tipo en esta misión. Elegí un destino marcado.';
 }
 if(hasEdge(edges,a,b))return 'La conexión ya existe. Usá Quitar enlace para retirarla.';
 return null;
}
function linkDestinations(world,nodes,edges,from,remove=false){
 return nodes.filter(n=>remove?hasEdge(edges,from,n.id):edgeError(world,nodes,edges,from,n.id)===null).map(n=>n.id);
}
// Mission topology is immutable; only occupied, compatible endpoints participate in evaluation.
function blueprintEdges(world,nodes,wiring,layout){
 const active=[],pending=[];
 for(const [a,b] of wiring){
  const src=nodes.find(n=>n.id===a),dst=nodes.find(n=>n.id===b),srcSlot=layout.find(s=>s.id===a),dstSlot=layout.find(s=>s.id===b);
  if(!srcSlot||!dstSlot)continue;
  const compatible=(n,slot)=>n&&(!slot.kinds||slot.kinds.includes(n.kind));
  if(compatible(src,srcSlot)&&compatible(dst,dstSlot)&&connectionInfo(world,src.kind,dst.kind,a,b))active.push([a,b]);
  else pending.push([a,b]);
 }
 return {active,pending};
}
function cleanEdges(world,nodes,edges){
 return edges.filter(([a,b])=>edgeError(world,nodes,[],a,b)===null);
}
function reachable(edges,start,end,blocked=null){
 const seen=new Set(),queue=[start];
 while(queue.length){const n=queue.pop();if(n===blocked||seen.has(n))continue;if(n===end)return true;seen.add(n);edges.filter(([a])=>a===n).forEach(([,b])=>queue.push(b));}
 return false;
}
function evaluateMission(world,nodes,edges){
 const sd=systemCampaignRules?.SYSTEM_MISSIONS||(typeof SYSTEM_MISSIONS!=='undefined'?SYSTEM_MISSIONS:{});if(sd[world])return (systemCampaignRules?.evaluateSystem||evaluateSystem)(world,nodes,edges);
 const campaign=awsCampaignRules?.AWS_MISSIONS||(typeof AWS_MISSIONS!=='undefined'?AWS_MISSIONS:{});if(campaign[world])return (awsCampaignRules?.evaluateAws||evaluateAws)(world,nodes,edges);
 const links=cleanEdges(world,nodes,edges),invalid=links.length!==edges.length;
 const by=kind=>nodes.filter(n=>n.kind===kind),has=(a,b)=>hasEdge(links,a,b),reach=(a,b,blocked)=>reachable(links,a,b,blocked);
 if(world==='tutorial'){const app=by('app').some(n=>n.id===1),connected=app&&has(0,1);return {checks:[app,connected,connected&&!invalid],failedId:null,capacity:connected?40:0};}
 if(world==='aws'){
  const apps=by('app').filter(n=>reach(0,n.id));
  const persistent=(n,blocked)=>by('db').some(d=>reach(n.id,d.id,blocked));
  const failedId=apps[0]?.id??null;
  const survivors=apps.filter(n=>n.id!==failedId&&reach(0,n.id,failedId)&&persistent(n,failedId));
  const balanced=by('lb').some(l=>has(0,l.id)&&apps.every(a=>has(l.id,a.id)));
  return {checks:[apps.length>0&&!invalid,apps.length*40>=80,apps.length>0&&apps.every(n=>persistent(n)),balanced&&survivors.length>0],failedId,capacity:survivors.length*40,normalCapacity:apps.length*40};
 }
 if(world==='system'){
  const apis=by('api').filter(n=>reach(0,n.id)),database=a=>by('db').some(d=>has(a.id,d.id));
  return {checks:[apis.length>0&&!invalid,apis.some(database),apis.some(a=>database(a)&&by('cache').some(c=>has(a.id,c.id)))],failedId:null};
 }
 const models=by('model').filter(n=>reach(0,n.id)),guards=by('guard');
 const protectedTool=t=>models.some(m=>guards.some(g=>has(m.id,g.id)&&has(g.id,t.id)))&&!reachable(links.filter(([a])=>!guards.some(g=>g.id===a)),0,t.id);
 // Direct entry→tool is invalid even if another approved route exists.
 return {checks:[models.length>0&&!invalid,models.some(m=>guards.some(g=>has(m.id,g.id))),by('tool').length>0&&by('tool').every(protectedTool)],failedId:null};
}
if(typeof module!=='undefined')module.exports={canPlace,placeCard,placementError,tutorialReady,edgeError,cleanEdges,evaluateMission,connectionInfo,linkDestinations,blueprintEdges};
