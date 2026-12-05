import {test,expect} from "@playwright/test";
import {encode} from "next-auth/jwt";
import {Pool} from "pg";
import {randomUUID} from "node:crypto";
import {execFileSync} from "node:child_process";

test("completed-only performance, abandonment deletion, filters and responsive layout",async({browser})=>{
 test.setTimeout(180000);
 test.skip(process.env.STUDY_DB_ENV!=="development"||!process.env.AUTH_SECRET,"Requires Neon development and Auth.js secret");
 const db=new Pool({connectionString:process.env.DATABASE_URL!});
 const user=randomUUID(),other=randomUUID(),completed=randomUUID(),abandoned=randomUUID(),active=randomUUID(),foreign=randomUUID(),second=randomUUID();
 const context=await browser.newContext({baseURL:"http://127.0.0.1:3100"});
 try{
  await db.query('INSERT INTO "User"(id,provider,"providerSubject") VALUES ($1,$2,$3),($4,$2,$5)',[user,"google","test-"+user,other,"test-"+other]);
  for(const [id,owner,track,status] of [[completed,user,"completed-test","COMPLETED"],[second,user,"second-test","COMPLETED"],[abandoned,user,"abandoned-test","ABANDONED"],[active,user,"active-test","ACTIVE"],[foreign,other,"foreign-test","ABANDONED"]]){
   await db.query('INSERT INTO "StudySession"(id,"userId",module,"trackId",mode,status,filters,items,"endedAt","activeSeconds") VALUES ($1,$2,\'aws\',$3,$5,$4,\'{}\',\'[]\',now(),60)',[id,owner,track,status,status==="COMPLETED"?"EXAM":"PRACTICE"]);
   const outcomes=id===completed?["CORRECT","SKIPPED"]:id===second?["CORRECT"]:["INCORRECT","INCORRECT"];
   for(const [index,outcome] of outcomes.entries()){
    await db.query('INSERT INTO "QuestionAttempt"(id,"userId","sessionId","questionId","questionVersion",locale,module,"trackId",topic,type,"selectedOptionIds",outcome,score,"responseSeconds",feedback,snapshot) VALUES ($1,$2,$3,$4,\'1\',\'en\',\'aws\',$5,\'test\',\'single\',\'[]\',$6,$7,10,\'test\',\'{}\')',[randomUUID(),owner,id,"question-"+index,track,outcome,Number(outcome==="CORRECT")]);
   }
  }
  await db.query('INSERT INTO "Bookmark"("userId","questionId") VALUES ($1,\'question-0\')',[user]);
  await db.query('INSERT INTO "QuestionProgress"("userId","questionId",attempts,"incorrectCount","consecutiveCorrect","lastOutcome","lastAttemptAt","nextReviewAt") VALUES ($1,\'question-0\',10,10,0,\'INCORRECT\',now(),now())',[user]);
  const cookie="authjs.session-token";
  await context.addCookies([{name:cookie,value:await encode({secret:process.env.AUTH_SECRET!,salt:cookie,token:{studyUserId:user,name:"Test"}}),url:"http://127.0.0.1:3100",httpOnly:true}]);
  const page=await context.newPage();
  await page.goto("/dashboard");
  await expect(page.locator(".card").filter({has:page.getByText("Respondidas",{exact:true})}).locator(".metric")).toHaveText("2");
  await expect(page.locator(".card").filter({has:page.getByText("Puntuación promedio",{exact:true})}).locator(".metric")).toHaveText("75%");
  await expect(page.locator(".card").filter({has:page.getByText("Tiempo de estudio",{exact:true})}).locator(".metric")).toHaveText("2 min");
  await page.goto("/analytics");
  await expect(page.locator(".card").filter({has:page.getByRole("heading",{name:"Errores recurrentes"})}).locator(".metric")).toHaveText("0");
  await expect(page.locator(".card").filter({has:page.getByRole("heading",{name:"Última respuesta incorrecta"})}).locator(".metric")).toHaveText("0");
  await page.goto("/history?mode=EXAM");
  const chart=page.getByRole("region",{name:"Evolución del rendimiento"});
  await expect(chart).toBeVisible();
  await expect(chart.getByText("75%",{exact:true}).first()).toBeVisible();
  await expect(chart.locator(".history-performance-summary")).toContainText("100%");
  await expect(chart.locator(".history-performance-summary")).toContainText("Sesiones completadas2");
  await expect(chart.getByText(/Línea de referencia/)).toBeVisible();
  await chart.getByText("Datos del gráfico").click();
  for(const label of ["Día","Semana","Mes","Año","Intento"]){
   await chart.getByRole("button",{name:label,exact:true}).click();
   await expect(chart.getByRole("button",{name:label,exact:true})).toHaveAttribute("aria-pressed","true");
   await expect(chart.locator("details li")).toHaveCount(label==="Intento"?2:1);
  }
  await page.goto("/history");
  const refusal=execFileSync(process.execPath,["--conditions=react-server","--import","tsx","-e",
   "import('./src/features/quiz/session.ts').then(async m=>{const fn=(m.default??m).deleteAbandonedSession;const [owner,...ids]=process.argv.slice(1);console.log(JSON.stringify(await Promise.all(ids.map(id=>fn(owner,id)))));process.exit(0)})",user,completed,active,foreign],{encoding:"utf8",timeout:30000});
  expect(JSON.parse(refusal.trim())).toEqual([false,false,false]);
  await expect(page.getByRole("row").filter({hasText:"foreign-test"})).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Eliminar sesión abandonada"})).toHaveCount(1);
  await page.getByLabel("Estado de estudio").selectOption("ABANDONED");
  await page.getByRole("button",{name:"Aplicar filtros"}).click();
  await expect(chart.getByText(/Todavía no hay sesiones completadas/)).toBeVisible();
  const row=page.getByRole("row").filter({hasText:"abandoned-test"});
  await row.getByRole("button",{name:"Eliminar sesión abandonada"}).click();
  await expect(page.getByRole("dialog",{name:"¿Eliminar sesión abandonada?"})).toBeVisible();
  await page.getByRole("button",{name:"Cancelar",exact:true}).click();
  await expect(row).toBeVisible();
  await row.getByRole("button",{name:"Eliminar sesión abandonada"}).click();
  await page.getByRole("button",{name:"Eliminar sesión",exact:true}).click();
  await expect(row).toHaveCount(0);
  await expect(page.getByText("Sesión eliminada",{exact:true})).toBeVisible();
  expect((await db.query('SELECT id FROM "StudySession" WHERE id=ANY($1)',[[completed,second,active,abandoned,foreign]])).rows.map(r=>r.id).sort()).toEqual([completed,second,active,foreign].sort());
  expect((await db.query('SELECT id FROM "QuestionAttempt" WHERE "sessionId"=$1',[abandoned])).rowCount).toBe(0);
  expect((await db.query('SELECT id FROM "QuestionAttempt" WHERE "sessionId"=$1',[foreign])).rowCount).toBe(2);
  expect((await db.query('SELECT "questionId" FROM "Bookmark" WHERE "userId"=$1',[user])).rowCount).toBe(1);
  await page.goto("/history");
  await page.setViewportSize({width:390,height:844});
  await expect(chart).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await chart.getByRole("button",{name:"Semana",exact:true}).click();
  await expect(chart.getByRole("button",{name:"Semana",exact:true})).toHaveAttribute("aria-pressed","true");
 }finally{
  await context.close();
  for(const table of ["QuestionAttempt","QuestionProgress","Bookmark","StudySession"])await db.query('DELETE FROM "'+table+'" WHERE "userId"=ANY($1)',[[user,other]]);
  await db.query('DELETE FROM "User" WHERE id=ANY($1)',[[user,other]]);
  await db.end();
 }
});
