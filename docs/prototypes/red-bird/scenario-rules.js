// Shared declarative architecture rules; independent of the DOM.
const tone={compute:'#ffb46d',balance:'#60c7ed',data:'#c3a0ff',cache:'#66d7ae',queue:'#60c7ed',guard:'#66d7ae',model:'#ffb46d',tool:'#c3a0ff'};
function buildScenario(services,meta,title,brief,roles,links,distractors,event,lesson,question,reference,initial=[]){
 const catalog={};
 for(const kind of [...new Set([...roles.map(r=>r[0]),...distractors])].sort()){
  const [name,icon,cost,desc]=services[kind];catalog[kind]={name,icon,cost,desc,tone:tone[icon]};
 }
 const cols=roles.length<=3?roles.length+1:4;
 const slots=[{id:0,x:10,y:50,label:'Entrada / contexto',kinds:['source']},...roles.map(([kind,label],i)=>{
  const col=roles.length<=3?i+1:1+i%3,row=roles.length<=3?0:Math.floor(i/3);
  return {id:i+1,x:10+col*80/(cols-1),y:roles.length<=3?50:row===0?24:76,label,kinds:[kind],required:true};
 })];
 // Arrange by dependency depth, retaining branches on separate rows.
 const depth={0:0};
 for(let pass=0;pass<slots.length;pass++)for(const [a,b] of links)if(depth[a]!==undefined)depth[b]=Math.max(depth[b]||0,depth[a]+1);
 const maxDepth=Math.max(...Object.values(depth),1);
 const groups={};
 for(const slot of slots){const d=depth[slot.id]??0;(groups[d]??=[]).push(slot);}
 for(const [d,group] of Object.entries(groups))group.forEach((slot,i)=>{slot.x=10+Number(d)*80/maxDepth;slot.y=group.length===1?50:group.length===2?25+i*50:15+i*70/(group.length-1);});
 const relationships=Object.fromEntries(links.map(([a,b,label])=>[a+':'+b,label]));
 return {...meta,title,desc:brief,brief,budget:roles.reduce((s,[kind])=>s+catalog[kind].cost,0)+1,catalog,initial:[],start:initial.map(i=>({id:i,kind:roles[i-1][0]})),requirements:roles.map(([,label])=>label).concat('Dependencias completas y presupuesto respetado'),hint:'Revisá qué función debe cumplir el espacio pendiente.',learn:lesson,question,reference,event,blueprint:{slots,wiring:links.map(([a,b])=>[a,b]),relationships}};
}
function scenarioRelation(m,from,to,fromId,toId){if(!m)return null;
 const b=m.blueprint;const edge=b.wiring.find(([x,y])=>(fromId===undefined||x===fromId&&y===toId)&&b.slots.find(s=>s.id===x).kinds.includes(from)&&b.slots.find(s=>s.id===y).kinds.includes(to));
 return edge?{label:b.relationships[edge.join(':')],description:'Dependencia prevista: '+b.relationships[edge.join(':')]}:null;
}
function evaluateScenario(m,nodes,edges){
 const b=m.blueprint;
 const filled=s=>nodes.some(n=>n.id===s.id&&s.kinds.includes(n.kind));
 const spend=nodes.reduce((total,n)=>total+(m.catalog[n.kind]?.cost||0),0);
 const connected=b.wiring.every(([a,c])=>edges.some(([x,y])=>x===a&&y===c));
 const checks=[...b.slots.filter(s=>s.required).map(filled),connected&&edges.length===b.wiring.length&&spend<=m.budget&&nodes.length===b.slots.length&&filled(b.slots[0])];
 const passed=checks.every(Boolean);
 const event=passed?m.event:'Evento no superado: '+m.requirements[checks.indexOf(false)]+'.';
 return {checks,failedId:null,event,spent:spend};
}
if(typeof module!=='undefined')module.exports={buildScenario,scenarioRelation,evaluateScenario};
