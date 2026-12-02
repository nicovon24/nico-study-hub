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
