import {test,expect} from "@playwright/test";
import {encode} from "next-auth/jwt";
import {Pool} from "pg";
import {randomUUID} from "node:crypto";

test("guest favorites, custom architecture and SVG export",async({page})=>{
 await page.goto("/architecture-game");
 const lab=page.frameLocator("iframe");
 await lab.locator("#skipTutorial").click();
 await lab.locator("#awsPicker").selectOption("aws-04");
 await expect(lab.locator(".mission-title-row #favoriteMission")).toBeVisible();
 await lab.locator("#favoriteMission").click();
 await expect(lab.locator("#favoriteMission")).toHaveAttribute("aria-pressed","true");
 await lab.locator("#awsPicker").selectOption("aws-05");
 await expect(lab.locator("#favoriteMission")).toHaveAttribute("aria-pressed","false");
 await lab.locator("#awsPicker").selectOption("aws-04");
 await expect(lab.locator("#favoriteMission")).toHaveAttribute("aria-pressed","true");
 await lab.locator("#boardTools summary").click();await lab.locator("#saveArchitecture").click();
 await lab.locator("#planName").fill("Mi diagrama único");
 await lab.locator("#savePlanForm button[type=submit]").click();
 await lab.locator("#downloadDiagram").click();
 const download=page.waitForEvent("download");
 await lab.locator('[data-export="svg"]').click();
 expect((await download).suggestedFilename()).toMatch(/\.svg$/);
 await lab.locator("#downloadDiagram").click();
 const png=page.waitForEvent("download");
 await lab.locator('[data-export="png"]').click();
 expect((await png).suggestedFilename()).toMatch(/\.png$/);
 await lab.locator("#openLibrary").click();
 await expect(lab.locator("#libraryList")).toContainText("Mi diagrama único");
 await lab.locator("#librarySearch").fill("único");
 await expect(lab.locator("#libraryList")).toContainText("Mi diagrama único");
 await page.reload();
 await lab.locator("#openLibrary").click();
 await expect(lab.locator("#libraryList")).toContainText("Mi diagrama único");
});

test("signed account syncs across browsers and rejects stale writes and other accounts",async({browser})=>{
 test.setTimeout(180000);
 test.skip(process.env.STUDY_DB_ENV!=="development"||!process.env.AUTH_SECRET,"Requires Neon development and local Auth.js secret");
 const db=new Pool({connectionString:process.env.DATABASE_URL!});
 const create=async()=>{const id=randomUUID();await db.query('INSERT INTO "User"(id,provider,"providerSubject") VALUES ($1,$2,$3)',[id,"google","test-"+randomUUID()]);return {id};};
 const user=await create(),other=await create();
 console.log("Development fixtures ready");
 const cookie="authjs.session-token";
 const first=await browser.newContext({baseURL:"http://127.0.0.1:3100"}),second=await browser.newContext({baseURL:"http://127.0.0.1:3100"}),third=await browser.newContext({baseURL:"http://127.0.0.1:3100"});
 try{
 for(const [context,id] of [[first,user.id],[second,user.id],[third,other.id]] as const){
 await context.addCookies([{name:cookie,value:await encode({secret:process.env.AUTH_SECRET!,salt:cookie,token:{studyUserId:id,name:"Test"}}),url:"http://127.0.0.1:3100",httpOnly:true}]);
 }
 console.log("Signed test sessions prepared");
 const page=await first.newPage();page.on("response",r=>{if(r.url().endsWith("/api/game/state")&&!r.ok())console.log("Game response",r.status());});await page.goto("/architecture-game");
 console.log("Game page loaded");
 const lab=page.frameLocator("iframe");
 await lab.locator("#skipTutorial").click();
 await lab.locator("#awsPicker").selectOption("aws-04");
 await lab.locator("#favoriteMission").click();
 await expect(lab.locator("#saveStatus")).toHaveText("Sincronizado con tu cuenta",{timeout:60000});
 console.log("Game synced");
 await expect(lab.locator("#importProgress")).toHaveAttribute("hidden","");
 for(const [kind,id] of [["alb","1"],["ec2","2"],["rds","3"]]){
 await lab.locator(`[data-card="${kind}"]`).click();
 await lab.locator(`[data-slot="${id}"]`).click();
 }
 await lab.locator("#simulate").click();
 await expect(lab.locator("#boardStatus")).toHaveText("Misión resuelta",{timeout:60000});
 await expect(lab.locator("#saveStatus")).toHaveText("Sincronizado con tu cuenta",{timeout:60000});
 const state=await (await first.request.get("/api/game/state")).json();
 expect(state.accountId).toBe(user.id);expect(state.data.favorites).toContain("aws-04");expect(state.data.completed).toContain("aws-04");
 await page.goto("/history?mode=ARCHITECTURE");
 await expect(page.getByRole("heading",{name:"Simulaciones de arquitectura"})).toBeVisible();
 await expect(page.getByRole("row").filter({hasText:"Aprobado"})).toContainText("100%");
 const isolatedHistory=await third.newPage();await isolatedHistory.goto("/history?mode=ARCHITECTURE");
 await expect(isolatedHistory.getByText("No hay simulaciones registradas para estos filtros.")).toBeVisible();

 const otherPage=await second.newPage();await otherPage.goto("/architecture-game");
 const secondLab=otherPage.frameLocator("iframe");
 await expect(secondLab.locator("#awsPicker")).toHaveValue("aws-04");
 await expect(secondLab.locator("#boardStatus")).toHaveText("Misión resuelta");
 await secondLab.locator("#openLibrary").click();
 await expect(secondLab.locator("#libraryList")).toContainText("Misiones favoritas · 1");
 const isolated=await (await third.request.get("/api/game/state")).json();expect(isolated.data.favorites).toEqual([]);
 const headers={Origin:"http://127.0.0.1:3100"};
 const forbidden=await third.request.post("/api/game/state",{headers,data:{type:"save",accountId:user.id,data:state.data,profileRevision:state.profileRevision,revisions:state.revisions}});
 expect(forbidden.status()).toBe(403);
 const stale=await first.request.post("/api/game/state",{headers,data:{type:"save",accountId:user.id,data:state.data,profileRevision:-1,revisions:state.revisions}});
 expect(stale.status()).toBe(409);
 }finally{
 await Promise.allSettled([first.close(),second.close(),third.close()]);
 const ids=[user.id,other.id];
 for(const table of ["GameAttempt","GameProgress","GameProfile","GameBookmark","SavedArchitecture"])await db.query('DELETE FROM "'+table+'" WHERE "userId"=ANY($1)',[ids]);
 await db.query('DELETE FROM "User" WHERE id=ANY($1)',[ids]);await db.end();
 }
});

test("signed account has no browser import and keeps guest history separate",async({browser})=>{
 test.setTimeout(180000);
 test.skip(process.env.STUDY_DB_ENV!=="development"||!process.env.AUTH_SECRET,"Requires Neon development and local Auth.js secret");
 const db=new Pool({connectionString:process.env.DATABASE_URL!});
 const userId=randomUUID(),sourceId=randomUUID(),sessionId=randomUUID();
 const {createHash,randomBytes}=await import("node:crypto");
 const guestToken=randomBytes(32).toString("hex"),subject=createHash("sha256").update(guestToken).digest("hex");
 const context=await browser.newContext({baseURL:"http://127.0.0.1:3100"});
 try{
 await db.query('INSERT INTO "User"(id,provider,"providerSubject") VALUES ($1,$2,$3),($4,$5,$6)',[userId,"google","test-"+randomUUID(),sourceId,"browser",subject]);
 await db.query(`INSERT INTO "StudySession"(id,"userId",module,"trackId",mode,status,filters,items) VALUES ($1,$2,'aws','test','PRACTICE','COMPLETED','{}','[]')`,[sessionId,sourceId]);
 const cookie="authjs.session-token";
 await context.addCookies([{name:cookie,value:await encode({secret:process.env.AUTH_SECRET!,salt:cookie,token:{studyUserId:userId,name:"Test"}}),url:"http://127.0.0.1:3100",httpOnly:true},{name:"studyhub-browser",value:guestToken,url:"http://127.0.0.1:3100",httpOnly:true}]);
 const page=await context.newPage();await page.goto("/account");
 await expect(page.getByRole("heading",{name:"Mi cuenta"})).toBeVisible();
 await expect(page.getByRole("button",{name:"Cerrar sesión"})).toBeVisible();
 await expect(page.getByRole("button",{name:/Importar avances/})).toHaveCount(0);
 expect((await context.request.post("/api/account/import",{headers:{Origin:"http://127.0.0.1:3100"},data:{accountId:userId,confirm:true,game:null}})).status()).toBe(404);
 expect((await db.query('SELECT "userId" FROM "StudySession" WHERE id=$1',[sessionId])).rows[0].userId).toBe(sourceId);
 }finally{
 await context.close().catch(()=>{});
 await db.query('DELETE FROM "BrowserImport" WHERE "sourceUserId"=$1',[sourceId]);
 await db.query('DELETE FROM "StudySession" WHERE id=$1',[sessionId]);
 await db.query('DELETE FROM "User" WHERE id=ANY($1)',[[userId,sourceId]]);await db.end();
 }
});
