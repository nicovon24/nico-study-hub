import {test} from 'node:test';
import assert from 'node:assert/strict';
import rules from '../slots.js';
const {canPlace,placeCard,tutorialReady,edgeError,cleanEdges,evaluateMission}=rules;
const catalog={app:{cost:3},db:{cost:4}};
const slots=[{id:0},{id:1,kinds:['app']},{id:4}];
const start=[{id:0,kind:'source'}];
const graph=(...kinds)=>[{id:0,kind:'source'},...kinds.map((kind,i)=>({id:i+1,kind}))];
test('placement respects role, energy, source lock and stable slots',()=>{
 const first=placeCard(start,catalog,4,1,'app',slots);
 assert.deepEqual(first,[...start,{id:1,kind:'app'}]);
 assert.equal(canPlace(first,catalog,4,1,'db',slots),false);
 assert.equal(canPlace(first,catalog,4,4,'db',slots),false);
 assert.equal(canPlace(first,catalog,4,0,'db',slots),false);
 assert.equal(canPlace(first,catalog,4,99,'app',slots),false);
 const optional=placeCard(start,catalog,4,4,'app',slots);
 assert.deepEqual(placeCard(optional,catalog,4,4,'db',slots),[...start,{id:4,kind:'db'}]);
});
test('each tutorial step has its own completion gate',()=>{
 assert.equal(tutorialReady(1,start,[],null,null),false);
 assert.equal(tutorialReady(1,start,[],'app',null),true);
 assert.equal(tutorialReady(2,start,[],'app',null),false);
 const next=placeCard(start,catalog,4,1,'app',slots);
 assert.equal(tutorialReady(2,next,[],null,null),false);
 assert.equal(tutorialReady(2,next,[[0,1]],null,null),true);
 assert.equal(tutorialReady(3,next,[[0,1]],null,null),false);
 assert.equal(tutorialReady(3,next,[[0,1]],null,true),true);
});
test('AWS: only healthy reachable apps with persistence count after failure',()=>{
 const n=graph('lb','app','db','app'),base=[[0,1],[1,2],[2,3],[1,4]];
 assert.ok(edgeError('aws',n,base,4,2));
 const bad=evaluateMission('aws',n,[...base,[4,2]]);
 assert.equal(bad.checks.every(Boolean),false);
 assert.equal(bad.capacity,0);
 const good=evaluateMission('aws',n,[...base,[4,3]]);
 assert.equal(good.checks.every(Boolean),true);
 assert.equal(good.capacity,40);
 assert.deepEqual(cleanEdges('aws',graph('lb','cache','db'),[[0,1],[1,2],[2,3]]),[[0,1]]);
});
test('System Design: same reachable API needs both dependencies',()=>{
 const n=graph('api','db','cache','api');
 assert.equal(evaluateMission('system',n,[[0,1],[1,2],[0,4],[4,3]]).checks.every(Boolean),false);
 assert.equal(evaluateMission('system',n,[[0,1],[1,2],[1,3]]).checks.every(Boolean),true);
});
test('Claude: approval is required and bypasses rejected',()=>{
 const n=graph('model','tool','guard'),good=[[0,1],[1,3],[3,2]];
 assert.equal(evaluateMission('claude',n,good).checks.every(Boolean),true);
 assert.equal(evaluateMission('claude',n,[...good,[0,2]]).checks.every(Boolean),false);
 assert.equal(evaluateMission('claude',n,[...good,[1,2]]).checks.every(Boolean),false);
});

test('connection semantics describe direction, real purpose, and only actionable destinations',()=>{
 const n=graph('lb','app','db','app','cache');
 assert.equal(rules.connectionInfo('aws','source','lb').label,'HTTP(S)');
 assert.equal(rules.connectionInfo('aws','lb','app').label,'Tráfico a instancia');
 assert.equal(rules.connectionInfo('aws','app','db').label,'SQL');
 assert.equal(rules.connectionInfo('aws','cache','db'),null);
 assert.ok(edgeError('aws',n,[],0,2)); // this mission requires the load balancer
 assert.deepEqual(rules.linkDestinations('aws',n,[[1,2]],1),[4]);
 assert.deepEqual(rules.linkDestinations('aws',n,[],3),[]);
 assert.equal(rules.connectionInfo('system','api','cache').label,'Lectura / escritura');
 assert.equal(rules.connectionInfo('claude','model','tool').warning,true);
 assert.equal(rules.connectionInfo('claude','guard','tool').label,'Ejecución autorizada');
});

test('prewired routes activate only when both correct endpoints are placed',()=>{
 const layout=[{id:0,kinds:['source']},{id:1,kinds:['lb']},{id:2,kinds:['app']},{id:3,kinds:['db']},{id:4,kinds:['app']}];
 const wiring=[[0,1],[1,2],[2,3],[1,4],[4,3]];
 const initial=graph('lb','app','db');
 assert.deepEqual(rules.blueprintEdges('aws',initial,wiring,layout).active,[[0,1],[1,2],[2,3]]);
 assert.deepEqual(rules.blueprintEdges('aws',initial,wiring,layout).pending,[[1,4],[4,3]]);
 const full=[...initial,{id:4,kind:'app'}];
 assert.equal(evaluateMission('aws',full,rules.blueprintEdges('aws',full,wiring,layout).active).checks.every(Boolean),true);
 const wrong=[...initial,{id:4,kind:'cache'}];
 assert.deepEqual(rules.blueprintEdges('aws',wrong,wiring,layout).active,[[0,1],[1,2],[2,3]]);
});
test('prewired tool flow cannot bypass the approval slot',()=>{
 const layout=[{id:0,kinds:['source']},{id:1,kinds:['model']},{id:2,kinds:['tool']},{id:3,kinds:['guard']}];
 const wiring=[[0,1],[1,3],[3,2]];
 const initial=graph('model','tool');
 const before=rules.blueprintEdges('claude',initial,wiring,layout);
 assert.equal(evaluateMission('claude',initial,before.active).checks.every(Boolean),false);
 const full=[...initial,{id:3,kind:'guard'}];
 assert.deepEqual(rules.blueprintEdges('claude',full,wiring,layout).active,wiring);
 assert.equal(evaluateMission('claude',full,wiring).checks.every(Boolean),true);
});
