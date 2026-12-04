import {test} from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../game-data.js';
import layout from '../diagram-layout.js';
const {worlds,blueprints,playableMissions}=catalog;
test('every playable layout keeps slots, edges and zones with bounded nonoverlapping nodes',()=>{
 for(const id of playableMissions)for(const orientation of ['vertical','horizontal'])for(const [width,height] of [[1000,640],[620,420],[390,460],[640,220]]){
  const original=blueprints[id],snapshot=JSON.stringify(original);
  const projected=layout.projectDiagram(original,orientation,width,height,!!worlds[id].events);
  assert.deepEqual(projected.slots.map(s=>s.id).sort((a,b)=>a-b),original.slots.map(s=>s.id).sort((a,b)=>a-b),id);
  assert.deepEqual(projected.wiring,original.wiring,id);assert.equal(JSON.stringify(original),snapshot,id);
  const source=projected.slots.find(s=>s.id===0);
  if(orientation==='vertical')assert.ok(projected.slots.every(s=>s.y>=source.y),id);
  const {nodeWidth:nw,nodeHeight:nh}=projected;
  for(const [from,to] of original.wiring){const edge=layout.routeDiagramEdge(projected,from,to,width,height);assert.match(edge.d,/^M-?\d+\.\d+,-?\d+\.\d+ L/,id);assert.ok(Number.isFinite(edge.x)&&Number.isFinite(edge.y),id);}
  for(const s of projected.slots){
   const x=s.x*width/100,y=s.y*height/100;
   assert.ok(x-nw/2>=-.01&&x+nw/2<=width+.01&&y-nh/2>=-.01&&y+nh/2<=height+.01,id+' bounds '+orientation);
   for(const t of projected.slots.filter(t=>t.id>s.id))assert.ok(Math.abs(s.x-t.x)*width/100>=nw||Math.abs(s.y-t.y)*height/100>=nh,id+' overlap');
   if(s.zone){const z=projected.zones.find(z=>z.name===s.zone);assert.ok(z&&s.x>=z.x&&s.x<=z.x+z.w&&s.y>=z.y&&s.y<=z.y+z.h,id+' zone');}
  }
 }
});
