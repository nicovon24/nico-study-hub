import {test} from 'node:test';
import assert from 'node:assert/strict';
import lib from '../library-rules.js';
import catalog from '../game-data.js';
const {worlds,blueprints}=catalog;
test('favorites and snapshots validate against the catalog and remain independent',()=>{
 const m=lib.decodeLibrary({favorites:['aws-15','missing','aws-15'],architectures:[{id:'12345678',missionId:'aws-01',name:'My plan',nodes:[{id:0,kind:'source'},{id:1,kind:'ec2'}],createdAt:'2026-12-02T00:00:00Z'}]},worlds,blueprints);
 assert.deepEqual(m.favorites,['aws-15']);assert.equal(m.architectures.length,1);
 assert.equal(m.architectures[0].missionId,'aws-01');
});
test('export escapes labels, includes actual selected cards and excludes missing services',()=>{
 const svg=lib.diagramSvg(worlds['aws-01'],blueprints['aws-01'],[{id:0,kind:'source'}],[]);
 assert.match(svg,/svg/);assert.match(svg,/Usuarios/);assert.doesNotMatch(svg,/>EC2</);
 assert.equal(lib.escapeXml('<script>'), '&lt;script&gt;');
});
test('orientation export projects actual active paths and portrait size',async()=>{
 const {default:layout}=await import('../diagram-layout.js');
 const graph=layout.projectDiagram(blueprints['aws-01'],'vertical',920,1150,false);
 graph.relationships={'0:1':'HTTPS'};
 const svg=lib.diagramSvg(worlds['aws-01'],graph,[{id:0,kind:'source'},{id:1,kind:'ec2'}],[[0,1]]);
 assert.match(svg,/width="1000" height="1300"/);
 assert.match(svg,/HTTPS/);assert.match(svg,/marker-end="url\(#arrow\)"/);
 assert.doesNotMatch(svg,/>RDS</);
});
