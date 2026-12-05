/* Controller for the standalone, deterministic educational simulator. */
// The parent owns account/dashboard navigation; reserve their slots only in the embedded lab.
try{if(window.parent!==window&&window.parent.document.querySelector('.architecture-game'))document.documentElement.dataset.embedded='true';}catch{}
let zen=false,zenBeforeFullscreen=null;
function syncChromeTheme(){try{if(window.parent!==window){const host=window.parent.document.querySelector('.architecture-game');if(host)host.dataset.labTheme=document.documentElement.dataset.theme||'dark';}}catch{}}

function setZen(enabled){
 zen=Boolean(enabled);document.documentElement.dataset.zen=String(zen);
 const button=$('zenToggle');button.setAttribute('aria-pressed',String(zen));button.setAttribute('aria-label',zen?'Salir del modo Zen':'Activar modo Zen');button.title=zen?'Salir del modo Zen (Esc)':'Modo Zen';
 try{if(window.parent!==window)window.parent.document.querySelector('.architecture-game')?.classList.toggle('zen-mode',zen);}catch{}
 if(initialized)requestAnimationFrame(redraw);
}
let orientation='vertical';try{if(localStorage.getItem('red-bird-orientation')==='horizontal')orientation='horizontal';}catch{}
let world='tutorial',mode='play',nodes=[],edges=[],selected=null,hand=null,failed=null,result=null,logs=[],running=false,timer,phase=1,pending=null,simulation=null,eventCursor=0,drawingSlots=null;
const $=id=>document.getElementById(id), m=()=>worlds[world];
let hintLevel=0, hintTarget=null;
const LAB_STORAGE='red-bird-lab:v1';
const type=n=>n.kind==='source'?nodeType(m().source,'Entrada',0,'client','#9ebcdb','Origen de las solicitudes.'):m().catalog[n.kind];
const isAws=id=>AWS_ORDER.includes(id);
const isSystem=id=>SYSTEM_ORDER.includes(id);
const worldFamily=id=>isAws(id)?'aws':isSystem(id)?'system':id;
const scenario=id=>AWS_MISSIONS[id]||SYSTEM_MISSIONS[id];
const campaignOrder=id=>isAws(id)?AWS_ORDER:isSystem(id)?SYSTEM_ORDER:[];
const previousMission=()=>{const order=campaignOrder(world);return order[order.indexOf(world)-1];};
const firstSystem=()=>campaignMission(SYSTEM_ORDER,[...completed],lastByCampaign.system);
const firstAws=()=>campaignMission(AWS_ORDER,[...completed],lastByCampaign.aws);
const family={client:'Entrada',compute:'Compute',balance:'Networking',data:'Database',cache:'Cache',tool:'Tool',model:'AI model',guard:'Control',queue:'Messaging'};
const guideTitles=['Elegí el servicio EC2','Colocá EC2 en el espacio marcado','Validá tu primera arquitectura','¡Primera misión completada!'];
const guideTexts=['EC2 ejecuta la aplicación. Seleccioná la carta y presioná Next.','Tocá el espacio Servidor o arrastrá EC2. La conexión HTTP(S) se activa sola.','La ruta ya está conectada. Presioná Validar solución para comprobarla.','Construiste y validaste tu primera solución.'];
const slots=()=>blueprints[world].slots;
const wiring=()=>blueprints[world].wiring;
function syncEdges(){edges=blueprintEdges(world,nodes,wiring(),slots()).active;}
let localSaveOk=true,initialized=false,initialProgress=emptyProgress(),account=null,profileRevision=0,revisions={},lastSent='',syncTail=Promise.resolve(),syncActive=false,pendingSave=null,syncFailed=false,storageKey=LAB_STORAGE;
let drafts={},saved={},completed=new Set(),lastByCampaign={},skipped=false,favorites=new Set(),architectures=[];
function snapshotMission(){saved[world]={eventCursor,nodes:nodes.map(n=>({...n})),phase,validated:result!==null&&!running,passed:result===true&&!running,showFailure:failed!==null,hand:world==='tutorial'?hand:null};}
function accountPayload(){return {version:1,completed:[...completed],lastWorld:world,lastByCampaign,skipped,missions:saved,drafts,favorites:[...favorites],architectures};}
async function cloudRequest(body){
 const response=await fetch('/api/game/state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,accountId:account})});
 if(!response.ok)throw new Error(response.status===409?'Otro dispositivo guardó cambios. Conservamos una copia local; recargá para revisar.':'No se pudo sincronizar. Conservamos una copia local.');
 const data=await response.json();profileRevision=data.profileRevision;revisions=data.revisions;return data;
}
function saveProgress(){
 if(!initialized)return;
 snapshotMission();
 const campaign=progressCampaign(world);if(campaign)lastByCampaign[campaign]=world;
 const serialized=JSON.stringify(accountPayload());
 try{localStorage.setItem(storageKey,serialized);localSaveOk=true;if(!account)$('saveStatus').textContent='Avance guardado';if(syncFailed)localStorage.setItem(storageKey+':unsynced',serialized);}
 catch{localSaveOk=false;$('saveStatus').textContent='Avance solo en esta visita';}
 if(!account||serialized===lastSent||syncFailed)return;
 try{localStorage.setItem(storageKey+':pending',serialized);}catch{}
 lastSent=serialized;$('saveStatus').textContent='Guardado local · sincronizando';
 pendingSave=serialized;
 if(!syncActive){syncActive=true;syncTail=syncTail.then(async()=>{
  await new Promise(resolve=>setTimeout(resolve,180));
  while(pendingSave&&!syncFailed){
   const payload=pendingSave;pendingSave=null;
   try{await cloudRequest({type:'save',data:JSON.parse(payload),profileRevision,revisions});
    if(!pendingSave){try{localStorage.removeItem(storageKey+':pending');}catch{}$('saveStatus').textContent='Sincronizado con tu cuenta';}
   }catch(e){syncFailed=true;$('recoverBackup').hidden=false;try{localStorage.setItem(storageKey+':unsynced',JSON.stringify(accountPayload()));}catch{}$('saveStatus').textContent=e.message;feedback(e.message);labToast(e.message,'error');}
  }
  syncActive=false;
 });}
}
async function cloudAttempt(index){
 if(!account)return evaluateMission(world,nodes,edges);
 await syncTail;
 if(syncFailed)throw new Error('Sincronización pendiente. Recargá para revisar.');
 const data=await cloudRequest({type:'attempt',missionId:world,nodes,eventIndex:index,requestId:crypto.randomUUID(),revision:revisions[world]||0,profileRevision});
 return data.result.simulation;
}
let loadingGame=false;
function setGameLoading(error=false){
 const overlay=$('labLoading');overlay.hidden=false;overlay.dataset.state=error?'error':'loading';
 document.querySelector('.top').inert=true;document.querySelector('main').inert=true;
 $('loadTitle').textContent=error?'No pudimos cargar el laboratorio':'Preparando tu laboratorio';
 $('loadMessage').textContent=error?'Tu progreso sigue guardado. Comprobá la conexión y volvé a intentar.':'Recuperando tus misiones y progreso de estudio.';
 $('loadRetry').hidden=!error;if(error)$('loadRetry').focus();
}
async function startGame(){
 if(loadingGame||initialized)return;loadingGame=true;setGameLoading();
 if(location.pathname.startsWith('/architecture-game/')){
  try{const response=await fetch('/api/game/state',{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error();const cloud=await response.json();
   if(cloud.authenticated!==true&&cloud.authenticated!==false)throw new Error();
   $('recoverBackup').hidden=true;
   if(cloud.authenticated){if(typeof cloud.accountId!=='string'||cloud.data?.version!==1)throw new Error();account=cloud.accountId;$('importProgress').hidden=true;profileRevision=cloud.profileRevision;revisions=cloud.revisions;storageKey='red-bird-lab:account:'+account;try{const pending=localStorage.getItem(storageKey+':pending');if(pending){localStorage.setItem(storageKey+':unsynced',pending);localStorage.removeItem(storageKey+':pending');}if(localStorage.getItem(storageKey+':unsynced'))$('recoverBackup').hidden=false;}catch{}initialProgress=decodeProgress(JSON.stringify(cloud.data),worlds,blueprints);}
   else{account=null;storageKey=LAB_STORAGE;profileRevision=0;revisions={};$('importProgress').hidden=false;try{initialProgress=decodeProgress(localStorage.getItem(LAB_STORAGE),worlds,blueprints);}catch{initialProgress=emptyProgress();}}
  }catch{loadingGame=false;setGameLoading(true);return;}
 }else{try{initialProgress=decodeProgress(localStorage.getItem(LAB_STORAGE),worlds,blueprints);}catch{}}
 drafts=initialProgress.drafts;saved=initialProgress.missions;completed=new Set(initialProgress.completed);lastByCampaign=initialProgress.lastByCampaign;skipped=initialProgress.skipped;favorites=new Set(initialProgress.favorites);architectures=initialProgress.architectures;
 world=resumeWorld(initialProgress);document.querySelectorAll('button[data-world]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.world===worldFamily(world)));
 try{
  if(!restoreMission(world))reset();else{$('redMessage').textContent=simulation?.event||'Continuá tu práctica donde la dejaste.';render();}chooseMode('play');
  initialized=true;loadingGame=false;$('labLoading').hidden=true;document.querySelector('.top').inert=false;document.querySelector('main').inert=false;saveProgress();
 }catch{loadingGame=false;setGameLoading(true);}
}
function restoreMission(key){
 const state=saved[key];if(!state)return false;
 nodes=state.nodes.map(n=>({...n}));phase=state.phase;hand=state.hand||null;eventCursor=0;syncEdges();invalidate();
 if(m().events){simulation=evaluateMission(key,nodes,edges);eventCursor=Math.min(state.eventCursor||0,validEventPrefix(simulation));result=eventCursor===m().events.length?true:state.validated&&state.passed===false?false:null;failed=state.showFailure?simulation.events[state.validated&&state.passed===false?eventCursor:Math.max(0,eventCursor-1)]?.failedId??null:null;if(result)completed.add(key);
  const attempted=state.validated&&state.passed===false?eventCursor:eventCursor-1;
  const last=simulation.events[attempted];
  simulation.event=last?.feedback||'';
  logs=['Partida recuperada',...simulation.events.slice(0,eventCursor).map(e=>'✓ '+e.title+' · '+e.detail)];
  if(result===false&&last)logs.push('✕ '+last.title+' · '+last.detail);
  return true;}
 if(state.validated){simulation=evaluateMission(key,nodes,edges);result=simulation.checks.every(Boolean);failed=state.showFailure?simulation.failedId:null;if(result)completed.add(key);}
 logs=['Partida recuperada'];if(simulation?.event)logs.push(simulation.event);return true;
}
const blind=()=>world!=='tutorial'&&(m().events?result!==true:result===null);
const slotLabel=s=>blind()?'Espacio '+String(s.id).padStart(2,'0'):s.label;
function hintDetails(){
 const target=slots().find(s=>s.id===selected&&s.id!==0&&!nodes.some(n=>n.id===s.id))||slots().find(s=>s.id===hintTarget&&!nodes.some(n=>n.id===s.id))||slots().find(s=>s.required&&!nodes.some(n=>n.id===s.id));
 if(!target)return {id:null,concept:m().events&&simulation?.events?.[eventCursor]&&!simulation.events[eventCursor].passed?simulation.events[eventCursor].feedback:'La configuración está completa. Validá la solución para comprobar sus requisitos.',answer:null};
 const kind=target.kinds[0],card=m().catalog[kind];
 return {id:target.id,concept:(scenario(world)?target.label+'. ':'')+(card?.desc||'Revisá el requisito y la ruta que falta.'),answer:card?.name||null};
}
function requestHint(){
 if(world==='tutorial'){$('redMessage').textContent=m().hint;return;}
 const h=hintDetails();if(hintTarget!==h.id){hintLevel=0;hintTarget=h.id;}
 hintLevel++;
 $('redMessage').textContent=h.answer&&hintLevel>1?'Servicio recomendado para '+slotLabel(slots().find(s=>s.id===h.id))+': '+h.answer+'.':h.concept;
 $('hint').textContent=h.answer&&hintLevel===1?'Mostrar servicio recomendado':'Pedir pista';
 if(h.id!==null)inspectNode(h.id);
}
const positions=()=>Object.fromEntries((drawingSlots||slots()).map(s=>[s.id,[s.x,s.y]]));
const has=(a,b)=>hasEdge(edges,a,b);
const spend=()=>nodes.reduce((s,n)=>s+type(n).cost,0);
const ready=()=>tutorialReady(phase,nodes,edges,hand,result);
const available=(id,kind)=>canPlace(nodes,m().catalog,m().budget,id,kind,slots());
function cardEnabled(kind){
 if(running)return false;
 if(world==='tutorial')return phase===1||phase===2;
 if(!blind())return slots().some(s=>available(s.id,kind)&&!nodes.some(n=>n.id===s.id&&n.kind===kind));
 const cost=m().catalog[kind].cost,total=spend();
 // During blind challenges don't reveal role compatibility; replacements refund the old card.
 if(m().events)return slots().some(s=>s.id!==0&&total-(m().catalog[nodes.find(n=>n.id===s.id)?.kind]?.cost||0)+cost<=m().budget);
 return total+cost<=m().budget;
}
function cardStatus(kind){
 if(hand===kind)return 'Colocar servicio';
 if(cardEnabled(kind))return 'Elegir servicio';
 if(running)return 'Validando…';
 if(blind())return 'Sin energía';
 const targets=slots().filter(s=>s.id!==0&&s.kinds?.includes(kind));
 if(targets.length&&targets.every(s=>nodes.some(n=>n.id===s.id&&n.kind===kind)))return 'Ya colocado';
 if(targets.some(s=>placementError(nodes,m().catalog,m().budget,s.id,kind,slots())?.includes('energía')))return 'Sin energía';
 return 'No disponible';
}
async function acknowledge(message,stillCurrent=()=>true){if(account){await syncTail;if(syncFailed)return;}else if(!localSaveOk){labToast('No se pudo guardar el avance en este navegador','warning');return;}if(!stillCurrent())return;if($('actionStatus').textContent.startsWith('Guardando'))feedback(message);labToast(message);}
function feedback(message){$('actionStatus').textContent=message;$('actionStatus').classList.toggle('hidden',!message);}
function validEventPrefix(evaluation){const first=evaluation.events?.findIndex(e=>!e.passed)??-1;return first<0?(evaluation.events?.length||0):first;}
function invalidate(){result=null;failed=null;simulation=null;hintLevel=0;hintTarget=null;
 if(m().events&&eventCursor>0)eventCursor=Math.min(eventCursor,m().events.length-1,validEventPrefix(evaluateMission(world,nodes,edges)));
}
function log(message){logs.push(message);}
function clearActions(){hand=null;selected=null;pending=null;}
function reset(){
 clearTimeout(timer);running=false;eventCursor=0;drawingSlots=null;
 nodes=[{id:0,kind:'source'},...(m().start||m().initial.map((kind,i)=>({id:i+1,kind})))];
 syncEdges();clearActions();invalidate();phase=1;logs=['Escenario preparado'];
 $('redMessage').textContent=world==='tutorial'?'¡Hola! Te voy a guiar en tres pasos. Empezá seleccionando la carta EC2.':m().events?'Probá cada evento. Seleccioná una carta y un casillero para completar o reemplazar un servicio.':'Las conexiones ya están definidas. Colocá el servicio que falta y validá la solución.';
 feedback('');birdTo(37,19);render();
}
function switchWorld(next){
 if(!LAB_ORDER.includes(next))return;
 if(next===world)return;
 if(running){feedback('Esperá a que termine la simulación para cambiar de misión.');return;}
 snapshotMission();
 clearTimeout(timer);running=false;world=next;eventCursor=0;drawingSlots=null;clearActions();hintTarget=null;hintLevel=0;$('missionInfo').classList.remove('info-visible');$('infoToggle').setAttribute('aria-expanded','false');
 document.querySelectorAll('button[data-world]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.world===worldFamily(world)));
 if(restoreMission(world)){feedback('Partida recuperada.');$('redMessage').textContent=simulation?.event||'Continuá desde donde dejaste la misión.';}
 else reset();
 chooseMode('play');render();
}
function chooseCard(kind){
 if(!cardEnabled(kind))return;
 if(world==='tutorial'&&phase===2&&kind!=='app'){feedback('Necesitás EC2, que ejecuta la aplicación.');return;}
 const next=hand===kind&&!(world==='tutorial'&&phase===2)?null:kind;
 clearActions();hand=next;
 if(hand){$('redMessage').textContent=blind()?'Servicio seleccionado: '+m().catalog[hand].name+'. Elegí un espacio.':m().catalog[hand].desc;feedback(world==='tutorial'&&phase===1?(hand==='app'?'EC2 seleccionado. Presioná Next.':'RDS guarda datos; elegí EC2.'):'Elegí un casillero compatible.');}
 else feedback('Selección cancelada.');
 render();

}
function put(id,kind,confirmed=false){
 if(running)return;
 if(world==='tutorial'&&phase!==2){feedback('Confirmá el paso actual con Next antes de colocar.');return;}
 const error=placementError(nodes,m().catalog,m().budget,id,kind,slots());
 if(error){const message=blind()&&error.includes('rol')?'Este servicio no encaja en ese espacio. Probá otra carta o pedí una pista.':error;feedback(message);labToast(message,'warning');return;}
 const previous=nodes.find(n=>n.id===id);
 if(previous?.kind===kind){feedback('Este casillero ya tiene esa carta.');return;}
 if(previous&&!confirmed){pending=id;feedback('¿Reemplazar '+type(previous).name+' por '+m().catalog[kind].name+'? Confirmá o cancelá.');render();return;}
 nodes=placeCard(nodes,m().catalog,m().budget,id,kind,slots());
 const oldCount=edges.length;syncEdges();clearActions();invalidate();
 log(previous?type(previous).name+' reemplazado por '+m().catalog[kind].name:m().catalog[kind].name+' colocado');
 feedback(m().catalog[kind].name+' colocado.'+(edges.length>oldCount?' Sus conexiones se activaron automáticamente.':'')+(world==='tutorial'?' Presioná Next.':''));
 render();inspectNode(id);
}
function nodeName(id){const n=nodes.find(n=>n.id===id);if(!n){const s=slots().find(s=>s.id===id);return s?slotLabel(s):'Espacio vacío';}const name=type(n).name;return nodes.filter(x=>x.kind===n.kind).length>1?name+' · '+(blind()?'#'+id:slots().find(s=>s.id===id).label):name;}
function relation(a,b){const src=nodes.find(n=>n.id===a),dst=nodes.find(n=>n.id===b);return connectionInfo(world,src?.kind||slots().find(s=>s.id===a)?.kinds[0],dst?.kind||slots().find(s=>s.id===b)?.kinds[0],a,b);}
function clickSlot(id){
 if(running)return;
 if(hand){put(id,hand);return;}
 const n=nodes.find(x=>x.id===id),slot=slots().find(s=>s.id===id);
 selected=selected===id?null:id;
 if(selected!==null){
  inspectNode(id);
  if(n)$('redMessage').textContent=blind()?nodeName(id)+' · Servicio colocado.':type(n).desc;
  else $('redMessage').textContent='Elegí un servicio para '+slotLabel(slot)+'. Las conexiones están preconfiguradas.';
 }
 feedback(selected===null?'':'Opciones de '+nodeName(id)+'.');render();
 if(selected!==null)$('slotMenu').querySelector('button')?.focus({preventScroll:true});
}
function renderSlotMenu(){
 const menu=$('slotMenu'),slot=slots().find(s=>s.id===selected),node=nodes.find(n=>n.id===selected);
 if(!slot||running||hand){menu.classList.add('hidden');return;}
 const title=node?nodeName(selected):slotLabel(slot);
 let content='<div class="slot-menu-head"><div><strong>'+title+'</strong><small>'+(node?'Servicio colocado':slot.required?'Servicio requerido':'Servicio opcional')+'</small></div><button data-slot-action="close" aria-label="Cerrar opciones">✕</button></div>';
 if(node){
  if(!blind())content+='<p>'+type(node).desc+'</p>';
  if(failed===selected)content+='<p class="menu-warning">Caída simulada: no es un fallo real de la aplicación.</p>';
  const links=wiring().filter(([a,b])=>a===selected||b===selected);
  content+='<div class="menu-links">'+links.map(([a,b])=>'<small>'+nodeName(a)+' → '+nodeName(b)+' · '+(has(a,b)?(failed===a||failed===b?'Caída':'Activa'):'Pendiente')+'</small>').join('')+'</div>';
  if(world!=='tutorial'&&selected!==0)content+='<button class="menu-remove" data-slot-action="remove">Quitar servicio</button>';
  if(simulation?.failedId===selected)content+='<button data-slot-action="failure">'+(failed===null?'Ver caída simulada':'Ver estado normal')+'</button>';
 }else{
  const kinds=blind()?Object.keys(m().catalog):(slot.kinds||[]).filter(k=>Object.hasOwn(m().catalog,k));
  content+='<p>Elegí el servicio para este espacio.</p>';
  for(const kind of kinds){
   const t=m().catalog[kind],error=world==='tutorial'&&phase!==2?'Completá el paso actual con Next.':blind()?(spend()+t.cost>m().budget?'No hay energía suficiente.':null):placementError(nodes,m().catalog,m().budget,slot.id,kind,slots());
   const reason=error?.includes('energía')?'Requiere '+t.cost+' u.; disponibles '+(m().budget-spend())+' u.':error;
   content+='<button class="menu-option" data-slot-kind="'+kind+'" '+(error?'disabled':'')+'><span><strong>'+t.name+'</strong><small>'+ (reason||(blind()?'Seleccionar':t.desc))+'</small></span><span class="gold">ϟ '+t.cost+'</span></button>';
  }
 }
 if(blind()&&!node)content+='<button data-slot-action="hint">Pedir pista para este espacio</button>';
 menu.innerHTML=content;menu.classList.remove('hidden');positionSlotMenu();
}
function positionSlotMenu(){
 const menu=$('slotMenu'),canvas=$('canvas'),anchor=$('nodes').querySelector('[data-slot="'+selected+'"]');
 if(!anchor||menu.classList.contains('hidden'))return;
 if(canvas.clientWidth<=500){menu.style.left='6px';menu.style.top='auto';menu.style.bottom='6px';return;}
 const cr=canvas.getBoundingClientRect(),ar=anchor.getBoundingClientRect(),mw=menu.offsetWidth,mh=menu.offsetHeight;
 const right=ar.right-cr.left+10,left=ar.left-cr.left-mw-10;
 menu.style.left=Math.max(6,Math.min(canvas.clientWidth-mw-6,right+mw<=canvas.clientWidth-6?right:left))+'px';
 menu.style.top=Math.max(6,Math.min(canvas.clientHeight-mh-6,ar.top-cr.top))+'px';menu.style.bottom='auto';
}
function closeSlotMenu(){const id=selected;selected=null;feedback('');render();$('nodes').querySelector('[data-slot="'+id+'"]')?.focus({preventScroll:true});}
function nextStep(){
 if(!ready())return;
 if(phase===3){switchWorld(firstAws());return;}
 phase++;selected=null;pending=null;feedback('');render();
 if(phase===2)inspectNode(1);
}
function renderGuide(){
 const done=ready();document.documentElement.dataset.world=world;document.documentElement.dataset.mode=mode;$('worldPicker').value=worldFamily(world);$('awsPicker').classList.toggle('hidden',!isAws(world));if(isAws(world))$('awsPicker').value=world;$('systemPicker').classList.toggle('hidden',!isSystem(world));if(isSystem(world))$('systemPicker').value=world;$('modePicker').value=mode;
 $('guide').classList.toggle('hidden',world!=='tutorial'||mode!=='play');
 $('guideStep').innerHTML='<span>'+phase+'/3</span><small>LAB</small>';
 $('guideTitle').textContent=phase===3&&done?guideTitles[3]:guideTitles[phase-1];
 $('guideText').textContent=guideTexts[phase-1]+(done?' ✓ Paso completado.':'');
 $('guideProgress').innerHTML=Array.from({length:3},(_,n)=>'<i class="'+(n+1<phase||n+1===phase&&done?'done':n+1===phase?'current':'')+'"></i>').join('');
 $('nextMission').textContent=phase===3&&done?'Siguiente misión →':'Next →';$('nextMission').disabled=!done;
 $('previousStep').classList.toggle('hidden',phase===1);$('previousStep').disabled=running;
}
function redraw(){
 const activeSlot=document.activeElement?.dataset.slot;
 const canvas=$('canvas'),w=canvas.clientWidth||1000,h=canvas.clientHeight||400;
 const layout=projectDiagram(blueprints[world],orientation,w,h,!!m().events);
 drawingSlots=layout.slots;
 $('architectureZones').innerHTML=layout.zones.map(z=>'<div class="architecture-zone zone-'+z.style+'" style="left:'+z.x+'%;top:'+z.y+'%;width:'+z.w+'%;height:'+z.h+'%"><span>'+z.name+'</span></div>').join('');
 canvas.classList.toggle('zoned-board',layout.zones.length>0);canvas.classList.toggle('compact-zones',h<230);
 canvas.dataset.orientation=orientation;
 canvas.style.setProperty('--aws-slot-width',layout.nodeWidth+'px');
 canvas.style.setProperty('--scenario-slot-height',layout.nodeHeight+'px');
 canvas.style.setProperty('--map-node-height',layout.nodeHeight+'px');
 canvas.style.setProperty('--map-node-width',layout.nodeWidth+'px');
 canvas.style.setProperty('--projected-width',layout.nodeWidth+'px');
 canvas.style.setProperty('--projected-height',layout.nodeHeight+'px');
 canvas.classList.toggle('compact-map',h<260||w<500);
  function geometry(a,b){return routeDiagramEdge(layout,a,b,w,h);}
 $('nodes').innerHTML=drawingSlots.map(s=>{
  const n=nodes.find(n=>n.id===s.id),t=n&&type(n),placing=hand&&(world!=='tutorial'||phase===2),compatible=placing&&available(s.id,hand);
  const target=(!blind()&&compatible)||(world==='tutorial'&&phase===2&&s.id===1);
  const style='left:'+s.x+'%;top:'+s.y+'%;'+(t?'--tone:'+t.tone:'');
  const content=n?'<span class="tile-top"><span>'+(blind()?n.id===0?'Entrada':'Servicio':family[t.icon])+'</span><span>'+(s.id===0?'':'ϟ '+t.cost)+'</span></span>'+mini(t.icon,t.tone)+'<strong>'+((layout&&w<620?t.shortName:null)||t.name)+'</strong><small>'+(failed===s.id?'Caída simulada':blind()?'#'+s.id:s.label)+'</small><span class="port"></span><span class="port out"></span>'+(compatible&&n.kind!==hand?'<span class="replace">'+(pending===s.id?'Confirmar abajo':'Reemplazar')+'</span>':''):'<span class="plus" aria-hidden="true">+</span><strong>'+slotLabel(s)+'</strong><small>'+(placing?(blind()?'Colocar aquí':compatible?'Colocar aquí':'No compatible'):s.required?'Servicio requerido':'Opcional')+'</small>';
  return '<button class="slot '+(n?'occupied':'empty')+(s.id===0?' source':'')+(target?' target':'')+(selected===s.id?' selected':'') +(!n&&s.required?' required-slot':'')+(placing&&!blind()&&!compatible&&s.id!==0?' incompatible':'')+(failed===s.id?' failed':'')+'" style="'+style+'" data-slot="'+s.id+'" '+(n?'data-node="'+s.id+'"':'')+' aria-label="'+(n?t.name+' '+(blind()?'#'+s.id:s.label)+(failed===s.id?' · caída simulada':''):'Casillero vacío '+slotLabel(s))+' · ver opciones" aria-expanded="'+(selected===s.id&&!hand)+'" aria-controls="slotMenu" aria-pressed="'+(selected===s.id)+'" '+(running?'disabled':'')+'>'+content+'</button>';
 }).join('');
 $('edges').setAttribute('viewBox','0 0 '+w+' '+h);
 const marker=(id,color)=>'<marker id="'+id+'" markerWidth="5.5" markerHeight="5.5" viewBox="0 0 7 7" refX="6" refY="3.5" orient="auto"><path d="M0 0 7 3.5 0 7" style="fill:'+color+';stroke:none"/></marker>';
 const labels=[];
 function labelPosition(g,text){
  const width=text.length*6.3+8,height=14,anchors=[{x:g.x+(g.anchor==='start'?width/2:0),y:g.y-9},{x:g.x+(g.anchor==='start'?width/2:0),y:g.y+12},{x:g.x-width/2-8,y:g.y-9},{x:g.x+width/2+8,y:g.y-9},{x:g.x,y:g.y-22},{x:g.x,y:g.y+24}];
  const obstacles=drawingSlots.map(s=>({x:s.x*w/100,y:s.y*h/100,width:layout.nodeWidth+6,height:layout.nodeHeight+6})).concat(layout.zones.map(z=>({x:z.x*w/100+Math.min(z.w*w/100-6,z.name.length*6+14)/2,y:z.y*h/100+9,width:Math.min(z.w*w/100-6,z.name.length*6+14),height:18})),labels);
  for(const point of anchors){const b={...point,width,height};if(b.x-width/2<5||b.x+width/2>w-5||b.y-height/2<5||b.y+height/2>h-5)continue;
   if(obstacles.every(o=>Math.abs(o.x-b.x)>=(o.width+b.width)/2||Math.abs(o.y-b.y)>=(o.height+b.height)/2)){labels.push(b);return b;}}
  return null;
 }
 let labelMarkup='',markup='<defs>'+marker('arrow-active','var(--cyan)')+marker('arrow-preview','var(--gold)')+marker('arrow-failed','var(--red)')+marker('arrow-pending','var(--muted)')+'</defs>';
 for(const [a,b] of wiring()){
  const g=geometry(a,b),info=relation(a,b),active=has(a,b),down=active&&(failed===a||failed===b),missingRequired=!active&&[a,b].every(id=>id===0||slots().find(s=>s.id===id)?.required);
  const control=!!m().events&&/Ajustar|Planificar|Scheduling|Política|Rol|Métrica|Cifrado|Auditoría|Control|Cobertura|Seguimiento/i.test(info?.label||'');
  const markerId=down?'arrow-failed':active?'arrow-active':missingRequired?'arrow-preview':'arrow-pending';
  markup+='<path class="edge-base" d="'+g.d+'"/><path class="'+(down?'down':active?(running?'flow':control?'control-edge':'active-edge'):missingRequired?'required-route':'pending-route')+'" d="'+g.d+'" marker-end="url(#'+markerId+')"/>';
  if(w>=550&&info&&(active||missingRequired&&!blind())){const point=labelPosition(g,info.label);if(point)labelMarkup+='<text class="edge-label'+(down?' edge-warning':'')+'" x="'+point.x+'" y="'+point.y+'" text-anchor="middle">'+info.label+'</text>';}
 }
 $('edges').innerHTML=markup+labelMarkup;
 window.redScene?.update(drawingSlots,nodes,type,failed);positionSlotMenu();
 if(activeSlot!==undefined)document.querySelector('[data-slot="'+activeSlot+'"]')?.focus({preventScroll:true});
}
function render(){
 const focus=document.activeElement,focusSelector=focus?.dataset.card?'[data-card="'+focus.dataset.card+'"]':focus?.dataset.slot!==undefined?'[data-slot="'+focus.dataset.slot+'"]':null;
 const d=m(),evaluation=evaluateMission(world,nodes,edges);
 document.documentElement.dataset.awsCampaign=(scenario(world)||isSystem(world))?'true':'false';document.documentElement.dataset.challenge=blind()?'true':'false';document.documentElement.dataset.advanced=d.events?'true':'false';
 $('play').dataset.action=hand?'place':'inspect';
 $('favoriteMission').setAttribute('aria-pressed',favorites.has(world));$('favoriteMission').setAttribute('aria-label',favorites.has(world)?'Quitar de favoritos':'Añadir a favoritos');$('favoriteMission').title=$('favoriteMission').getAttribute('aria-label');$('favoriteMission').disabled=running; $('saveArchitecture').disabled=running;
 $('missionId').textContent=d.id+(isAws(world)&&!d.events?' · '+(d.difficulty||'Associate'):'');$('missionTitle').textContent=d.title;$('missionDesc').textContent=d.desc;$('zone').textContent=d.zone;$('brief').textContent=(d.desc&&d.desc!==d.brief?d.desc+' · ':'')+d.brief+(d.events&&eventCursor<d.events.length?' Prueba actual: '+d.events[eventCursor].scenario:'');
 $('energy').textContent=(d.budget-spend())+' / '+d.budget;$('meter').style.transform='scaleX('+((d.budget-spend())/d.budget)+')';
 $('capacity').textContent=world==='aws'?(simulation&&simulation.failedId!==null?simulation.normalCapacity+' → '+simulation.capacity+' u. (prueba)':evaluation.normalCapacity+' u. normales'):simulation?.normalCapacity!=null?simulation.normalCapacity+' → '+simulation.capacity+' u. (juego)':'';
 $('boardStatus').textContent=running?'Simulando':result===true?'Misión resuelta':result===false?'Requiere revisión':eventCursor>0?'Evento superado':'En construcción';
 const eventPanel=$('eventSequence');eventPanel.classList.toggle('hidden',!d.events);
 if(d.events)eventPanel.innerHTML=d.events.map((e,i)=>'<div class="event-step '+(i<eventCursor?'passed':i===eventCursor?(result===false?'rejected':'current'):'')+'"><span class="event-number">'+(i<eventCursor?'✓':i+1)+'</span><span><strong>'+e.title+'</strong><small>'+ (i<eventCursor?'Superado':i===eventCursor?(running?'Simulando…':result===false?'Reintentar':e.scenario):'Pendiente')+'</small></span></div>').join('');
 $('requirements').innerHTML=d.requirements.map((s,i)=>{
  const passed=d.events?(i===0?eventCursor>0:i<=eventCursor):result!==null&&evaluation.checks[i];
  return '<li><span class="'+(passed?'check':'wait')+'">'+(passed?'✓':'○')+'</span><span>'+s+'</span></li>';
 }).join('');
 $('cards').innerHTML=Object.entries(d.catalog).map(([key,t])=>{
  const hidden=blind(),tone=hidden?'#94abc4':t.tone;
  return '<button class="card '+(world==='tutorial'&&phase===1&&key==='app'?'guided':'')+(hidden?' mystery-card':'')+'" data-card="'+key+'" style="--tone:'+tone+'" draggable="'+cardEnabled(key)+'" aria-pressed="'+(hand===key)+'" '+(!cardEnabled(key)?'disabled':'')+'><span class="family">'+(hidden?'Servicio':family[t.icon])+'</span><span class="card-top">'+(hidden?'<span class="mystery-emblem" aria-hidden="true">R</span>':mini(t.icon,t.tone))+'<span class="cost">ϟ '+t.cost+'</span></span><strong>'+t.name+'</strong>'+(hidden?'':'<small>'+t.desc+'</small>')+'<span class="add">'+cardStatus(key)+'</span></button>';
 }).join('');
 const removable=selected!==null&&selected!==0&&nodes.some(n=>n.id===selected)&&world!=='tutorial'&&!hand&&!running;
 $('remove').disabled=!removable;$('remove').classList.toggle('hidden',!removable);
 $('replace').classList.toggle('hidden',pending===null);
 $('cancel').classList.toggle('hidden',!hand&&pending===null||world==='tutorial');
 $('toggleFailure').classList.toggle('hidden',!!d.events||!(isAws(world)||isSystem(world))||simulation?.failedId==null);$('toggleFailure').textContent=failed===null?'Ver caída':'Ver estado normal';$('toggleFailure').disabled=running;
 $('simulate').disabled=running||(world==='tutorial'&&phase!==3);$('simulate').textContent=d.events?'Probar evento '+Math.min(eventCursor+1,d.events.length)+'/'+d.events.length:'Validar solución';$('reset').disabled=running;
 $('previousMission').classList.toggle('hidden',!campaignOrder(world).length);$('previousMission').disabled=running||!previousMission();
 const advance=result===true&&world!=='tutorial';$('simulate').classList.toggle('hidden',advance);$('advanceMission').classList.toggle('hidden',!advance);$('advanceMission').textContent=world==='claude'||world===AWS_ORDER.at(-1)||world===SYSTEM_ORDER.at(-1)?'Repasar conceptos →':'Siguiente misión →';
 $('instruction').textContent=!hand&&d.events&&result!==true?'Evento '+Math.min(eventCursor+1,d.events.length)+' de '+d.events.length+' · '+(d.events[eventCursor]?.scenario||'Todas las pruebas superadas'):hand?(blind()?'Elegí un espacio para ':'Elegí un espacio iluminado para ')+m().catalog[hand].name:result===true?(world==='tutorial'?'Continuá con Siguiente misión.':world==='claude'?'Laboratorio validado. Repasá los conceptos de esta misión.':world==='aws'?'Servicio disponible con capacidad reducida. Continuá con la siguiente misión.':'Solución validada. Continuá con la siguiente misión.'):slots().some(s=>s.required&&!nodes.some(n=>n.id===s.id))?'Colocá el servicio requerido. Los enlaces se activan solos.':'Configuración completa. Validá la solución.';
 $('linkList').innerHTML=wiring().map(([a,b])=>{const info=relation(a,b),active=has(a,b),down=active&&(failed===a||failed===b);return '<div class="link-entry '+(down?'link-warning':active?'':'link-pending')+'"><strong>'+nodeName(a)+' → '+nodeName(b)+'</strong><span>'+(down?'Interrumpida por caída simulada':active?'Activa':'Pendiente')+(blind()&&!active?'':' · '+(info?.label||'Conexión'))+'</span>'+(blind()?'':'<small>'+(info?.description||'')+'</small>')+'</div>';}).join('');
 const required=slots().filter(s=>s.required),filled=required.filter(s=>nodes.some(n=>n.id===s.id)).length;
 $('labProgress').textContent=filled+'/'+required.length; $('labProgress').title=filled+' de '+required.length+' servicios requeridos';
 $('labProgress').classList.toggle('complete',filled===required.length);
 $('labProgress').setAttribute('aria-label',filled+' de '+required.length+' servicios requeridos colocados');
 const stage=filled===required.length?3:2;document.querySelectorAll('[data-lab-stage]').forEach(e=>{const n=Number(e.dataset.labStage);e.classList.toggle('done',n<stage||n===3&&result===true);e.classList.toggle('current',n===stage);});
 $('redStage').className='red-stage '+(running?'alert':result===true?'success':result===false?'alert':'');
 $('redState').textContent=running?'SIMULACIÓN · EN VUELO':result===true?'ÉXITO · MISIÓN RESUELTA':result===false?'ALERTA · REVISAR':'INSPECTOR · LISTO';
 $('hint').textContent=hintLevel===1?'Mostrar servicio recomendado':'Pedir pista';
 const order=campaignOrder(world),count=order.filter(id=>completed.has(id)).length;
 $('campaignProgress').textContent=order.length?count+' / '+order.length+' completadas':'';
 $('campaignProgress').classList.toggle('hidden',!order.length);
 $('completionCount').textContent=isAws(world)?AWS_ORDER.filter(id=>completed.has(id)).length+' / '+AWS_ORDER.length+' AWS completadas':isSystem(world)?SYSTEM_ORDER.filter(id=>completed.has(id)).length+' / 60 System Design completadas':LAB_ORDER.filter(id=>completed.has(id)).length+' / '+LAB_ORDER.length+' completadas'+(skipped&&!completed.has('tutorial')?' · Tutorial omitido':'');
 document.querySelectorAll('button[data-world]').forEach(b=>b.classList.toggle('mission-done',(b.dataset.world==='aws'?AWS_ORDER.every(id=>completed.has(id)):b.dataset.world==='system'?SYSTEM_ORDER.every(id=>completed.has(id)):completed.has(b.dataset.world))));
 $('awsPicker').innerHTML=AWS_GROUPS.map((group,i)=>'<optgroup label="'+group+'">'+AWS_ORDER.slice(i*5,i*5+5).map((id,j)=>'<option value="'+id+'">'+(completed.has(id)?'✓ ':'')+String(i*5+j+1).padStart(2,'0')+' · '+worlds[id].title+(isAws(id)&&!worlds[id].title.endsWith(' · '+worlds[id].difficulty)?' · '+(worlds[id].difficulty||'Associate'):'')+'</option>').join('')+'</optgroup>').join('');$('systemPicker').innerHTML=SYSTEM_GROUPS.map((group,i)=>'<optgroup label="'+group+'">'+SYSTEM_ORDER.slice(i*6,i*6+6).map((id,j)=>'<option value="'+id+'">'+(completed.has(id)?'✓ ':'')+String(i*6+j+1).padStart(2,'0')+' · '+worlds[id].title+(isAws(id)&&!worlds[id].title.endsWith(' · '+worlds[id].difficulty)?' · '+(worlds[id].difficulty||'Associate'):'')+'</option>').join('')+'</optgroup>').join('');renderGuide();redraw();renderSlotMenu();$('events').innerHTML=logs.slice(-4).map((s,i)=>'<div class="event"><time>'+String(Math.max(1,logs.length-Math.min(4,logs.length)+i+1)).padStart(2,'0')+'</time><strong>'+s+'</strong></div>').join('');
 if(focusSelector)document.querySelector(focusSelector)?.focus({preventScroll:true});saveProgress();
}
function birdTo(x,y,state=''){const b=$('boardRed');b.style.setProperty('--bird-x',x+'%');b.style.setProperty('--bird-y',y+'%');b.className='board-red '+state;}
function inspectNode(id,state='inspect'){const [x,y]=positions()[id];birdTo(x,Math.max(17,y-24),state);}
function terrain(){let grid='',pads='';for(let i=0;i<10;i++){const x=70+i*72.22,y=325+i*10.33;grid+='<path class="gridline" d="M'+x+' '+y+' '+(x+250)+' '+(y-262)+'"/>';}for(let i=0;i<9;i++){const x=70+i*31.25,y=325-i*32.75;grid+='<path class="gridline" d="M'+x+' '+y+' '+(x+650)+' '+(y+93)+'"/>';}for(let i=0;i<15;i++)pads+='<path class="pad" d="M'+(105+i*39)+' '+(322+i*5.7)+'l10 2-5 5-10-2Z"/>';$('terrainGrid').innerHTML=grid;$('terrainPads').innerHTML=pads;}
function chooseMode(value){
 mode=value;if(value!=='play'&&zen)setZen(false);renderGuide();if(value!=='play'){$('missionInfo').classList.remove('info-visible');$('infoToggle').setAttribute('aria-expanded','false');}document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===value));
 ['play','deck','learn','interview','library'].forEach(id=>$(id).classList.toggle('hidden',value==='play'?!['play','deck'].includes(id):id!==value));
 $('learn').innerHTML='<header class="reading-head"><span class="reading-label">LEARN · REPASO</span><h2>Conceptos en esta misión</h2><p>'+m().learn+'</p></header><h3>Servicios y decisiones</h3><ul class="concept-list">'+Object.values(m().catalog).map(t=>'<li>'+mini(t.icon,t.tone)+'<div><strong>'+t.name+'</strong><p>'+t.desc+'</p></div></li>').join('')+'</ul>'+(m().reference?'<p><a href="'+m().reference+'" target="_blank" rel="noopener noreferrer">Material de referencia ↗</a></p>':'')+'<button class="primary" id="backPlay">Volver al tablero</button>';
 $('interview').innerHTML='<header class="reading-head"><span class="reading-label">INTERVIEW · PRÁCTICA</span><h2>Practicá la explicación</h2><p>'+m().question+'</p></header><label for="answer">Tu respuesta (borrador local)</label><textarea id="answer" placeholder="Explicá tus decisiones y trade-offs..."></textarea><details><summary>Revisar conceptos clave</summary><p>'+m().learn+'</p></details>';
 $('answer').value=drafts[world]||'';$('answer').oninput=e=>{drafts[world]=e.target.value;saveProgress();};$('backPlay').onclick=()=>chooseMode('play');if(value==='play')redraw();if(value==='library')renderLibrary();
}
function simulateAdvanced(){
 if(running||result===true)return;
 running=true;result=null;failed=null;clearActions();const index=eventCursor;
 const event=m().events[index];feedback('Simulando: '+event.title+'…');$('redMessage').textContent=event.scenario;render();
 timer=setTimeout(async()=>{
  try{simulation=await cloudAttempt(index);}catch(e){running=false;feedback(e.message);render();return;}running=false;
  const outcome=simulation.events[index];failed=outcome.failedId;
  if(outcome.passed){eventCursor++;result=eventCursor===m().events.length?true:null;if(result)completed.add(world);}
  else result=false;
  log((outcome.passed?'✓ ':'✕ ')+event.title+' · '+outcome.detail);
  $('redMessage').textContent=outcome.feedback;
  feedback((outcome.passed?'Evento superado. ':'Revisá la arquitectura. ')+outcome.feedback+' '+outcome.detail);
  render();if(result===true)void acknowledge('¡Misión completada!');const target=failed??nodes.find(n=>n.id!==0)?.id??0;inspectNode(target,outcome.passed?'success':'alert');
 },550);
}
function simulate(){
 if(m().events){simulateAdvanced();return;}
 if(running||(world==='tutorial'&&phase!==3))return;
 running=true;invalidate();clearActions();feedback('Validando arquitectura…');log(scenario(world)?'Evento de la misión':world==='tutorial'?'Prueba de conexión web':world==='aws'?'Pico de tráfico: 80 unidades':world==='system'?'Evento: lectura repetida':'Evento: solicitud de herramienta');
 $('redMessage').textContent='Estoy recorriendo las conexiones y comprobando los requisitos.';render();
 const target=scenario(world)?nodes.find(n=>n.id!==0)||nodes[0]:nodes.find(n=>n.kind===(world==='tutorial'||world==='aws'?'app':world==='system'?'db':'tool'))||nodes[0];
 inspectNode(target.id,'alert');
 timer=setTimeout(async()=>{try{simulation=await cloudAttempt(0);}catch(e){running=false;feedback(e.message);render();return;}running=false;result=simulation.checks.every(Boolean);failed=result?null:simulation.failedId;if(result)completed.add(world);
 if(simulation.failedId!==null)log('Caída simulada: '+nodeName(simulation.failedId)+' · '+simulation.capacity+' u. disponibles');
 if(simulation.event)log(simulation.event);
 log(result?'Todos los objetivos cumplidos':'Detectado: '+m().requirements[simulation.checks.indexOf(false)]);
 const awsSummary=simulation.event|| (world==='aws'&&simulation.failedId!==null?'Caída simulada de una EC2. Capacidad: '+simulation.normalCapacity+' → '+simulation.capacity+' u.'+(result?' La otra instancia mantiene el servicio.':' No se cumplen todos los requisitos.'):'');
 $('redMessage').textContent=awsSummary|| (result?'¡Bien hecho! Cumpliste los objetivos de esta simulación.':m().hint);
 feedback((simulation.event?(result?'Validación correcta. '+simulation.event:'Revisá: '+m().requirements[simulation.checks.indexOf(false)]):awsSummary)||(result?(world==='tutorial'?'Validación correcta. Continuá con Siguiente misión.':'Validación correcta.'):'Revisá: '+m().requirements[simulation.checks.indexOf(false)]));render();if(result===true)void acknowledge('¡Misión completada!');inspectNode(failed??target.id,result?'success':'alert');
 },1250);
}
terrain();$('logo').innerHTML=bird();$('logo').querySelector('svg').classList.remove('bird');$('redArt').innerHTML=bird();$('boardRed').innerHTML=bird();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.world)switchWorld(b.dataset.world==='aws'?(isAws(world)?world:firstAws()):b.dataset.world==='system'?(isSystem(world)?world:firstSystem()):b.dataset.world);if(b.dataset.mode)chooseMode(b.dataset.mode);if(b.dataset.card)chooseCard(b.dataset.card);if(b.dataset.slot!==undefined)clickSlot(Number(b.dataset.slot));if(b.dataset.slotKind&&selected!==null)put(selected,b.dataset.slotKind);if(b.dataset.slotAction==='close')closeSlotMenu();if(b.dataset.slotAction==='remove')$('remove').click();if(b.dataset.slotAction==='failure')$('toggleFailure').click();if(b.dataset.slotAction==='hint'){requestHint();closeSlotMenu();info(true);}});
document.addEventListener('dragstart',e=>{const card=e.target.closest('[data-card]');if(!card)return;if(!cardEnabled(card.dataset.card)||world==='tutorial'&&phase!==2){e.preventDefault();if(world==='tutorial'&&phase===1)chooseCard(card.dataset.card);return;}if(world==='tutorial'&&card.dataset.card!=='app'){e.preventDefault();feedback('Elegí EC2.');return;}clearActions();hand=card.dataset.card;e.dataTransfer.setData('text/plain',hand);e.dataTransfer.effectAllowed='copy';redraw();renderGuide();});
document.addEventListener('dragover',e=>{const slot=e.target.closest('[data-slot]');if(slot&&hand){e.preventDefault();e.dataTransfer.dropEffect=blind()?'copy':available(Number(slot.dataset.slot),hand)?'copy':'none';}});
document.addEventListener('drop',e=>{const slot=e.target.closest('[data-slot]');if(slot&&hand){e.preventDefault();put(Number(slot.dataset.slot),hand);}});
document.addEventListener('dragend',()=>{if(hand&&pending===null&&world!=='tutorial'){hand=null;render();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected!==null&&!$('slotMenu').classList.contains('hidden')){closeSlotMenu();return;}if(e.key==='Escape'&&world!=='tutorial'&&!$('missionInfo').classList.contains('info-visible')){clearActions();feedback('Acción cancelada.');render();}});
$('replace').onclick=()=>{if(pending!==null&&hand)put(pending,hand,true);};$('cancel').onclick=()=>{clearActions();syncEdges();feedback('Acción cancelada.');render();};
$('remove').onclick=async()=>{if(selected===null||selected===0||running||world==='tutorial')return;const n=nodes.find(n=>n.id===selected),mission=world;if(!n)return;if(!await labConfirm('¿Quitar '+type(n).name+'?','Sus enlaces quedarán pendientes.','Quitar')||running||world!==mission||!nodes.some(x=>x.id===n.id&&x.kind===n.kind))return;nodes=nodes.filter(x=>x.id!==n.id);syncEdges();clearActions();invalidate();log('Componente retirado');feedback(account?'Guardando cambio…':'Componente retirado.');render();void acknowledge('Componente retirado');};
$('hint').onclick=requestHint; $('quickHint').onclick=()=>{requestHint();info(true);};$('skipTutorial').onclick=()=>{if(running)return;skipped=true;switchWorld(firstAws());};
$('toggleFailure').onclick=()=>{if(simulation?.failedId==null||running)return;failed=failed===null?simulation.failedId:null;feedback(failed===null?'Vista normal: '+simulation.normalCapacity+' u. de capacidad. Resultado de la prueba conservado.':'Vista de caída: '+simulation.capacity+' u. de capacidad restante.');render();};
$('advanceMission').onclick=()=>{if(result!==true||running)return;if(isAws(world)){const next=AWS_ORDER[AWS_ORDER.indexOf(world)+1];if(next)switchWorld(next);else chooseMode('learn');}else if(isSystem(world)){const next=SYSTEM_ORDER[SYSTEM_ORDER.indexOf(world)+1];if(next)switchWorld(next);else chooseMode('learn');}else if(world==='claude')chooseMode('learn');};
$('previousMission').onclick=()=>{const previous=previousMission();if(previous&&!running)switchWorld(previous);};
$('previousStep').onclick=()=>{if(world==='tutorial'&&phase>1&&!running){phase--;clearActions();feedback('');render();}};
$('nextMission').onclick=nextStep;$('reset').onclick=async()=>{const mission=world;if(running)return;if(nodes.length>1&&!await labConfirm('¿Reiniciar misión?','Se reiniciará el tablero actual. Tu historial de misiones y favoritos se conserva.','Reiniciar'))return;if(!running&&world===mission){reset();void acknowledge('Misión reiniciada');}};$('simulate').onclick=simulate;
$('exportProgress').onclick=()=>{
 saveProgress();
 const blob=new Blob([encodeProgress({completed:[...completed],lastWorld:world,lastByCampaign,skipped,missions:saved,drafts,favorites:[...favorites],architectures})],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='red-bird-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 $('backupStatus').textContent='Avance exportado. El archivo puede contener tus borradores privados.';
};
$('recoverBackup').onclick=()=>{if(!account)return;const data=localStorage.getItem(storageKey+':unsynced');if(!data)return;const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='red-bird-unsynced.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('importProgress').onclick=()=>$('progressFile').click();
$('progressFile').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file||running)return;
 try{
  if(file.size>4_000_000)throw new Error('Archivo demasiado grande.');
  const raw=await file.text(),parsed=JSON.parse(raw);
  if(parsed?.version!==1)throw new Error('Versión de avance no compatible.');
  const incoming=decodeProgress(raw,worlds,blueprints);
  if(!Object.keys(incoming.missions).length&&!Object.keys(incoming.drafts).length)throw new Error('No hay partidas válidas en el archivo.');
  saveProgress();
  if(account)throw new Error('La importación está disponible solo para invitados.');
  const current=decodeProgress(localStorage.getItem(LAB_STORAGE),worlds,blueprints);
  const merged=mergeProgress(current,incoming);if(merged.architectures.length>500)throw new Error("La combinación supera 500 planos. No se modificó tu avance.");
  localStorage.setItem(LAB_STORAGE,encodeProgress(merged));
  location.reload();
 }catch(error){$('backupStatus').textContent=error instanceof Error?error.message:'No se pudo importar el archivo.';}
};
$('theme').onclick=()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';syncChromeTheme();};
$('zenToggle').onclick=()=>setZen(!zen);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{zenBeforeFullscreen=zen;setZen(true);await document.documentElement.requestFullscreen();}}catch{if(zenBeforeFullscreen!==null)setZen(zenBeforeFullscreen);zenBeforeFullscreen=null;feedback('El navegador no permite pantalla completa.');}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&zenBeforeFullscreen!==null){setZen(zenBeforeFullscreen);zenBeforeFullscreen=null;}});
const toolsMenu=$('boardTools');
toolsMenu.addEventListener('click',event=>{if(event.target.closest('.board-tools-popup button')){toolsMenu.open=false;if(!$('saveDialog').open)toolsMenu.querySelector('summary').focus({preventScroll:true});}});
document.addEventListener('click',event=>{if(toolsMenu.open&&!toolsMenu.contains(event.target))toolsMenu.open=false;});
document.addEventListener('keydown',event=>{if(event.key!=='Escape'||window.Swal?.isVisible())return;if(toolsMenu.open){toolsMenu.open=false;toolsMenu.querySelector('summary').focus();return;}if(zen&&!$('missionInfo').classList.contains('info-visible')&&$('slotMenu').classList.contains('hidden')){setZen(false);$('zenToggle').focus();}});
window.addEventListener('resize',redraw);
let redrawFrame;new ResizeObserver(()=>{cancelAnimationFrame(redrawFrame);redrawFrame=requestAnimationFrame(redraw)}).observe($('canvas'));
function info(open){$('missionInfo').classList.toggle('info-visible',open);$('infoToggle').setAttribute('aria-expanded',open);if(open)$('closeInfo').focus();else $('infoToggle').focus();}
$('infoToggle').onclick=()=>info(!$('missionInfo').classList.contains('info-visible'));$('closeInfo').onclick=()=>info(false);
$('worldPicker').onchange=e=>{switchWorld(e.target.value==='aws'?firstAws():e.target.value==='system'?firstSystem():e.target.value);e.target.value=worldFamily(world);};$('awsPicker').onchange=e=>{switchWorld(e.target.value);e.target.value=world;};$('systemPicker').onchange=e=>{switchWorld(e.target.value);e.target.value=world;};$('modePicker').onchange=e=>chooseMode(e.target.value);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('missionInfo').classList.contains('info-visible'))info(false);});
function view(scene){$('rotateView').classList.toggle('hidden',!scene||!window.redScene);$('canvas').classList.toggle('scene',scene);$('canvas').classList.toggle('map',!scene);$('sceneView').setAttribute('aria-pressed',scene);$('mapView').setAttribute('aria-pressed',!scene);redraw();}
$('orientationView').onclick=()=>{orientation=orientation==='vertical'?'horizontal':'vertical';try{localStorage.setItem('red-bird-orientation',orientation);}catch{}$('orientationView').textContent=orientation==='vertical'?'Vertical':'Horizontal';$('orientationView').setAttribute('aria-label','Orientación actual: '+orientation+'. Cambiar orientación');redraw();};
$('orientationView').textContent=orientation==='vertical'?'Vertical':'Horizontal';
$('orientationView').setAttribute('aria-label','Orientación actual: '+orientation+'. Cambiar orientación');
$('sceneView').onclick=()=>view(true);$('mapView').onclick=()=>view(false);$('rotateView').onclick=()=>window.redScene?.rotate();window.addEventListener('red-scene-ready',redraw);
let patrol=0;setInterval(()=>{if(!running&&selected===null&&!hand&&result===null&&mode==='play'&&world!=='tutorial'){const [x,y]=[[25,22],[48,16],[83,24],[72,35]][patrol++%4];birdTo(x,y);}},4000);
function libraryItems(){
 const query=($('librarySearch')?.value||'').trim().toLowerCase(),campaign=$('libraryCampaign')?.value||'',difficulty=$('libraryDifficulty')?.value||'',status=$('libraryStatus')?.value||'';
 const match=id=>{const d=worlds[id];return d&&(!campaign||worldFamily(id)===campaign)&&(!difficulty||(d.difficulty||'Associate')===difficulty)&&(!status||(completed.has(id)?'done':'pending')===status);};
 return {marks:[...favorites].filter(id=>match(id)&&(!query||[worlds[id].title,worlds[id].id].join(' ').toLowerCase().includes(query))),plans:architectures.filter(a=>match(a.missionId)&&(!query||[worlds[a.missionId].title,worlds[a.missionId].id,a.name].join(' ').toLowerCase().includes(query)))};
}
function renderLibrary(){
 const panel=$('library');
 panel.innerHTML='<div class="reading-head"><h2>Favorites & arquitecturas</h2><p>Guardá misiones y recuperá tus propios planos.</p><button id="closeLibrary">Volver al tablero</button></div><div class="library-filters"><input id="librarySearch" type="search" placeholder="Buscar diagramas" aria-label="Buscar diagramas"><select id="libraryCampaign" aria-label="Campaña"><option value="">Todas</option><option value="aws">AWS</option><option value="system">System Design</option></select><select id="libraryDifficulty" aria-label="Dificultad"><option value="">Dificultad</option><option>Foundations</option><option>Associate</option><option>Advanced</option><option>Architect</option></select><select id="libraryStatus" aria-label="Estado"><option value="">Estado</option><option value="done">Resueltas</option><option value="pending">Pendientes</option></select></div><div id="libraryList"></div>';
 for(const id of ['librarySearch','libraryCampaign','libraryDifficulty','libraryStatus'])$(id).oninput=renderLibraryList;
 $('closeLibrary').onclick=()=>chooseMode('play');renderLibraryList();
}
function renderLibraryList(){
 const {marks,plans}=libraryItems();
 const text=id=>escapeXml(worlds[id].title),meta=id=>escapeXml(worldFamily(id)==='aws'?'AWS · '+(worlds[id].difficulty||'Associate'):'System Design')+' · '+(completed.has(id)?'Resuelta':'Pendiente');
 $('libraryList').innerHTML='<h3>Misiones favoritas · '+marks.length+'</h3><div class="library-grid">'+(marks.map(id=>'<article class="library-card"><small>'+meta(id)+'</small><h4>'+text(id)+'</h4><div><button data-open-mission="'+id+'">Abrir misión</button><button data-unfavorite="'+id+'" aria-label="Quitar favorito '+text(id)+'">Quitar</button></div></article>').join('')||'<p class="muted">Todavía no hay favoritos que coincidan.</p>')+'</div><h3>Arquitecturas guardadas · '+plans.length+'</h3><div class="library-grid">'+(plans.map(a=>'<article class="library-card"><small>'+meta(a.missionId)+'</small><h4>'+escapeXml(a.name)+'</h4><p>'+text(a.missionId)+' · '+escapeXml(new Date(a.createdAt).toLocaleDateString())+'</p><div><button data-open-plan="'+a.id+'">Recuperar plano</button><button data-delete-plan="'+a.id+'" aria-label="Eliminar plano '+escapeXml(a.name)+'">Eliminar</button></div></article>').join('')||'<p class="muted">Guardá una copia de tu tablero para revisarla después.</p>')+'</div>';
}
async function openPlan(id){
 const a=architectures.find(x=>x.id===id);if(!a||running)return;
 if(!await labConfirm('¿Recuperar este plano?','Reemplazará la configuración actual sin borrar la copia ni el historial.','Recuperar')||running||!architectures.some(x=>x.id===id))return;
 switchWorld(a.missionId);nodes=a.nodes.map(n=>({...n}));eventCursor=0;syncEdges();clearActions();invalidate();logs=['Plano guardado recuperado'];chooseMode('play');render();void acknowledge('Arquitectura recuperada');
}
function diagramText(){const size=orientation==='vertical'?[1000,1300]:[1440,800];const layout=projectDiagram(blueprints[world],orientation,size[0]-80,size[1]-150,!!m().events);layout.relationships=Object.fromEntries(edges.map(([a,b])=>[a+':'+b,relation(a,b)?.label||'Dependencia']));return diagramSvg(m(),layout,nodes,edges);}
function downloadBlob(blob,extension){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='red-bird-'+world+'.'+extension;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function exportDiagram(format){
 const svg=diagramText();
 if(format==='svg'){downloadBlob(new Blob([svg],{type:'image/svg+xml'}),'svg');return;}
 if(format==='print'){const printWindow=window.open('','_blank');if(!printWindow){$('exportStatus').textContent='Permití ventanas emergentes para imprimir.';return;}printWindow.document.write('<!doctype html><html><head><title>Red Bird Lab</title><style>@page{size:'+ (orientation==='vertical'?'portrait':'landscape') +';margin:10mm}body{margin:0}svg{width:100%;height:auto}</style></head><body>'+svg+'</body></html>');printWindow.document.close();printWindow.focus();setTimeout(()=>printWindow.print(),250);return;}
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;canvas.getContext('2d').drawImage(img,0,0);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('No se pudo crear la imagen.');downloadBlob(blob,'png');}finally{URL.revokeObjectURL(url);}
}
$('openLibrary').onclick=()=>chooseMode('library');
$('favoriteMission').onclick=()=>{if(favorites.has(world))favorites.delete(world);else favorites.add(world);const mission=world,marked=favorites.has(mission),message=marked?'Diagrama añadido a favoritos':'Diagrama retirado de favoritos';feedback(account?'Guardando favorito…':message);render();void acknowledge(message,()=>favorites.has(mission)===marked);};
$('saveArchitecture').onclick=()=>{$('planName').value=m().title;$('saveDialog').showModal();};
$('cancelSave').onclick=()=>$('saveDialog').close();
$('savePlanForm').onsubmit=e=>{e.preventDefault();const name=$('planName').value.trim();if(!name)return;if(architectures.length>=500){feedback('La biblioteca admite 500 planos.');$('saveDialog').close();return;}architectures.push({id:crypto.randomUUID(),missionId:world,name:name.slice(0,100),nodes:nodes.map(n=>({...n})),createdAt:new Date().toISOString()});$('saveDialog').close();feedback(account?'Guardando arquitectura…':'Copia de arquitectura guardada.');saveProgress();void acknowledge('Arquitectura guardada');};
$('downloadDiagram').onclick=()=>$('exportDialog').showModal();
$('exportDialog').addEventListener('click',async e=>{const b=e.target.closest('[data-export]');if(!b)return;try{await exportDiagram(b.dataset.export);$('exportDialog').close();if(b.dataset.export!=='print')labToast('Diagrama descargado');}catch{$('exportStatus').textContent='No se pudo exportar el diagrama.';labToast('No se pudo exportar el diagrama','error');}});
$('library').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.openMission){switchWorld(b.dataset.openMission);chooseMode('play');}if(b.dataset.unfavorite){favorites.delete(b.dataset.unfavorite);saveProgress();renderLibraryList();}if(b.dataset.openPlan)openPlan(b.dataset.openPlan);if(b.dataset.deletePlan&&await labConfirm('¿Eliminar esta copia guardada?','Esta copia se eliminará de la biblioteca. Tu misión y el historial no cambiarán.','Eliminar')){const i=architectures.findIndex(a=>a.id===b.dataset.deletePlan);if(i>=0){architectures.splice(i,1);saveProgress();renderLibraryList();void acknowledge('Arquitectura eliminada');}}});
window.addEventListener('beforeunload',e=>{if(account&&syncActive){e.preventDefault();e.returnValue='';}});
window.addEventListener('focus',async()=>{if(!initialized||!location.pathname.startsWith('/architecture-game/'))return;try{const r=await fetch('/api/game/state',{cache:'no-store'});if(r.ok){const d=await r.json();if((d.authenticated?d.accountId:null)!==account)location.reload();}}catch{}});
$('loadRetry').onclick=startGame;setZen(false);syncChromeTheme();startGame();
