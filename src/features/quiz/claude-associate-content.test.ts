import {expect,test} from "vitest";
import questions from "../../../content/claude-associate-original.json";
import expansion from "../../../content/claude-associate-expansion.json";
import architect from "../../../content/claude-architect-original.json";
import {eligibleQuestions} from "./rules";
import type {Question} from "./types";

test("Associate tiene un banco propio en los seis dominios y no se filtra a otros perfiles",()=>{
  const bank=[...questions,...expansion] as Question[];
  expect(bank).toHaveLength(100);
  expect(new Set(bank.map(q=>q.id)).size).toBe(bank.length);
  expect(new Set(bank.map(q=>q.tracks.associate)).size).toBe(6);
  const distribution=Object.values(bank.reduce<Record<string,number>>((totals,q)=>{
    totals[q.tracks.associate]=(totals[q.tracks.associate]??0)+1;
    return totals;
  },{})).sort((a,b)=>a-b);
  expect(distribution).toEqual([15,15,15,17,18,20]);
  for(const q of bank){
    expect(q.id).toMatch(/^claude:associate-/);
    expect(q.module).toBe("claude");
    expect(Object.keys(q.tracks)).toEqual(["associate"]);
    expect(q.options.length).toBeGreaterThanOrEqual(3);
    expect(q.correct.length).toBeGreaterThanOrEqual(1);
    expect(q.correct.every(id=>q.options.some(o=>o.id===id))).toBe(true);
    expect(new Set(q.options.map(o=>o.id)).size).toBe(q.options.length);
    expect(new Set(q.options.map(o=>o.text)).size).toBe(q.options.length);
    expect(q.correct).toHaveLength(q.type==="multiple"?2:1);
    expect(q.explanation.length).toBeGreaterThan(40);
    expect(q.source).toMatch(/^https:\/\//);
  }
  const filters={track:"developer",topic:"",subtopic:"",difficulty:"",locale:"en"};
  expect(eligibleQuestions(bank,filters)).toHaveLength(0);
  expect(eligibleQuestions(bank,{...filters,track:"architect"})).toHaveLength(0);
  expect(eligibleQuestions(bank,{...filters,track:"associate"})).toHaveLength(100);
});

test("Architect originals add eight exclusive valid questions",()=>{
  const bank=architect as Question[];
  expect(bank).toHaveLength(8);
  expect(new Set(bank.map(q=>q.id)).size).toBe(8);
  for(const q of bank){
    expect(q.id).toMatch(/^claude:architect-/);
    expect(q.module).toBe("claude");
    expect(Object.keys(q.tracks)).toEqual(["architect"]);
    expect(q.tracks.architect).toBe("Claude Code Configuration & Workflows");
    expect(q.options).toHaveLength(4);
    expect(q.correct.length).toBeGreaterThan(0);
    expect(q.correct.every(id=>q.options.some(o=>o.id===id))).toBe(true);
    expect(new Set(q.options.map(o=>o.text)).size).toBe(4);
    expect(q.explanation.length).toBeGreaterThan(40);
    expect(q.source).toMatch(/^https:\/\//);
  }
});
