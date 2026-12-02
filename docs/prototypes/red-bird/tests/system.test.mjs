import {test} from 'node:test';
import assert from 'node:assert/strict';
import system from '../system-campaign.js';
import rules from '../slots.js';
test('60 distinct System Design scenarios, valid and invalid graphs',()=>{
 assert.equal(system.SYSTEM_ORDER.length,60);
 assert.equal(new Set(system.SYSTEM_ORDER).size,60);
 assert.equal(Object.keys(system.SYSTEM_MISSIONS).length,59);
 for(const [id,m] of Object.entries(system.SYSTEM_MISSIONS)){
  const b=m.blueprint,nodes=b.slots.map(s=>({id:s.id,kind:s.kinds[0]}));
  const edges=rules.blueprintEdges(id,nodes,b.wiring,b.slots).active;
  assert.equal(edges.length,b.wiring.length,id);
  assert.ok(rules.evaluateMission(id,nodes,edges).checks.every(Boolean),id);
  for(const n of nodes.filter(n=>n.id))assert.ok(!rules.evaluateMission(id,nodes.filter(x=>x.id!==n.id),edges.filter(e=>!e.includes(n.id))).checks.every(Boolean),id);
  for(const edge of edges)assert.ok(!rules.evaluateMission(id,nodes,edges.filter(e=>e!==edge)).checks.every(Boolean),id);
 }
});

test('imports preserve existing drafts and add independently completed scenarios',async()=>{
 const {mergeProgress}= (await import('../progress.js')).default;
 const existing={completed:['sd-01'],lastWorld:'sd-02',skipped:true,missions:{'sd-01':{passed:true},'sd-02':{passed:false}},drafts:{'sd-01':'keep'}};
 const incoming={completed:['sd-02','sd-03'],lastWorld:'sd-03',skipped:true,missions:{'sd-01':{passed:false},'sd-02':{passed:true},'sd-03':{passed:true}},drafts:{'sd-01':'old','sd-03':'new'}};
 const merged=mergeProgress(existing,incoming);
 assert.deepEqual(merged.completed,['sd-01','sd-02','sd-03']);
 assert.equal(merged.missions['sd-01'].passed,true);
 assert.equal(merged.missions['sd-02'].passed,true);
 assert.equal(merged.drafts['sd-01'],'keep');
 assert.equal(merged.drafts['sd-03'],'new');
});
