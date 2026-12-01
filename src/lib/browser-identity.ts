import { createHash, randomBytes } from "node:crypto";

export const STUDY_COOKIE = "studyhub-browser";
export const validBrowserToken = (value: string | undefined): value is string => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
export const newBrowserToken = () => randomBytes(32).toString("hex");
export const browserSubject = (token: string) => createHash("sha256").update(token).digest("hex");
