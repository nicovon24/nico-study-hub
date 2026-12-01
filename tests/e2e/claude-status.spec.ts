import { expect, test } from "@playwright/test";

test("Claude está en desarrollo y no permite iniciar una nueva sesión", async ({page})=>{
  test.skip(process.env.STUDY_DB_ENV!=="development","Requiere Neon development");
  await page.goto("/dashboard");
  await expect(page.locator('a[href="/claude"].card')).toContainText("In progress");
  await page.getByRole("link",{name:"Claude",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Claude Certifications"})).toBeVisible();
  await expect(page.getByRole("main").getByText("In progress",{exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Iniciar sesión de estudio"})).toHaveCount(0);
  await page.getByRole("link",{name:"AWS",exact:true}).click();
  await expect(page.getByRole("button",{name:"Iniciar sesión de estudio"})).toBeVisible();
  await page.getByRole("link",{name:"Interviews",exact:true}).click();
  await expect(page.getByRole("button",{name:"Iniciar sesión de estudio"})).toBeVisible();
});
