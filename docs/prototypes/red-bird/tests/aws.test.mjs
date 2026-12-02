import {test} from 'node:test';
import assert from 'node:assert/strict';
import aws from '../aws-campaign.js';
import rules from '../slots.js';
test('original and advanced blueprints have 60 stable AWS IDs',()=>{
 assert.equal(aws.AWS_ORDER.length,60);
 assert.equal(new Set(aws.AWS_ORDER).size,60);
 for(const [id,m] of Object.entries(aws.AWS_MISSIONS)){
  const b=m.blueprint;
  const nodes=b.slots.filter(s=>s.id===0||s.required).map(s=>({id:s.id,kind:s.kinds[0]}));
  assert.ok(nodes.reduce((sum,n)=>sum+(m.catalog[n.kind]?.cost||0),0)<=m.budget,id);
  const edges=rules.blueprintEdges(id,nodes,b.wiring,b.slots).active;
  assert.equal(edges.length,b.wiring.filter(([a,b])=>nodes.some(n=>n.id===a)&&nodes.some(n=>n.id===b)).length,id);
  assert.ok(rules.evaluateMission(id,nodes,edges).checks.every(Boolean),id);
  for(const n of nodes.filter(n=>n.id!==0)){
    const incomplete=nodes.filter(x=>x.id!==n.id);
    assert.ok(!rules.evaluateMission(id,incomplete,edges.filter(e=>!e.includes(n.id))).checks.every(Boolean),id+' missing '+n.kind);
  }
  for(const edge of edges)assert.ok(!rules.evaluateMission(id,nodes,edges.filter(e=>e!==edge)).checks.every(Boolean),id+' missing link');
  assert.ok(m.reference.startsWith('https://docs.aws.amazon.com/'),id);
  assert.ok(Object.keys(m.catalog).length>new Set(nodes.map(n=>n.kind)).size-1,id);
 }
});

test('AWS campaign progress restores every mission and rejects invalid saved slots',async()=>{
 const {decodeProgress,encodeProgress}=(await import('../progress.js')).default;
 const missions=Object.fromEntries(Object.entries(aws.AWS_MISSIONS).map(([id,m])=>[id,{nodes:m.blueprint.slots.filter(s=>s.id===0||s.required).map(s=>({id:s.id,kind:s.kinds[0]})),phase:1,validated:true,passed:true}]));
 const layouts=Object.fromEntries(Object.entries(aws.AWS_MISSIONS).map(([id,m])=>[id,m.blueprint]));
 const data=decodeProgress(encodeProgress({completed:Object.keys(missions),lastWorld:'aws-30',skipped:true,missions,drafts:{'aws-30':'RAG'}}),aws.AWS_MISSIONS,layouts);
 assert.equal(data.completed.length,59);
 assert.equal(data.lastWorld,'aws-30');
 assert.equal(data.drafts['aws-30'],'RAG');
 assert.deepEqual(data.missions['aws-30'].nodes,missions['aws-30'].nodes);
});
test('scaling and AZ failure simulations have distinct capacity outcomes',()=>{
 for(const [id,normal,capacity,failed] of [['aws-07',40,80,null],['aws-09',80,40,2]]){
  const b=aws.AWS_MISSIONS[id].blueprint,nodes=b.slots.map(s=>({id:s.id,kind:s.kinds[0]}));
  const result=rules.evaluateMission(id,nodes,b.wiring);
  assert.deepEqual([result.normalCapacity,result.capacity,result.failedId],[normal,capacity,failed]);
 }
});
