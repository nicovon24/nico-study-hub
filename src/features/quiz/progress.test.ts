import { expect,test } from "vitest";
import { deriveProgress } from "./progress";
test("derives review only from eligible completed answers, maintaining spacing",()=>{
 const d=(day:number)=>new Date(Date.UTC(2026,11,day));
 const p=deriveProgress([
  {questionId:"q",outcome:"INCORRECT",answeredAt:d(1)},
  {questionId:"q",outcome:"CORRECT",answeredAt:d(2)},
  {questionId:"q",outcome:"CORRECT",answeredAt:d(3)},
  {questionId:"skip",outcome:"SKIPPED",answeredAt:d(3)},
 ]);
 expect(p).toEqual([{questionId:"q",lastOutcome:"CORRECT",incorrectCount:1,consecutiveCorrect:2,nextReviewAt:d(6)}]);
});
