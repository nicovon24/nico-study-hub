import type { Question } from "./types";

// Stable selection of 100 from the 120 private Developer items. Keep their
// source records and other profile tags intact for history and Architect.
export const developerExcludedIds = new Set([
  "claude:C017",
  "claude:C029", "claude:C034",
  "claude:C045", "claude:C047", "claude:C050", "claude:C051",
  "claude:C056", "claude:C060",
  "claude:C070", "claude:C071",
  "claude:C079", "claude:C088", "claude:C095",
  "claude:C098", "claude:C100", "claude:C104", "claude:C106",
  "claude:C118", "claude:C119",
]);
export const developerSelectedIds = new Set(
  Array.from({ length: 120 }, (_, index) => `claude:C${String(index + 1).padStart(3, "0")}`)
    .filter(id => !developerExcludedIds.has(id)),
);

export function curateClaudeBank(bank: Question[]): Question[] {
  return bank.map(question => {
    if (!question.tracks.developer || developerSelectedIds.has(question.id)) return question;
    const { developer: _developer, ...tracks } = question.tracks;
    void _developer;
    return { ...question, tracks };
  }).filter(question => Object.keys(question.tracks).length > 0);
}
