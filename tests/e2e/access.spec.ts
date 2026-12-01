import { expect, test } from "@playwright/test";

test("dos navegadores tienen identidades independientes, sin login", async ({ browser }) => {
  test.skip(process.env.STUDY_DB_ENV !== "development", "Requiere Neon development");
  const first = await browser.newContext();
  const second = await browser.newContext();
  try {
    const page = await first.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    const cookie = (await first.cookies()).find(c=>c.name==="studyhub-browser");
    expect(cookie?.httpOnly).toBe(true);
    await page.reload();
    expect((await first.cookies()).find(c=>c.name==="studyhub-browser")?.value).toBe(cookie?.value);
    const other = await second.newPage();
    await other.goto("/");
    await expect(other.getByRole("heading", {name:"Dashboard"})).toBeVisible();
    expect((await second.cookies()).find(c=>c.name==="studyhub-browser")?.value).not.toBe(cookie?.value);
  } finally { await first.close(); await second.close(); }
});
