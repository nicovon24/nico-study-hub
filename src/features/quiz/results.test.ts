import {describe,it,expect} from "vitest";
import {studyResult,gameResult} from "./results";
describe("study results",()=>{
 it("uses exact ratio including skipped and a clearly orientative 75% exam target",()=>{
  expect(studyResult("EXAM","COMPLETED",3,4)).toEqual({percent:75,verdict:"passed"});
  expect(studyResult("EXAM","COMPLETED",2,3)).toEqual({percent:66.6,verdict:"failed"});
  expect(studyResult("EXAM","COMPLETED",749,1000)).toEqual({percent:74.9,verdict:"failed"});
 });
 it("has no verdict for practice, active, abandoned or empty sessions",()=>{
  expect(studyResult("PRACTICE","COMPLETED",2,4)).toEqual({percent:50,verdict:null});
  expect(studyResult("EXAM","ACTIVE",1,1)).toEqual({percent:null,verdict:null});
  expect(studyResult("EXAM","ABANDONED",1,2)).toEqual({percent:50,verdict:null});
  expect(studyResult("EXAM","COMPLETED",0,0)).toEqual({percent:null,verdict:null});
 });
 it("scores actual checks and distinguishes a passed event from full completion",()=>{
  expect(gameResult({simulation:{checks:[true,false,true]},complete:false},0,false)).toEqual({percent:66.6,verdict:"failed",complete:false,event:false});
  expect(gameResult({simulation:{checks:[true,true,false],events:[{checks:[{passed:true}]}]},complete:false},0,true)).toEqual({percent:100,verdict:"passed",complete:false,event:true});
  expect(gameResult({simulation:{checks:[false,false],events:[{checks:[{passed:true}]}]},complete:false},0,false)).toEqual({percent:50,verdict:"failed",complete:false,event:true});
  expect(gameResult({},0,false).percent).toBeNull();
 });
});
