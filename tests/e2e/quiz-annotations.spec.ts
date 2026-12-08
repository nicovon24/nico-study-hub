import {expect,test,type Page} from "@playwright/test";
import {Pool} from "pg";
import {execFileSync} from "node:child_process";
import {randomUUID} from "node:crypto";

async function chooseRange(page:Page,start:number,end:number){
 await page.locator(".quiz-question").evaluate((root,{start,end})=>{
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let offset=0,first:Node|null=null,last:Node|null=null,firstOffset=0,lastOffset=0;
  while(walker.nextNode()){
   const node=walker.currentNode,length=node.textContent!.length;
   if(!first&&start>=offset&&start<offset+length){first=node;firstOffset=start-offset;}
   if(end>offset&&end<=offset+length){last=node;lastOffset=end-offset;break;}
   offset+=length;
  }
  if(!first||!last)throw new Error("Missing selection nodes");
  const range=document.createRange();range.setStart(first,firstOffset);range.setEnd(last,lastOffset);
  const selection=window.getSelection()!;selection.removeAllRanges();selection.addRange(range);
 },{start,end});
}

test("manual annotations persist, undo and never select options",async({page,browser})=>{
 test.setTimeout(180000);
 test.skip(process.env.STUDY_DB_ENV!=="development","Requires Neon development");
 await page.goto("/aws");
 await page.getByLabel("Tema",{exact:true}).selectOption("Estimating responsibly");
 await page.getByLabel("Cantidad").fill("2");
 await page.getByRole("button",{name:/Iniciar sesión de estudio/}).click();
 const prompt=page.locator(".quiz-question");
 await expect(prompt).toBeVisible();
 const original=await prompt.textContent();
 const url=page.url();
 await chooseRange(page,0,7);
 await page.getByRole("button",{name:"Resaltar texto"}).click();
 await expect(prompt.locator("mark")).toHaveCount(1);
 await expect(page.getByRole("button",{name:"Resaltar texto"})).toBeEnabled();
 await page.getByRole("button",{name:"Resaltar texto"}).click();
 await expect(page.getByRole("button",{name:"Resaltar texto"})).toHaveAttribute("aria-pressed","true");
 await chooseRange(page,12,19);
 await prompt.dispatchEvent("pointerup",{pointerType:"mouse"});
 await expect(prompt.locator("mark")).toHaveCount(2);
 await expect(page.getByRole("button",{name:"Tachar opción 1"})).toBeEnabled();
 const first=page.locator("fieldset input").first();
 await page.getByRole("button",{name:"Tachar opción 1"}).click();
 await expect(page.getByRole("button",{name:"Restaurar opción 1"})).toHaveAttribute("aria-pressed","true");
 await expect(first).not.toBeChecked();
 await expect(page.getByRole("button",{name:"Restaurar opción 1"})).toBeEnabled();
 await first.check();
 await expect(first).toBeChecked();
 await page.getByRole("button",{name:"Restaurar opción 1"}).click();
 await expect(page.getByRole("button",{name:"Tachar opción 1"})).toBeEnabled();
 await expect(first).toBeChecked();
 await page.getByRole("button",{name:"Tachar opción 1"}).click();
 await expect(page.getByRole("button",{name:"Restaurar opción 1"})).toBeEnabled();
 await page.getByRole("button",{name:"Siguiente"}).click();
 await expect(page.getByText("Pregunta 2 de 2")).toBeVisible();
 await expect(prompt.locator("mark")).toHaveCount(0);
 await page.getByRole("button",{name:"Anterior"}).click();
 await expect(prompt.locator("mark")).toHaveCount(2);
 await expect(prompt).toHaveText(original!);
 await expect(page.getByRole("button",{name:"Restaurar opción 1"})).toBeVisible();
 await expect(first).toBeChecked();
 await page.reload();
 await expect(prompt.locator("mark")).toHaveCount(2);
 await page.getByRole("button",{name:"Guardar y salir"}).click();
 await expect(page.getByRole("heading",{name:"History"})).toBeVisible();
 await page.locator('a[href="'+new URL(url).pathname+'"]').click();
 await expect(prompt.locator("mark")).toHaveCount(2);
 const outsider=await browser.newContext();
 try{const other=await outsider.newPage();await other.goto(url);await expect(other.locator(".quiz-question")).toHaveCount(0);}finally{await outsider.close();}
 await page.setViewportSize({width:390,height:844});
 await page.getByRole("button",{name:"Cambiar tema"}).click();
 await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
 await page.getByRole("button",{name:"Pantalla completa"}).click();
 await expect(page.locator(".quiz-shell")).toHaveAttribute("data-focus","true");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:/Quitar resaltado:/}).first().focus();
 await page.keyboard.press("Enter");
 await expect(prompt.locator("mark")).toHaveCount(1);
 await expect(page.getByRole("button",{name:"Borrar resaltados"})).toBeEnabled();
 await page.getByRole("button",{name:"Borrar resaltados"}).click();
 await expect(prompt.locator("mark")).toHaveCount(0);
 await expect(page.getByRole("button",{name:"Restaurar opción 1"})).toBeEnabled();
 await page.getByRole("button",{name:"Restaurar opción 1"}).click();
 await expect(page.getByRole("button",{name:"Tachar opción 1"})).toBeEnabled();
 await page.reload();
 await expect(prompt.locator("mark")).toHaveCount(0);
 await expect(page.getByRole("button",{name:"Tachar opción 1"})).toBeVisible();

 // Verify the actual persistence service on a disposable development identity.
 const sessionId=new URL(url).pathname.split("/").at(-1)!;
 const db=new Pool({connectionString:process.env.DATABASE_URL!});
 const otherId=randomUUID();
 try{
  const owner=(await db.query('SELECT "userId" FROM "StudySession" WHERE id=$1',[sessionId])).rows[0].userId;
  await db.query('INSERT INTO "User"(id,provider,"providerSubject") VALUES ($1,\'browser\',$2)',[otherId,"test-"+otherId]);
  const result=execFileSync(process.execPath,["--conditions=react-server","--import","tsx","-e",
   "import('./src/features/quiz/session.ts').then(async m=>{const fn=(m.default??m).saveSessionAnnotations;const [owner,other,id]=process.argv.slice(1);const denied=await fn(other,id,0,{highlights:[{start:0,end:2}],crossedOut:[]});let invalid=false;try{await fn(owner,id,0,{highlights:[{start:0,end:999999}],crossedOut:[]})}catch{invalid=true}console.log(JSON.stringify({denied,invalid}));process.exit(0)})",owner,otherId,sessionId],{encoding:"utf8",timeout:30000});
  expect(JSON.parse(result.trim())).toEqual({denied:false,invalid:true});
 }finally{await db.query('DELETE FROM "User" WHERE id=$1',[otherId]);await db.end();}
});

test("exam annotations coexist with saved answers and scoring",async({page})=>{
 test.setTimeout(120000);
 test.skip(process.env.STUDY_DB_ENV!=="development","Requires Neon development");
 await page.goto("/aws");
 await page.getByLabel("Modo").selectOption("EXAM");
 await page.getByLabel("Tema",{exact:true}).selectOption("Estimating responsibly");
 await page.getByLabel("Cantidad").fill("1");
 await page.getByRole("button",{name:/Iniciar sesión de estudio/}).click();
 const prompt=page.locator(".quiz-question");
 await expect(prompt).toBeVisible();
 await chooseRange(page,0,9);
 await page.getByRole("button",{name:"Resaltar texto"}).click();
 await expect(prompt.locator("mark")).toHaveCount(1);
 await expect(page.getByRole("button",{name:"Tachar opción 1"})).toBeEnabled();
 await page.getByRole("button",{name:"Tachar opción 1"}).click();
 await expect(page.getByRole("button",{name:"Restaurar opción 1"})).toBeEnabled();
 await expect(page.locator("fieldset input").first()).not.toBeChecked();
 await page.reload();
 await expect(prompt.locator("mark")).toHaveCount(1);
 await expect(page.getByRole("button",{name:"Restaurar opción 1"})).toBeVisible();
 await page.getByRole("button",{name:"Finalizar"}).click();
 await page.getByRole("button",{name:"Finalizar examen"}).click();
 await expect(page.getByRole("heading",{name:"Resultados"})).toBeVisible();
 await expect(page.getByText("SKIPPED",{exact:true})).toBeVisible();
});
