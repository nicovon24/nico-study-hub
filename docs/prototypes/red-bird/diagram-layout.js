// Visual-only projection. Canonical IDs, wiring, roles and evaluation are never changed.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const layoutRules=typeof module!=='undefined'?require('./advanced-aws.js'):{layoutAdvanced};
function projectDiagram(blueprint,orientation='vertical',width=1000,height=500,advanced=false){
 const vertical=orientation==='vertical';
 let slots,zones=[];
 if(advanced&&vertical){
  // Rank zones by reachable dependency depth; preserve author order for ties and cycles.
  const source=blueprint.slots.find(s=>s.id===0),rank=new Map([[0,0]]),queue=[0];
  while(queue.length){const id=queue.shift();for(const [a,b] of blueprint.wiring)if(a===id&&!rank.has(b)){rank.set(b,rank.get(id)+1);queue.push(b);}}
  const names=[...new Set(blueprint.slots.filter(s=>s.id!==0).map(s=>s.zone))];
  const groups=names.map(name=>({name,members:blueprint.slots.filter(s=>s.zone===name)}));
  const depth=g=>Math.min(...g.members.map(s=>rank.get(s.id)??999));
  const rows=[...new Set(groups.map(depth))].sort((a,b)=>a-b).map(d=>groups.filter(g=>depth(g)===d));
  // Zone row heights reflect actual members, not the number of services in other zones.
  const rowsWithSize=rows.map(gs=>({gs,size:Math.max(...gs.map(g=>Math.ceil(g.members.length/(gs.length>1?1:Math.min(3,g.members.length)))))}));
  const total=rowsWithSize.reduce((n,r)=>n+r.size,0),unit=75/Math.max(1,total);let top=20;
  slots=[{...source,x:50,y:9}];
  for(const {gs,size} of rowsWithSize){
   const zoneW=94/gs.length,zoneH=unit*size;
   gs.forEach((g,i)=>{
    const x=3+i*zoneW,y=top,w=zoneW-1.5,h=zoneH-1.3;
    zones.push({name:g.name,x,y,w,h,style:blueprint.layout||'vpc'});
    const cols=gs.length>1?1:Math.min(3,g.members.length),nRows=Math.ceil(g.members.length/cols);
    g.members.sort((a,b)=>(rank.get(a.id)??999)-(rank.get(b.id)??999)||a.id-b.id).forEach((s,j)=>slots.push({...s,x:x+w*(j%cols+.5)/cols,y:y+h*(Math.floor(j/cols)+.58)/nRows}));
   });top+=zoneH;
  }
 }else if(advanced){
  const l=layoutRules.layoutAdvanced(blueprint,width);slots=l.slots;zones=l.zones;
 }else{
  // Authored columns already express the main architecture tiers and branch ordering.
  const columns=[...new Set(blueprint.slots.map(s=>s.x))].sort((a,b)=>a-b);
  slots=blueprint.slots.map(s=>vertical?{...s,x:Math.max(14,Math.min(86,s.y)),y:12+76*columns.indexOf(s.x)/Math.max(1,columns.length-1)}:{...s});
 }
 let nodeWidth=Math.min(vertical?156:110,width*.28),nodeHeight=Math.min(vertical?54:104,height*.22);
 // Derive safe bounds from actual pixel distances; avoid scaling a whole graph down unnecessarily.
 for(const s of slots){
  nodeWidth=Math.min(nodeWidth,2*Math.min(s.x,100-s.x)*width/100-4);
  nodeHeight=Math.min(nodeHeight,2*Math.min(s.y,100-s.y)*height/100-4);
  if(s.zone){const z=zones.find(z=>z.name===s.zone);if(z){nodeWidth=Math.min(nodeWidth,2*Math.min(s.x-z.x,z.x+z.w-s.x)*width/100-4);nodeHeight=Math.min(nodeHeight,2*Math.min(s.y-z.y,z.y+z.h-s.y)*height/100-4);}}
 }
 // A pair intersects iff both dimensions overlap. Reduce only the tighter dimension.
 for(const a of slots)for(const b of slots.filter(b=>b.id>a.id)){
  const dx=Math.abs(a.x-b.x)*width/100,dy=Math.abs(a.y-b.y)*height/100;
  if(dx<nodeWidth+6&&dy<nodeHeight+6){if(dx/nodeWidth>dy/nodeHeight)nodeWidth=Math.min(nodeWidth,dx-6);else nodeHeight=Math.min(nodeHeight,dy-6);}
 }
 return {...blueprint,slots:slots.sort((a,b)=>a.id-b.id),zones,nodeWidth:Math.max(1,nodeWidth),nodeHeight:Math.max(1,nodeHeight),orientation};
}
if(typeof module!=='undefined')module.exports={projectDiagram};

// Orthogonal paths keep arrows out of card interiors. A stable outside lane is the fallback.
function routeDiagramEdge(layout,from,to,width,height){
 const points=layout.slots.map(s=>({id:s.id,x:s.x*width/100,y:s.y*height/100}));
 const a=points.find(p=>p.id===from),b=points.find(p=>p.id===to);
 if(!a||!b)return {d:'',x:0,y:0};
 const hw=layout.nodeWidth/2+1,hh=layout.nodeHeight/2+1,dx=b.x-a.x,dy=b.y-a.y;
 const vertical=Math.abs(dy)>hh*2;
 const p=vertical?{x:a.x,y:a.y+Math.sign(dy)*hh}:{x:a.x+Math.sign(dx||1)*hw,y:a.y};
 const q=vertical?{x:b.x,y:b.y-Math.sign(dy)*hh}:{x:b.x-Math.sign(dx||1)*hw,y:b.y};
 const candidates=[];
 if(vertical){const mid=(p.y+q.y)/2;candidates.push([p,{x:p.x,y:mid},{x:q.x,y:mid},q]);}
 else{const mid=(p.x+q.x)/2;candidates.push([p,{x:mid,y:p.y},{x:mid,y:q.y},q]);}
 const obstacles=points.filter(o=>o.id!==from&&o.id!==to);
 const lanesX=[8,width-8,...obstacles.flatMap(o=>[o.x-hw-8,o.x+hw+8])].filter(x=>x>=5&&x<=width-5);
 const lanesY=[8,height-8,...obstacles.flatMap(o=>[o.y-hh-8,o.y+hh+8])].filter(y=>y>=5&&y<=height-5);
 if(vertical)for(const x of lanesX)candidates.push([p,{x:p.x,y:p.y+Math.sign(dy)*5},{x,y:p.y+Math.sign(dy)*5},{x,y:q.y-Math.sign(dy)*5},{x:q.x,y:q.y-Math.sign(dy)*5},q]);
 else for(const y of lanesY)candidates.push([p,{x:p.x+Math.sign(dx||1)*5,y:p.y},{x:p.x+Math.sign(dx||1)*5,y},{x:q.x-Math.sign(dx||1)*5,y},{x:q.x-Math.sign(dx||1)*5,y:q.y},q]);
 function score(path){
  let length=0,hits=0;
  for(let i=1;i<path.length;i++){const u=path[i-1],v=path[i];length+=Math.abs(u.x-v.x)+Math.abs(u.y-v.y);
   for(const o of obstacles)if(Math.min(u.x,v.x)<o.x+hw&&Math.max(u.x,v.x)>o.x-hw&&Math.min(u.y,v.y)<o.y+hh&&Math.max(u.y,v.y)>o.y-hh)hits++;
  }
  return hits*100000+length+path.length*5;
 }
 const path=candidates.sort((x,y)=>score(x)-score(y))[0].filter((v,i,all)=>!i||v.x!==all[i-1].x||v.y!==all[i-1].y);
 const segments=path.slice(1).map((v,i)=>({u:path[i],v,length:Math.abs(v.x-path[i].x)+Math.abs(v.y-path[i].y)})).sort((a,b)=>b.length-a.length);
 const s=segments[0]||{u:p,v:q};
 const longVertical=s.u.x===s.v.x;
 return {d:path.map((v,i)=>(i?'L':'M')+v.x.toFixed(2)+','+v.y.toFixed(2)).join(' '),x:(s.u.x+s.v.x)/2+(longVertical?9:0),y:(s.u.y+s.v.y)/2,anchor:longVertical?'start':'middle'};
}
if(typeof module!=='undefined')module.exports.routeDiagramEdge=routeDiagramEdge;
