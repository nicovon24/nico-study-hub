import { expect, test } from "vitest";
import { exactMatch, selectQuestions, studyModes } from "./rules";
import type { Question } from "./types";
const q: Question = { id:"aws:a", version:"1", locale:"en", module:"aws", tracks:{ "CLF-C02":"Cloud" }, topic:"Cloud", subtopic:"IAM", difficulty:null, type:"multiple", text:"Test", options:[{id:"a",text:"A"},{id:"b",text:"B"},{id:"c",text:"C"}], correct:["a","b"], explanation:"Test",source:"" };
test("multi-answer exact set; duplicates and omissions fail", () => {
  expect(exactMatch(["a","b"],["b","a"])).toBe(true);
  expect(exactMatch(["a","b"],["a"])).toBe(false);
  expect(exactMatch(["a","b"],["a","a"])).toBe(false);
});
test("Claude permite práctica y repaso, mientras AWS e Interviews conservan examen", () => {
  expect(studyModes("claude")).toEqual(["PRACTICE", "REVIEW"]);
  expect(studyModes("aws")).toContain("EXAM");
  expect(studyModes("interviews")).toContain("EXAM");
});
test("selects matching unique question ids, no fabricated difficulty", () => {
  const filters={track:"CLF-C02",topic:"",subtopic:"",difficulty:"",locale:"en"};
  expect(selectQuestions([q,q,{...q,id:"other",locale:"es"}],filters,10)).toHaveLength(1);
  expect(selectQuestions([q],{...filters,difficulty:"hard"},10)).toHaveLength(0);
  expect(selectQuestions([q],{...filters,subtopic:"IAM"},1)).toHaveLength(1);
});

test("adaptive review chooses due error before unseen and excludes mastered", async()=>{
 const {rankReview}=await import("./rules");
 const filters={track:"CLF-C02",topic:"",subtopic:"",difficulty:"",locale:"en"};
 const bank=[{...q,id:"unseen"},{...q,id:"due"},{...q,id:"mastered"}];
 const progress=[{questionId:"due",lastOutcome:"INCORRECT",incorrectCount:1,nextReviewAt:new Date("2026-01-01")},{questionId:"mastered",lastOutcome:"CORRECT",incorrectCount:0,nextReviewAt:new Date("2027-01-01")}];
 expect(rankReview(bank,filters,progress,[],[],"recommended",5,new Date("2026-12-01")).map(q=>q.id)).toEqual(["due","unseen"]);
});
