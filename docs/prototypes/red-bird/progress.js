/* Versioned, browser-local study progress. Never trust stored node IDs or results. */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const progressLibrary=typeof module!=='undefined'?require('./library-rules.js'):{decodeLibrary};
const LAB_ORDER=['tutorial',...(typeof AWS_ORDER!=='undefined'?AWS_ORDER:['aws']),...(typeof SYSTEM_ORDER!=='undefined'?SYSTEM_ORDER:['system'])];
function emptyProgress(){return {completed:[],lastWorld:'tutorial',lastByCampaign:{},skipped:false,missions:{},drafts:{},favorites:[],architectures:[]};}
function progressCampaign(id){
 return id==='aws'||/^aws-\d{2}$/.test(id)?'aws':id==='system'||/^sd-\d{2}$/.test(id)?'system':null;
}
function campaignMission(order,completed,last){
 return order.includes(last)?last:order.find(id=>!completed.includes(id))||order[0];
}
function decodeProgress(raw,worlds,blueprints){
 const clean=emptyProgress();
 try{
  const data=JSON.parse(raw||'null');if(!data||data.version!==1)return clean;
  clean.lastWorld=Object.hasOwn(worlds,data.lastWorld)?data.lastWorld:'tutorial';
  clean.skipped=data.skipped===true;
  for(const campaign of ['aws','system']){
   const id=data.lastByCampaign?.[campaign];
   if(typeof id==='string'&&Object.hasOwn(worlds,id)&&progressCampaign(id)===campaign)clean.lastByCampaign[campaign]=id;
  }
  const lastCampaign=progressCampaign(clean.lastWorld);
  if(lastCampaign)clean.lastByCampaign[lastCampaign]=clean.lastWorld;
  const known=Object.keys(worlds);
  clean.completed=known.filter(k=>Array.isArray(data.completed)&&data.completed.includes(k));
  for(const key of known){
   const mission=data.missions?.[key],layout=blueprints[key]?.slots,catalog=worlds[key]?.catalog;
   if(mission&&Array.isArray(mission.nodes)&&layout&&catalog){
    let total=0,valid=true;const used=new Set(),nodes=[];
    for(const n of mission.nodes){
     const slot=layout.find(s=>s.id===n?.id);
     if(!slot||used.has(n.id)||!slot.kinds?.includes(n.kind)||n.id!==0&&!Object.hasOwn(catalog,n.kind)){valid=false;break;}
     used.add(n.id);nodes.push({id:n.id,kind:n.kind});total+=n.id===0?0:catalog[n.kind].cost;
    }
    if(valid&&used.has(0)&&total<=worlds[key].budget){
     const placed=nodes.some(n=>n.id===1&&n.kind==='app');
     const phase=key==='tutorial'?(placed&&mission.phase===3?3:mission.phase===2?2:1):1;
     const eventCursor=Number.isInteger(mission.eventCursor)?Math.max(0,Math.min(worlds[key].events?.length||0,mission.eventCursor)):0;
     clean.missions[key]={nodes,phase,eventCursor,validated:mission.validated===true,passed:mission.passed===true,showFailure:mission.showFailure===true,hand:key==='tutorial'&&phase<=2&&mission.hand==='app'?'app':null};
    }
   }
   if(typeof data.drafts?.[key]==='string')clean.drafts[key]=data.drafts[key].slice(0,20000);
  }
  clean.completed=clean.completed.filter(k=>Object.hasOwn(clean.missions,k));
  Object.assign(clean,progressLibrary.decodeLibrary(data,worlds,blueprints));
 }catch{return emptyProgress();}
 return clean;
}
// Imported progress never overwrites an existing draft or completed snapshot.
function mergeProgress(current,incoming){
 const missions={...incoming.missions,...current.missions};
 for(const id of incoming.completed){
  if(!current.completed.includes(id)&&incoming.missions[id])missions[id]=incoming.missions[id];
 }
 return {completed:[...new Set([...current.completed,...incoming.completed])],lastWorld:incoming.lastWorld,lastByCampaign:{...current.lastByCampaign,...incoming.lastByCampaign},skipped:current.skipped||incoming.skipped,missions,favorites:[...new Set([...(incoming.favorites||[]),...(current.favorites||[])])],architectures:[...new Map([...(incoming.architectures||[]),...(current.architectures||[])].map(a=>[a.id,a])).values()],drafts:{...incoming.drafts,...current.drafts}};
}
function encodeProgress(data){return JSON.stringify({version:1,...data});}
function resumeWorld(data){
 if(data.lastWorld!=='tutorial'&&LAB_ORDER.includes(data.lastWorld))return data.lastWorld;
 if(!data.skipped&&!data.completed.includes('tutorial')&&data.lastWorld==='tutorial')return 'tutorial';
 return LAB_ORDER.slice(1).find(k=>!data.completed.includes(k))||(data.lastWorld==='tutorial'||!LAB_ORDER.includes(data.lastWorld)?LAB_ORDER[1]:data.lastWorld);
}
if(typeof module!=='undefined')module.exports={decodeProgress,resumeWorld,encodeProgress,mergeProgress,campaignMission,progressCampaign};
