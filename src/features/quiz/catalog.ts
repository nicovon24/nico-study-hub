import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Module, Question } from "./types";
import { db } from "@/lib/db";
import originals from "../../../content/interviews-original.json";
import associateOriginals from "../../../content/claude-associate-original.json";
import associateExpansion from "../../../content/claude-associate-expansion.json";
import architectOriginals from "../../../content/claude-architect-original.json";
import { curateClaudeBank } from "./claude-curation";
import { tracks } from "./types";

export async function readArtifact<T>(key: "aws"|"claude"|"interviews"|"aws-maps"): Promise<T[]> {
  try {
    const raw = await readFile(join(process.cwd(), "questions", key + ".json"), "utf8");
    return JSON.parse(raw) as T[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      if(!process.env.DATABASE_URL)return [];
      const artifact=await db().catalogArtifact.findFirst({where:{key},orderBy:{createdAt:"desc"},select:{data:true}});
      return (artifact?.data ?? []) as unknown as T[];
    }
    throw err;
  }
}

export async function bankFor(module: Module): Promise<Question[]> {
  if (!Object.hasOwn(tracks, module)) return [];
  const legacy=await readArtifact<Question>(module);
  if(module==="interviews")return [...legacy.map(q=>({...q,source:"Apuntes de estudio (referencia privada)"})),...originals as Question[]];
  if(module==="claude")return [...curateClaudeBank(legacy),...associateOriginals as Question[],...associateExpansion as Question[],...architectOriginals as Question[]];
  return legacy;
}
