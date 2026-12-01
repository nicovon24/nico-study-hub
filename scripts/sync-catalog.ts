import { config } from "dotenv";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

async function main() {
  const target = process.argv[2];
  if (target !== "development" && target !== "production") throw Error("Specify development or production explicitly");
  config({path: target === "production" ? ".env.deploy" : ".env"});
  if (process.env.STUDY_DB_ENV !== target || !process.env.DATABASE_URL_UNPOOLED) throw Error("Wrong or missing database environment");
  const prisma = new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL_UNPOOLED})});
  try {
    const manifest = JSON.parse(await readFile("questions/manifest.json","utf8")) as Record<string,string>;
    const artifacts=[];
    for (const key of ["aws","claude","interviews","aws-maps"]) {
      const filename=key+".json", raw=await readFile("questions/"+filename,"utf8");
      const digest=createHash("sha256").update(raw).digest("hex");
      if (digest !== manifest[filename]) throw Error("Catalog digest mismatch: "+key);
      const data=JSON.parse(raw) as Prisma.InputJsonValue;
      artifacts.push({key,digest,data});
    }
    await prisma.$transaction(artifacts.map(({key,digest,data})=>prisma.catalogArtifact.upsert({where:{key_digest:{key,digest}},create:{key,digest,data},update:{}})));
    for(const {key,data} of artifacts)console.log(key+" synced ("+(Array.isArray(data)?data.length:0)+")");
  } finally { await prisma.$disconnect(); }
}
main().catch(err=>{console.error(err instanceof Error?err.message:"Sync failed");process.exitCode=1;});
