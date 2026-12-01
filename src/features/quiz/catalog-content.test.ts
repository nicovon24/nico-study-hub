import {expect,test} from "vitest";
import content from "../../../content/interviews-original.json";
test("original interview catalog has stable unique IDs and correct options",()=>{
 expect(new Set(content.map(q=>q.id)).size).toBe(content.length);
 for(const q of content){
  expect(q.id).toMatch(/^interviews:original-/);
  expect(q.options.some(o=>q.correct.includes(o.id))).toBe(true);
  expect(new Set(q.options.map(o=>o.text)).size).toBe(q.options.length);
 }
 expect(content.some(q=>q.diagram)).toBe(true);
 expect(content.some(q=>q.codeSnippet)).toBe(true);
});
