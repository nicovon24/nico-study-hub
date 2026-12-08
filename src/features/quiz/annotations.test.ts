import {expect,test} from "vitest";
import {normalizeAnnotations,mergeHighlights,removeHighlight} from "./annotations";

test("overlaps merge and bounds are validated",()=>{
 expect(normalizeAnnotations({highlights:[{start:3,end:6},{start:1,end:4},{start:6,end:7}],crossedOut:["b","b"]},8,["a","b"])).toEqual({highlights:[{start:1,end:7}],crossedOut:["b"]});
 for(const invalid of [{start:-1,end:2},{start:0,end:9},{start:2,end:2},{start:1.1,end:3}]){
  expect(()=>normalizeAnnotations({highlights:[invalid],crossedOut:[]},8,["a","b"])).toThrow();
 }
 expect(()=>normalizeAnnotations({highlights:[],crossedOut:["unknown"]},8,["a"])).toThrow();
 expect(()=>normalizeAnnotations(null,8,["a"])).toThrow();
});
test("adding and removing individual ranges preserves other annotations",()=>{
 const ranges=mergeHighlights([{start:0,end:3},{start:8,end:10}],{start:2,end:5});
 expect(ranges).toEqual([{start:0,end:5},{start:8,end:10}]);
 expect(removeHighlight(ranges,{start:0,end:5})).toEqual([{start:8,end:10}]);
});
