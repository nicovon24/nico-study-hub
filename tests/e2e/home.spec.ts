import { expect, test } from "@playwright/test";

test("raíz redirige al dashboard sin contraseña", async ({ page }) => {
  test.skip(process.env.STUDY_DB_ENV !== "development", "Requiere Neon development");
  await page.goto("/");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", {name:"Dashboard"})).toBeVisible();
});
test("servidor responde", async ({ request }) => {
  expect((await request.get("/api/health")).ok()).toBe(true);
});
