import { test, expect } from "@playwright/test";

test("Next.js serves the two architecture campaigns and preserves local progress", async ({page}) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/architecture-game");
  await expect(page.getByRole("link",{name:"Volver a Nico Study Hub"})).toBeVisible();
  const lab = page.frameLocator('iframe[title^="Red Bird Lab"]');
  await lab.locator("#skipTutorial").click();
  await expect(lab.locator("#awsPicker option")).toHaveCount(60);
  await lab.locator('button[data-world="system"]').click();
  await expect(lab.locator("#systemPicker option")).toHaveCount(60);
  await lab.locator("#systemPicker").selectOption("sd-01");
  for (const [kind,id] of [["web","1"],["app","2"],["pg","3"]]) {
    await lab.locator(`[data-card="${kind}"]`).click();
    await lab.locator(`[data-slot="${id}"]`).click();
  }
  await lab.locator("#simulate").click();
  await expect(lab.locator("#boardStatus")).toHaveText("Misión resuelta");
  await lab.locator("#infoToggle").click();
  await expect(lab.locator("#completionCount")).toHaveText("1 / 60 System Design completadas");
  const downloadPromise=page.waitForEvent("download");
  await lab.locator("#exportProgress").click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe("red-bird-progress.json");
  await lab.locator("#closeInfo").click();
  await page.reload();
  await lab.locator('button[data-world="system"]').click();
  await expect(lab.locator('#systemPicker option[value="sd-01"]')).toContainText("✓");
  // Simulate a fresh browser origin, then restore the exported file locally.
  const backupPath = await download.path();
  expect(backupPath).toBeTruthy();
  await page.evaluate(() => localStorage.removeItem("red-bird-lab:v1"));
  await page.reload();
  await lab.locator("#skipTutorial").click();
  await lab.locator("#infoToggle").click();
  await lab.locator("#progressFile").setInputFiles(backupPath!);
  await lab.locator('button[data-world="system"]').click();
  await expect(lab.locator('#systemPicker option[value="sd-01"]')).toContainText("✓");
  await page.setViewportSize({width:390,height:844});
  await lab.locator("#systemPicker").selectOption("sd-58");
  await expect(lab.locator("#canvas")).toBeVisible();
  await expect(lab.locator("#cards")).toBeVisible();
  await expect.poll(async()=>lab.locator("#canvas").evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThan(50);
  expect(errors).toEqual([]);
});

test("reopening from Dashboard restores the exact solved level and each campaign's last level", async ({page}) => {
  test.skip(process.env.STUDY_DB_ENV!=="development", "Dashboard requiere Neon development");
  await page.goto("/architecture-game");
  const lab=page.frameLocator('iframe[title^="Red Bird Lab"]');
  await lab.locator("#skipTutorial").click();
  await lab.locator("#awsPicker").selectOption("aws-04");
  for(const [kind,id] of [["alb","1"],["ec2","2"],["rds","3"]]){
    await lab.locator(`[data-card="${kind}"]`).click();
    await lab.locator(`[data-slot="${id}"]`).click();
  }
  await lab.locator("#simulate").click();
  await expect(lab.locator("#boardStatus")).toHaveText("Misión resuelta");
  await expect(lab.locator("#campaignProgress")).toHaveText("1 / 60 completadas");
  await page.getByRole("link",{name:"Volver a Nico Study Hub"}).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("navigation",{name:"Navegación principal"}).getByRole("link",{name:"Architecture Game"}).click();
  await expect(lab.locator("#awsPicker")).toHaveValue("aws-04");
  await expect(lab.locator("#boardStatus")).toHaveText("Misión resuelta");
  await expect(lab.locator('#awsPicker option[value="aws-04"]')).toContainText("✓");
  await expect(lab.locator('[data-slot="2"]')).toContainText("EC2");
  await lab.locator('button[data-world="system"]').click();
  await lab.locator("#systemPicker").selectOption("sd-04");
  await lab.locator('[data-card="rest"]').click();
  await lab.locator('[data-slot="1"]').click();
  await lab.locator('button[data-world="aws"]').click();
  await expect(lab.locator("#awsPicker")).toHaveValue("aws-04");
  await lab.locator('button[data-world="system"]').click();
  await expect(lab.locator("#systemPicker")).toHaveValue("sd-04");
  await page.reload();
  await expect(lab.locator("#systemPicker")).toHaveValue("sd-04");
  await expect(lab.locator('[data-slot="1"]')).toHaveClass(/occupied/);
  await page.setViewportSize({width:390,height:844});
  await expect(page.getByRole("link",{name:"Volver a Nico Study Hub"})).toBeVisible();
  await expect(lab.locator("#canvas")).toBeVisible();
  await expect(lab.locator("#cards")).toBeVisible();
});

test("Next.js exposes the advanced AWS campaign and restores a passed event",async({page})=>{
 await page.goto("/architecture-game");
 const lab=page.frameLocator('iframe[title^="Red Bird Lab"]');
 await lab.locator("#skipTutorial").click();
 await expect(lab.locator("#awsPicker option")).toHaveCount(60);
 await lab.locator("#awsPicker").selectOption("aws-53");
 await expect(lab.locator("#eventSequence .event-step")).toHaveCount(2);
 await lab.locator('[data-card="cw"]').click();
 await lab.locator('[data-slot="3"]').click();
 await lab.locator("#simulate").click();
 await expect(lab.locator("#boardStatus")).toHaveText("Evento superado");
 await page.reload();
 await expect(lab.locator("#awsPicker")).toHaveValue("aws-53");
 await expect(lab.locator("#eventSequence .passed")).toHaveCount(1);
 await lab.locator("#simulate").click();
 await expect(lab.locator("#boardStatus")).toHaveText("Requiere revisión");
 await lab.locator('[data-card="multi"]').click();
 await lab.locator('[data-slot="2"]').click();
 await lab.locator("#replace").click();
 await lab.locator("#simulate").click();
 await expect(lab.locator("#boardStatus")).toHaveText("Misión resuelta");
 await expect(lab.locator('#awsPicker option[value="aws-53"]')).toContainText("✓");
});

test("vertical presentation keeps relationships and confirmations separate from state",async({page})=>{
 const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
 await page.setViewportSize({width:1440,height:900});
 await page.goto("/architecture-game");const lab=page.frameLocator("iframe");
 await lab.locator("#skipTutorial").click();
 await lab.locator("#awsPicker").selectOption("aws-04");
 await expect(lab.locator("#canvas")).toHaveAttribute("data-orientation","vertical");
 await expect(lab.locator("#canvas")).toHaveClass(/map/);
 const count=await lab.locator("#nodes [data-slot]").count();expect(count).toBeGreaterThan(2);
 const board=await lab.locator("#play").boundingBox(),deck=await lab.locator("#deck").boundingBox();
 expect(deck!.x).toBeGreaterThan(board!.x+board!.width-3);
 for(const [kind,id] of [["alb","1"],["ec2","2"],["rds","3"]]){
  await lab.locator(`[data-card="${kind}"]`).click();await lab.locator(`[data-slot="${id}"]`).click();
 }
 await lab.locator("#favoriteMission").click();
 await expect(lab.locator(".swal2-toast")).toContainText("Diagrama añadido a favoritos");
 await lab.locator("#boardTools summary").click();await lab.locator("#orientationView").click();
 await expect(lab.locator("#canvas")).toHaveAttribute("data-orientation","horizontal");
 await expect(lab.locator('[data-slot="2"]')).toContainText("EC2");
 await lab.locator("#boardTools summary").click();await lab.locator("#orientationView").click();
 await lab.locator("#reset").click();
 await expect(lab.getByRole("dialog",{name:"¿Reiniciar misión?"})).toBeVisible();
 await lab.getByRole("button",{name:"Cancelar",exact:true}).click();
 await expect(lab.locator('[data-slot="2"]')).toContainText("EC2");
 await lab.locator("#reset").click();await lab.getByRole("button",{name:"Reiniciar",exact:true}).last().click();
 await expect(lab.locator('[data-slot="2"]')).toHaveClass(/empty/);
 await expect(lab.locator("#favoriteMission")).toHaveAttribute("aria-pressed","true");
 await page.setViewportSize({width:390,height:844});
 const mobileBoard=await lab.locator("#play").boundingBox(),mobileDeck=await lab.locator("#deck").boundingBox();
 expect(mobileDeck!.y).toBeGreaterThan(mobileBoard!.y+mobileBoard!.height-3);
 await expect(lab.locator("#simulate")).toBeVisible();
 expect(await lab.locator("body").evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 expect(errors).toEqual([]);
});

test("saved plan confirmations and print use the selected orientation",async({page})=>{
 page.setDefaultTimeout(10000);
 await page.goto("/architecture-game");const lab=page.frameLocator("iframe");
 await lab.locator("#skipTutorial").click();await lab.locator("#awsPicker").selectOption("aws-01");
 await lab.locator('[data-card="ec2"]').dragTo(lab.locator('[data-slot="1"]'));
 await expect(lab.locator('[data-slot="1"]')).toContainText("EC2");
 await lab.locator("#boardTools summary").click();await lab.locator("#saveArchitecture").click();await lab.locator("#planName").fill("Plan de prueba");
 await lab.locator("#savePlanForm button[type=submit]").click();
 await expect(lab.locator(".swal2-toast")).toContainText("Arquitectura guardada");
 await lab.locator("#openLibrary").click();
 await lab.getByRole("button",{name:"Recuperar plano"}).click();
 await expect(lab.getByRole("dialog",{name:"¿Recuperar este plano?"})).toBeVisible();
 await page.keyboard.press("Escape");
 await expect(lab.locator("#libraryList")).toContainText("Plan de prueba");
 await lab.getByRole("button",{name:"Recuperar plano"}).click();
 await lab.getByRole("button",{name:"Recuperar",exact:true}).click();
 await expect(lab.locator('[data-slot="1"]')).toContainText("EC2");
 await lab.locator("#downloadDiagram").click();
 const popupPromise=page.waitForEvent("popup");
 await lab.locator('[data-export="print"]').click();
 const popup=await popupPromise;
 await expect(popup.locator("svg")).toHaveAttribute("width","1000");
 expect(await popup.locator("style").textContent()).toContain("size:portrait");
 await popup.close();
 await lab.locator('[data-slot="1"]').click();
 await lab.locator('[data-slot-action="remove"]').click();
 await lab.getByRole("button",{name:"Cancelar",exact:true}).click();
 await expect(lab.locator('[data-slot="1"]')).toContainText("EC2");
 await lab.locator('[data-slot-action="remove"]').click();
 await lab.getByRole("button",{name:"Quitar",exact:true}).click();
 await expect(lab.locator('[data-slot="1"]')).toHaveClass(/empty/);
 await lab.locator("#openLibrary").click();
 await lab.getByRole("button",{name:"Eliminar plano Plan de prueba"}).click();
 await lab.getByRole("button",{name:"Cancelar",exact:true}).click();
 await expect(lab.locator("#libraryList")).toContainText("Plan de prueba");
 await lab.getByRole("button",{name:"Eliminar plano Plan de prueba"}).click();
 await lab.getByRole("button",{name:"Eliminar",exact:true}).click();
 await expect(lab.locator("#libraryList")).not.toContainText("Plan de prueba");
});

test("compact laptop workspace and Zen preserve the tutorial and navigation",async({page})=>{
 await page.setViewportSize({width:1150,height:636});
 await page.goto("/architecture-game");const lab=page.frameLocator("iframe");
 await expect(lab.locator("#canvas")).toBeVisible();
 const before=await lab.locator("#canvas").boundingBox();
 expect(before!.height).toBeGreaterThanOrEqual(410);
 await expect(page.getByRole("link",{name:"Volver a Nico Study Hub"})).toBeVisible();
 await expect(lab.locator("#nextMission")).toBeVisible();
 await expect(lab.locator("#cards")).toBeVisible();
 await expect(lab.locator("#simulate")).toBeVisible();
 await lab.locator("#boardTools summary").click();
 await expect(lab.locator("#orientationView")).toBeVisible();
 await expect(lab.locator("#saveArchitecture")).toBeVisible();
 await page.keyboard.press("Escape");
 await expect(lab.locator("#orientationView")).toBeHidden();
 await lab.locator("#zenToggle").click();
 await expect(lab.locator("html")).toHaveAttribute("data-zen","true");
 await expect(lab.locator("#nextMission")).toBeVisible();
 await expect(lab.locator("#canvas")).toBeVisible();
 expect((await lab.locator("#canvas").boundingBox())!.height).toBeGreaterThanOrEqual(490);
 await expect(page.getByRole("link",{name:"Volver a Nico Study Hub"})).toBeHidden();
 await page.keyboard.press("Escape");
 await expect(lab.locator("html")).not.toHaveAttribute("data-zen","true");
 await expect(page.getByRole("link",{name:"Volver a Nico Study Hub"})).toBeVisible();
 await expect(lab.locator("#guideTitle")).toContainText("Elegí el servicio EC2");
 await page.setViewportSize({width:390,height:844});
 await expect(lab.locator("#canvas")).toBeVisible();await expect(lab.locator("#cards")).toBeVisible();
 const toolbar=await lab.locator(".board-head").boundingBox();expect(toolbar!.height).toBeLessThan(45);
 expect(await lab.locator("body").evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});

test("architecture loader handles delayed cloud state and allows retry",async({page})=>{
 let release:()=>void=()=>{},count=0,blocked=true;
 const gate=new Promise<void>(resolve=>{release=resolve;});
 await page.route("**/api/game/state",async route=>{
  if(route.request().method()!=="GET"){await route.continue();return;}
  count++;if(blocked){await gate;await route.fulfill({status:503,contentType:"application/json",body:'{"error":"test failure"}'});}
  else await route.continue();
 });
 await page.goto("/architecture-game");
 const lab=page.frameLocator("iframe");
 await expect.poll(()=>count).toBeGreaterThanOrEqual(1);
 await expect(lab.locator("#labLoading")).toBeVisible();
 await expect(lab.locator("#loadTitle")).toHaveText("Preparando tu laboratorio");
 await expect(lab.locator("main")).toHaveAttribute("inert","");
 release();
 await expect(lab.locator("#loadTitle")).toHaveText("No pudimos cargar el laboratorio");
 blocked=false;await lab.getByRole("button",{name:"Reintentar"}).click();
 await expect(lab.locator("#labLoading")).toBeHidden();
 await expect(lab.locator("#canvas")).toBeVisible();
 await expect(lab.locator("#skipTutorial")).toBeVisible();
});
