import { expect, test } from "vitest";
import { curateClaudeBank, developerExcludedIds, developerSelectedIds } from "./claude-curation";
import { eligibleQuestions } from "./rules";
import type { Question } from "./types";

const question = (id: string): Question => ({
  id: `claude:${id}`, version: "1", locale: "en", module: "claude",
  tracks: { developer: "Developer", architect: "Architect" }, topic: "Developer", subtopic: null,
  difficulty: null, type: "single", text: "A sample scenario?",
  options: [{ id: "0", text: "A" }, { id: "1", text: "B" }, { id: "2", text: "C" }],
  correct: ["0"], explanation: "A sample explanation.", source: "https://example.com",
});

test("Developer selection hides 20 stable IDs without removing Architect or mutating source", () => {
  expect(developerExcludedIds.size).toBe(20);
  expect(developerSelectedIds.size).toBe(100);
  const excluded = [...developerExcludedIds][0];
  const source = [question(excluded.slice(7)), question("C001")];
  const result = curateClaudeBank(source);
  expect(result[0].tracks.developer).toBeUndefined();
  expect(result[0].tracks.architect).toBe("Architect");
  expect(result[1].tracks.developer).toBe("Developer");
  expect(source[0].tracks.developer).toBe("Developer");
  expect(curateClaudeBank([{...source[0],tracks:{developer:"Developer"}}])).toHaveLength(0);
});

test("the fixed private ID set yields exactly 100 Developer questions", () => {
  const source=Array.from({length:120},(_,index)=>question(`C${String(index+1).padStart(3,"0")}`));
  const curated=curateClaudeBank(source);
  const filters={track:"developer",topic:"",subtopic:"",difficulty:"",locale:"en"};
  expect(eligibleQuestions(curated,filters)).toHaveLength(100);
  expect(eligibleQuestions(curated,{...filters,track:"architect"})).toHaveLength(120);
});
