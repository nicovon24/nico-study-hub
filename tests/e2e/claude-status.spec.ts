import { expect, test } from "@playwright/test";

test("Claude ofrece práctica en tres perfiles y mantiene el simulacro pendiente", async ({page})=>{
  test.skip(process.env.STUDY_DB_ENV!=="development","Requiere Neon development");
  await page.goto("/dashboard");
  await expect(page.locator('a[href="/claude"].card')).toContainText("Associate, Developer y Architect Foundations");
  await page.getByRole("link",{name:"Claude",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Claude Foundations"})).toBeVisible();
  await expect(page.getByRole("article").filter({hasText:"Associate Foundations"})).toContainText("100");
  await expect(page.getByRole("article").filter({hasText:"Developer Foundations"})).toContainText("100");
  await expect(page.getByRole("article").filter({hasText:"Architect Foundations"})).toContainText("100");
  await expect(page.getByRole("button",{name:/Iniciar sesión de estudio/})).toBeVisible();
  await expect(page.getByRole("combobox",{name:"Modo"}).getByRole("option",{name:"Examen"})).toHaveCount(0);
  await expect(page.getByText("100 preguntas disponibles")).toBeVisible();
  await page.getByRole("combobox",{name:"Certificación / perfil"}).selectOption("architect");
  await expect(page.getByText("100 preguntas disponibles")).toBeVisible();
  await page.getByRole("link",{name:"AWS",exact:true}).click();
  await expect(page.getByRole("button",{name:"Iniciar sesión de estudio"})).toBeVisible();
  await page.getByRole("link",{name:"Interviews",exact:true}).click();
  await expect(page.getByRole("button",{name:"Iniciar sesión de estudio"})).toBeVisible();
});
