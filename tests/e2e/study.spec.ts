import { expect, test, type Page } from "@playwright/test";
async function login(page:Page) {
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"Dashboard"})).toBeVisible({timeout:20000});
}
test.describe("motor de estudio",()=>{
  test.skip(!process.env.DATABASE_URL||process.env.STUDY_DB_ENV!=="development","Requiere bancos privados y Neon development");
  test("práctica, favorito, resultado, nota y repaso",async({page,browser})=>{
    await login(page);
    await page.getByRole("link",{name:"AWS",exact:true}).click();
    await page.getByLabel("Cantidad").fill("1");
    await page.getByRole("button",{name:"Iniciar sesión de estudio"}).click();
    await expect(page.getByRole("heading",{name:"Sesión de estudio"})).toBeVisible({timeout:15000});
    await expect(page.locator(".quiz-topic")).toHaveCount(0);
    const outsider=await browser.newContext();
    try { const other=await outsider.newPage(); await other.goto(page.url()); await expect(other.getByRole("heading",{name:"Sesión de estudio"})).toHaveCount(0); } finally { await outsider.close(); }
    await page.getByRole("button",{name:"Añadir a favoritos"}).click();
    await expect(page.getByRole("button",{name:"Quitar de favoritos"})).toBeVisible();
    const option=page.locator("fieldset input").first();
    await option.check();
    await page.getByRole("button",{name:"Confirmar respuesta"}).click();
    await expect(page.getByText(/Respuesta (correcta|incorrecta)/).first()).toBeVisible({timeout:15000});
    await page.getByRole("button",{name:"Finalizar"}).click();
    await expect(page.getByRole("dialog",{name:"¿Finalizar la sesión?"})).toBeVisible();
    await page.getByRole("button",{name:"Cancelar",exact:true}).click();
    await expect(page.getByRole("heading",{name:"Sesión de estudio"})).toBeVisible();
    await page.getByRole("button",{name:"Finalizar"}).click();
    await page.getByRole("button",{name:"Finalizar examen"}).click();
    await expect(page.getByRole("heading",{name:"Resultados"})).toBeVisible({timeout:15000});
    await page.getByLabel("Notas personales").fill("Nota sintética de test");
    await page.getByRole("button",{name:"Guardar nota"}).click();
    await expect(page.getByText("Nota guardada",{exact:true})).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Notas personales")).toHaveValue("Nota sintética de test");
    await page.getByRole("link",{name:"Analytics",exact:true}).click();
    await expect(page.getByRole("heading",{name:"Analytics"})).toBeVisible();
    await expect(page.getByText("Por certificación / perfil")).toBeVisible();
    await page.getByRole("link",{name:"AWS",exact:true}).click();
    await page.getByLabel("Modo").selectOption("REVIEW");
    await page.getByLabel("Repasar").selectOption("favorites");
    await page.getByLabel("Cantidad").fill("1");
    await page.getByRole("button",{name:"Iniciar sesión de estudio"}).click();
    await expect(page.getByRole("heading",{name:"Sesión de estudio"})).toBeVisible();
    await expect(page.locator(".quiz-topic")).toHaveCount(0);
    await expect(page.getByRole("button",{name:"Quitar de favoritos"})).toBeVisible();
  });
  test("examen conserva borradores y solo corrige al finalizar",async({page})=>{
    await login(page);
    await page.getByRole("link",{name:"AWS",exact:true}).click();
    await page.getByLabel("Modo").selectOption("EXAM");
    await page.getByLabel("Cantidad").fill("2");
    await page.getByRole("button",{name:"Iniciar sesión de estudio"}).click();
    await expect(page.getByRole("heading",{name:"Sesión de estudio"})).toBeVisible({timeout:15000});
    await expect(page.locator(".quiz-topic")).toHaveCount(0);
    await page.locator("fieldset input").first().check();
    await expect(page.getByText("Borrador guardado automáticamente")).toBeVisible();
    await page.reload();
    await expect(page.locator("fieldset input").first()).toBeChecked();
    await page.getByRole("button",{name:"Marcar para revisar"}).click();
    await expect(page.getByRole("button",{name:"Quitar marca"})).toHaveAttribute("aria-pressed","true");
    await page.getByRole("button",{name:"Pantalla completa"}).click();
    await expect(page.locator(".quiz-shell")).toHaveAttribute("data-focus","true");
    await page.getByRole("button",{name:"Guardar y siguiente"}).click();
    await expect(page.locator(".quiz-shell")).toHaveAttribute("data-focus","true");
    await expect(page.getByText("Pregunta 2 de 2")).toBeVisible();
    await expect(page.getByText(/Respuesta correcta|Respuesta incorrecta/)).toHaveCount(0);
    await page.getByLabel("Navegador de preguntas").click();
    await page.getByRole("button",{name:/Ir a pregunta 1/}).click();
    await expect(page.getByText("Pregunta 1 de 2")).toBeVisible();
    await expect(page.locator("fieldset input").first()).toBeChecked();
    await expect(page.getByRole("button",{name:"Quitar marca"})).toHaveAttribute("aria-pressed","true");
    await page.getByRole("button",{name:"Salir de pantalla completa"}).click();
    await expect(page.locator(".quiz-shell")).toHaveAttribute("data-focus","false");
    await page.reload();
    await expect(page.locator("fieldset input").first()).toBeChecked();
    await page.getByRole("button",{name:"Finalizar"}).click();
    await expect(page.getByRole("dialog",{name:"¿Finalizar la sesión?"})).toBeVisible();
    await page.getByRole("button",{name:"Cancelar",exact:true}).click();
    await expect(page.getByRole("heading",{name:"Sesión de estudio"})).toBeVisible();
    await page.getByRole("button",{name:"Finalizar"}).click();
    await page.getByRole("button",{name:"Finalizar examen"}).click();
    await expect(page.getByRole("heading",{name:"Resultados"})).toBeVisible({timeout:20000});
    await expect(page.getByText("SKIPPED",{exact:true})).toBeVisible();
    await expect(page.getByText("No aprobado",{exact:true})).toBeVisible();
    const result=await page.locator(".history-score strong").textContent();
    await page.getByRole("link",{name:"Volver al historial"}).click();
    await expect(page.getByRole("row").filter({hasText:"No aprobado"})).toContainText(result!);

  });
});

test("responsive navigation and persistent theme",async({page})=>{
 test.skip(process.env.STUDY_DB_ENV!=="development","Requiere Neon development");
 await page.setViewportSize({width:390,height:844});
 await login(page);
 for(const [link,title] of [["AWS","AWS Certifications"],["Claude","Claude Certifications"],["Interviews","Technical Interviews"],["History","History"],["Analytics","Analytics"],["Dashboard","Dashboard"]]){
  await page.getByRole("link",{name:link,exact:true}).click();
  await expect(page.getByRole("heading",{name:title,exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.getByRole("button",{name:"Cambiar tema"}).click();
 const theme=await page.locator("html").getAttribute("data-theme");
 await page.reload();
 await expect(page.locator("html")).toHaveAttribute("data-theme",theme!);
});
