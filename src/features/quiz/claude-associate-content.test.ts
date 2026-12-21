import {expect,test} from "vitest";
import questions from "../../../content/claude-associate-original.json";
import {eligibleQuestions} from "./rules";
import type {Question} from "./types";

test("Associate tiene un banco propio en los seis dominios y no se filtra a otros perfiles",()=>{
  const bank=questions as Question[];
  expect(bank).toHaveLength(30);
  expect(new Set(bank.map(q=>q.id)).size).toBe(bank.length);
  expect(new Set(bank.map(q=>q.tracks.associate)).size).toBe(6);
  for(const q of bank){
    expect(q.id).toMatch(/^claude:associate-/);
    expect(q.module).toBe("claude");
    expect(Object.keys(q.tracks)).toEqual(["associate"]);
    expect(q.options.length).toBeGreaterThanOrEqual(3);
    expect(q.correct.length).toBeGreaterThanOrEqual(1);
    expect(q.correct.every(id=>q.options.some(o=>o.id===id))).toBe(true);
    expect(q.explanation.length).toBeGreaterThan(40);
    expect(q.source).toMatch(/^https:\/\//);
  }
  const filters={track:"developer",topic:"",subtopic:"",difficulty:"",locale:"en"};
  expect(eligibleQuestions(bank,filters)).toHaveLength(0);
  expect(eligibleQuestions(bank,{...filters,track:"architect"})).toHaveLength(0);
  expect(eligibleQuestions(bank,{...filters,track:"associate"})).toHaveLength(30);
});
