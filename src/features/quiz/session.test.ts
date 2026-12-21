import { expect, test, vi } from "vitest";

const mocks=vi.hoisted(()=>({bankFor:vi.fn(),db:vi.fn()}));
vi.mock("server-only",()=>({}));
vi.mock("@/features/quiz/catalog",()=>({bankFor:mocks.bankFor}));
vi.mock("@/lib/db",()=>({db:mocks.db}));

test("rechaza un examen Claude antes de leer el banco o crear una sesión",async()=>{
  const {startSession}=await import("./session");
  const filters={track:"developer",topic:"",subtopic:"",difficulty:"",locale:"en"};
  await expect(startSession("user","claude",filters,10,"EXAM","")).rejects.toThrow("Configuración inválida");
  expect(mocks.bankFor).not.toHaveBeenCalled();
  expect(mocks.db).not.toHaveBeenCalled();
});
