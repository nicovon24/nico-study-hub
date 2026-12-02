import {test} from 'node:test';
import assert from 'node:assert/strict';
import aws from '../aws-campaign.js';
import rules from '../slots.js';
test('60 AWS missions including 30 advanced zoned and multi-event cases',()=>{
 assert.equal(aws.AWS_ORDER.length,60);
 for(const id of aws.AWS_ORDER.slice(30)){
  const m=aws.AWS_MISSIONS[id],b=m.blueprint;
  assert.ok(b.zones.length>=2,id);
  assert.ok(m.events.length>=2,id);
  const nodes=b.slots.filter(s=>s.required||s.id===0).map(s=>({id:s.id,kind:s.kinds[0]}));
  const edges=rules.blueprintEdges(id,nodes,b.wiring,b.slots).active;
  const r=rules.evaluateMission(id,nodes,edges);
  assert.ok(r.checks.every(Boolean),id+': '+JSON.stringify(r));
  assert.equal(r.events.length,m.events.length,id);
  for(const n of nodes.filter(n=>n.id!==0)){
   const incomplete=nodes.filter(x=>x.id!==n.id);
   assert.ok(!rules.evaluateMission(id,incomplete,edges.filter(e=>!e.includes(n.id))).checks.every(Boolean),id+' missing '+n.id);
  }
 }
});

const solution=id=>{const m=aws.AWS_MISSIONS[id],b=m.blueprint,nodes=b.slots.filter(s=>s.id===0||s.required).map(s=>({id:s.id,kind:s.kinds[0]}));return {m,b,nodes,edges:rules.blueprintEdges(id,nodes,b.wiring,b.slots).active};};
test('black friday: traffic, outage and database pressure independently affect outcomes',()=>{
 const {nodes,edges}=solution('aws-60');
 const evaluate=changes=>rules.evaluateMission('aws-60',nodes.map(n=>({...n,kind:changes[n.id]||n.kind})),edges).events.map(e=>e.passed);
 assert.deepEqual(evaluate({}),[true,true,true]);
 assert.deepEqual(evaluate({3:'ec2',4:'ec2'}),[false,false,true]);
 assert.deepEqual(evaluate({5:'rds'}),[true,false,true]);
 assert.deepEqual(evaluate({6:'replica'}),[true,true,false]);
 assert.deepEqual(evaluate({8:'asg'}),[false,true,true]);
});
test('legitimate alternatives pass and a repair start does not',()=>{
 const {nodes,edges}=solution('aws-42');
 assert.ok(rules.evaluateMission('aws-42',nodes.map(n=>n.id===3?{...n,kind:'ec2'}:n),edges).checks.every(Boolean));
 const repair=solution('aws-53');
 const start=repair.nodes.map(n=>n.id===2?{...n,kind:'replica'}:n);
 assert.deepEqual(rules.evaluateMission('aws-53',start,repair.edges).events.map(e=>e.passed),[true,false]);
});
test('layout variants place every slot inside its declared zone on desktop and mobile',async()=>{
 const {layoutAdvanced}=(await import('../advanced-aws.js')).default;
 for(const id of aws.AWS_ORDER.slice(30))for(const width of [320,390,1366]){
  const m=aws.AWS_MISSIONS[id],{slots,zones,cardWidth,cardHeight}=layoutAdvanced(m.blueprint,width);
  assert.ok(cardWidth>0&&cardHeight>0,id);
  for(const s of slots.filter(s=>s.id)){
   const z=zones.find(z=>z.name===s.zone);
   assert.ok(z&&s.x>z.x&&s.x<z.x+z.w&&s.y>z.y&&s.y<z.y+z.h,id);
  }
 }
});

test('cost objective and computed database pressure distinguish plausible decisions',()=>{
 const batch=solution('aws-43');
 assert.deepEqual(rules.evaluateMission('aws-43',batch.nodes.map(n=>n.id===3?{...n,kind:'ondemand'}:n),batch.edges).events.map(e=>e.passed),[true,false]);
 const black=solution('aws-60'),normal=rules.evaluateMission('aws-60',black.nodes,black.edges);
 assert.match(normal.events[0].detail,/60 → 120/);
 assert.match(normal.events[2].detail,/100 → 40/);
 const failed=rules.evaluateMission('aws-60',black.nodes.map(n=>n.id===6?{...n,kind:'replica'}:n),black.edges);
 assert.match(failed.events[2].detail,/100 → 100/);
 assert.equal(failed.events[2].passed,false);
});

test('optional services do not confer automatic success and can exceed a cost objective',()=>{
 const {m,b,nodes}=solution('aws-43');
 const extra=b.slots.find(s=>!s.required&&s.id!==0);
 assert.ok(extra);
 const withExtra=[...nodes,{id:extra.id,kind:extra.kinds[0]}];
 const edges=rules.blueprintEdges('aws-43',withExtra,b.wiring,b.slots).active;
 assert.deepEqual(rules.evaluateMission('aws-43',withExtra,edges).events.map(e=>e.passed),[true,false]);
 assert.ok(withExtra.reduce((s,n)=>s+(m.catalog[n.kind]?.cost||0),0)<=m.budget);
});
