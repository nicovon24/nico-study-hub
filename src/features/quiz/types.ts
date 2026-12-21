import type { QuestionAnnotations } from "./annotations";
export type Module = "aws" | "claude" | "interviews";
export type Question = {
  id: string; version: string; locale: string; module: Module;
  tracks: Record<string, string>; topic: string; subtopic: string | null;
  difficulty: string | null; type: "single" | "multiple" | "flashcard";
  text: string; options: { id: string; text: string }[]; correct: string[];
  explanation: string; source: string; scenarioGroup?: string | null;
  codeSnippet?: {language:string;text:string}; diagram?: {nodes:string[];alt:string};
};
export type Filters = {
  track: string; topic: string; subtopic: string; difficulty: string; locale: string;
};
export type SessionItem = { question: Question; optionIds: string[]; selected: string[]; seconds: number; confirmed?: boolean; flagged?: boolean; annotations?: QuestionAnnotations };
export const tracks = {
  aws: { "CLF-C02": "Cloud Practitioner", "AIF-C01": "AI Practitioner", "SAA-C03": "Solutions Architect Associate" },
  claude: { associate: "Associate Foundations (CCAO-F)", developer: "Developer Foundations (CCDV-F)", architect: "Architect Foundations (CCAR-F)" },
  interviews: { general: "General", backend: "Backend", fullstack: "Full Stack", ai: "AI Engineering", fde: "FDE" },
} as const;
