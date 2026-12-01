import { expect,test } from "vitest";
import { summarize } from "./metrics";
test("attempts count independently, skip excludes accuracy but scores zero",()=>{
 const base={questionId:"q",score:1,outcome:"CORRECT",module:"aws",trackId:"clf",topic:"Cloud",subtopic:null,answeredAt:new Date("2026-12-01T10:00:00Z")};
 const s=summarize([base,{...base,score:0,outcome:"INCORRECT"},{...base,score:0,outcome:"SKIPPED",questionId:"x"}],[{status:"COMPLETED",activeSeconds:60,attempts:[{score:1},{score:0},{score:0}]}],"America/Argentina/Cordoba",new Date("2026-12-01T15:00:00Z"));
 expect(s).toMatchObject({answered:2,unique:1,accuracy:50,average:33,seconds:60,streak:1});
 expect(summarize([],[]).accuracy).toBeNull();
});
