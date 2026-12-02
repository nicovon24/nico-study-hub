import {test} from 'node:test';
import assert from 'node:assert/strict';
import progress from '../progress.js';
const {decodeProgress,resumeWorld,encodeProgress,campaignMission,mergeProgress}=progress;
const worlds={tutorial:{budget:5,catalog:{app:{cost:3}}},aws:{budget:13,catalog:{app:{cost:3}}},system:{budget:4,catalog:{cache:{cost:2}}},claude:{budget:5,catalog:{guard:{cost:2}}}};
const blueprints=Object.fromEntries(Object.entries(worlds).map(([key,value])=>[key,{slots:[{id:0,kinds:['source']},{id:1,kinds:Object.keys(value.catalog)}]}]));
test('fresh and completed tutorial resume appropriately',()=>{
 assert.equal(resumeWorld(decodeProgress(null,worlds,blueprints)),'tutorial');
 assert.equal(resumeWorld({completed:['tutorial'],lastWorld:'tutorial',skipped:false}),'aws');
 assert.equal(resumeWorld({completed:['tutorial','aws'],lastWorld:'aws',skipped:false}),'aws');
 assert.equal(resumeWorld({completed:[],lastWorld:'tutorial',skipped:true}),'aws');
 assert.equal(resumeWorld({completed:['tutorial','aws','system','claude'],lastWorld:'claude',skipped:false}),'aws');
});
test('roundtrip valid architecture and drafts, discard malformed data',()=>{
 const data={completed:['tutorial'],lastWorld:'aws',skipped:false,missions:{aws:{nodes:[{id:0,kind:'source'},{id:1,kind:'app'}],phase:1,validated:true}},drafts:{aws:'Respuesta'}};
 const decoded=decodeProgress(encodeProgress(data),worlds,blueprints);
 assert.deepEqual(decoded.missions.aws.nodes,data.missions.aws.nodes);
 assert.equal(decoded.drafts.aws,'Respuesta');
 assert.equal(decoded.missions.aws.validated,true);
 assert.equal(resumeWorld(decodeProgress('{oops',worlds,blueprints)),'tutorial');
 const broken=decodeProgress(JSON.stringify({version:1,missions:{aws:{nodes:[{id:0,kind:'source'},{id:1,kind:'bad'}]}}}),worlds,blueprints);
 assert.equal(broken.missions.aws,undefined);
});
test('corrupt completion claims with no valid snapshot are ignored; unfinished retries resume',()=>{
 const corrupt=decodeProgress(JSON.stringify({version:1,lastWorld:'tutorial',completed:['tutorial','aws','system','claude'],missions:{}}),worlds,blueprints);
 assert.deepEqual(corrupt.completed,[]);
 assert.equal(resumeWorld(corrupt),'tutorial');
 assert.equal(resumeWorld({completed:['tutorial','aws'],lastWorld:'aws',skipped:false,missions:{aws:{validated:false}}}),'aws');
 assert.equal(resumeWorld({completed:['tutorial','aws'],lastWorld:'aws',skipped:false,missions:{aws:{validated:true,passed:false}}}),'aws');
});

test('hidden Claude progress remains preserved but never resumes into Claude',()=>{
 const data=decodeProgress(encodeProgress({completed:['claude'],lastWorld:'claude',skipped:true,missions:{claude:{nodes:[{id:0,kind:'source'},{id:1,kind:'guard'}],validated:true,passed:true}},drafts:{claude:'saved'}}),worlds,blueprints);
 assert.equal(data.drafts.claude,'saved');assert.ok(data.completed.includes('claude'));assert.equal(resumeWorld(data),'aws');
});

test('last level is retained after completion and independent campaign selections survive export',()=>{
 const data={completed:['aws'],lastWorld:'aws',skipped:true,missions:{aws:{nodes:[{id:0,kind:'source'},{id:1,kind:'app'}],validated:true,passed:true},system:{nodes:[{id:0,kind:'source'},{id:1,kind:'cache'}],validated:false}},lastByCampaign:{aws:'aws',system:'system'},drafts:{}};
 const decoded=decodeProgress(encodeProgress(data),worlds,blueprints);
 assert.equal(resumeWorld(decoded),'aws');
 assert.deepEqual(decoded.lastByCampaign,{aws:'aws',system:'system'});
 assert.equal(campaignMission(['aws-01','aws-04'],['aws-04'],'aws-04'),'aws-04');
 assert.equal(campaignMission(['aws-01','aws-04'],['aws-01'],'sd-04'),'aws-04');
 const legacy=decodeProgress(encodeProgress({...data,lastByCampaign:undefined}),worlds,blueprints);
 assert.equal(legacy.lastByCampaign.aws,'aws');
 assert.equal(mergeProgress(decoded,legacy).lastByCampaign.system,'system');
});
