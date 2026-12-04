// Shared, safe persistence helpers and self-contained study diagram export.
function escapeXml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));}
function validPlan(missionId,nodes,worlds,blueprints){
 const m=worlds[missionId],b=blueprints[missionId];
 if(!m||!b||missionId==='claude'||!Array.isArray(nodes)||nodes.length>b.slots.length)return null;
 const seen=new Set();let cost=0;
 for(const n of nodes){
  if(!n||!Number.isInteger(n.id)||typeof n.kind!=='string'||seen.has(n.id)||!b.slots.some(s=>s.id===n.id&&s.kinds.includes(n.kind)))return null;
  if(n.id!==0&&!Object.hasOwn(m.catalog,n.kind))return null;
  seen.add(n.id);cost+=n.id===0?0:m.catalog[n.kind].cost;
 }
 if(!seen.has(0)||cost>m.budget)return null;
 return nodes.map(n=>({id:n.id,kind:n.kind}));
}
function decodeLibrary(data,worlds,blueprints){
 const favorites=[...new Set((Array.isArray(data?.favorites)?data.favorites:[]).filter(id=>typeof id==='string'&&id!=='claude'&&Object.hasOwn(worlds,id)))];
 const architectures=[],seen=new Set();
 for(const item of (Array.isArray(data?.architectures)?data.architectures.slice(0,500):[])){
  if(!item||typeof item.id!=='string'||!/^[a-zA-Z0-9_-]{8,100}$/.test(item.id)||seen.has(item.id)||typeof item.missionId!=='string'||typeof item.name!=='string'||!item.name.trim()||typeof item.createdAt!=='string'||!Number.isFinite(Date.parse(item.createdAt)))continue;
  const nodes=validPlan(item.missionId,item.nodes,worlds,blueprints);if(!nodes)continue;
  seen.add(item.id);architectures.push({id:item.id,missionId:item.missionId,name:item.name.trim().slice(0,100),createdAt:item.createdAt,nodes});
 }
 return {favorites,architectures};
}
// eslint-disable-next-line @typescript-eslint/no-require-imports
const exportLayout=typeof module!=='undefined'?require('./diagram-layout.js'):{routeDiagramEdge};
function diagramSvg(mission,blueprint,nodes,edges){
 const vertical=blueprint.orientation==='vertical',width=vertical?1000:1440,height=vertical?1300:800,margin=40,top=95,boardHeight=height-150,boardWidth=width-2*margin,cardW=Math.min(132,blueprint.nodeWidth||132),cardH=Math.min(58,blueprint.nodeHeight||58);
 const coord=id=>{const s=blueprint.slots.find(x=>x.id===id);return s?[margin+s.x/100*boardWidth,top+s.y/100*boardHeight]:null;};
 const zone=(blueprint.zones||[]).map(z=>'<g><rect x="'+(margin+z.x/100*boardWidth)+'" y="'+(top+z.y/100*boardHeight)+'" width="'+z.w/100*boardWidth+'" height="'+z.h/100*boardHeight+'" rx="10" fill="#f1f5f9" stroke="#64748b" stroke-dasharray="5 5"/><text x="'+(margin+z.x/100*boardWidth+10)+'" y="'+(top+z.y/100*boardHeight+19)+'" font-size="13" font-weight="700" fill="#475569">'+escapeXml(z.name)+'</text></g>').join('');
 const present=new Set(nodes.map(n=>n.id));
 const connections=edges.filter(([a,b])=>present.has(a)&&present.has(b)).map(([a,b])=>{
  const p=coord(a),q=coord(b);if(!p||!q)return '';
  const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy)||1,offset=Math.min(len*.4,Math.min(cardW/2/(Math.abs(dx)/len||.001),cardH/2/(Math.abs(dy)/len||.001)));
  const label=blueprint.relationships?.[a+':'+b]||'Dependencia';
  if(blueprint.orientation){const route=exportLayout.routeDiagramEdge({...blueprint,nodeWidth:cardW,nodeHeight:cardH},a,b,boardWidth,boardHeight);
   return '<g transform="translate('+margin+' '+top+')"><path d="'+route.d+'" fill="none" stroke="#2563eb" stroke-width="2" marker-end="url(#arrow)"/><text x="'+route.x+'" y="'+(route.y-7)+'" text-anchor="'+route.anchor+'" font-size="11" fill="#334155" stroke="white" stroke-width="3" paint-order="stroke">'+escapeXml(label)+'</text></g>';}
  return '<path d="M'+(p[0]+dx/len*offset)+' '+(p[1]+dy/len*offset)+' L'+(q[0]-dx/len*(offset+5))+' '+(q[1]-dy/len*(offset+5))+'" fill="none" stroke="#2563eb" stroke-width="2" marker-end="url(#arrow)"/><text x="'+((p[0]+q[0])/2)+'" y="'+((p[1]+q[1])/2-7)+'" text-anchor="middle" font-size="11" fill="#334155" stroke="white" stroke-width="3" paint-order="stroke">'+escapeXml(label)+'</text>';

 }).join('');
 const cards=nodes.map(n=>{const p=coord(n.id);if(!p)return '';const title=n.id===0?mission.source:mission.catalog[n.kind]?.name||n.kind;
  const words=String(title).split(' '),lines=[];for(const word of words){if(lines.length&&lines.at(-1).length+word.length<20)lines[lines.length-1]+=' '+word;else lines.push(word);}
  return '<g><rect x="'+(p[0]-cardW/2)+'" y="'+(p[1]-cardH/2)+'" width="'+cardW+'" height="'+cardH+'" rx="9" fill="white" stroke="#475569"/><text x="'+p[0]+'" y="'+(p[1]-(lines.length-1)*8)+'" text-anchor="middle" font-weight="700" font-size="13" fill="#172033">'+lines.slice(0,3).map((l,i)=>'<tspan x="'+p[0]+'" dy="'+(i?15:0)+'">'+escapeXml(l)+'</tspan>').join('')+'</text></g>';
 }).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" font-family="system-ui,sans-serif"><title>'+escapeXml(mission.title)+'</title><rect width="100%" height="100%" fill="white"/><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8Z" fill="#2563eb"/></marker></defs><text x="40" y="38" font-size="16" font-weight="700" fill="#475569">Nico Study Hub · Architecture Game</text><text x="40" y="72" font-size="26" font-weight="750" fill="#172033">'+escapeXml(mission.title)+'</text>'+zone+connections+cards+'<text x="40" y="'+(height-20)+'" font-size="12" fill="#475569">Plano construido · Simulación educativa · '+nodes.length+' componentes presentes</text></svg>';
}
if(typeof module!=='undefined')module.exports={escapeXml,validPlan,decodeLibrary,diagramSvg};
