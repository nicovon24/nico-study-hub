import { expect, test } from "@playwright/test";

test("enfoque compacto, fallback y salida por Escape",async({page})=>{
 test.skip(process.env.STUDY_DB_ENV!=="development","Requiere Neon development");
 await page.addInitScript(()=>Object.defineProperty(document,"fullscreenEnabled",{value:false,configurable:true}));
 await page.setViewportSize({width:1366,height:768});
 await page.goto("/aws");
 await page.getByLabel("Tema",{exact:true}).selectOption("Estimating responsibly");
 await page.getByLabel("Cantidad").fill("2");
 await page.getByRole("button",{name:"Iniciar sesión de estudio"}).click();
 await expect(page.getByRole("heading",{name:"Sesión de estudio"})).toBeVisible();
 await expect(page.getByRole("button",{name:"Añadir a favoritos"})).toHaveText("");
 await expect(page.getByLabel("Navegador de preguntas")).toBeVisible();
 await expect(page.getByRole("button",{name:/Ir a pregunta 2/})).not.toBeVisible();
 await page.getByRole("button",{name:"Pantalla completa"}).click();
 await expect(page.locator(".quiz-shell")).toHaveAttribute("data-focus","true");
 for(const size of [{width:1366,height:768},{width:1440,height:900},{width:390,height:844}]){
  await page.setViewportSize(size);
  const metrics=await page.evaluate(()=>({document:document.documentElement.scrollHeight,viewport:innerHeight,width:document.documentElement.scrollWidth,viewportWidth:innerWidth,content:document.querySelector(".quiz-content")!.scrollHeight,available:document.querySelector(".quiz-content")!.clientHeight}));
  expect(metrics.document).toBeLessThanOrEqual(metrics.viewport);
  expect(metrics.width).toBeLessThanOrEqual(metrics.viewportWidth);
  if(size.width>720)expect(metrics.content).toBeLessThanOrEqual(metrics.available);
 }
 await page.setViewportSize({width:390,height:340});
 const scroll=await page.locator(".quiz-content").evaluate(el=>{el.scrollTop=el.scrollHeight;return {scrollTop:el.scrollTop,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight};});
 expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight);
 expect(scroll.scrollTop).toBeGreaterThan(0);
 await expect(page.getByRole("button",{name:"Siguiente"})).toBeInViewport();
 await page.setViewportSize({width:390,height:844});
 await page.getByRole("button",{name:"Siguiente"}).click();
 await expect(page.getByText("Pregunta 2 de 2")).toBeVisible();
 await expect(page.locator(".quiz-shell")).toHaveAttribute("data-focus","true");
 await page.keyboard.press("Escape");
 await expect(page.locator(".quiz-shell")).toHaveAttribute("data-focus","false");
 await page.getByRole("button",{name:"Cambiar tema"}).click();
 await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
 await page.getByRole("button",{name:"Pantalla completa"}).click();
 await expect(page.locator(".quiz-shell")).toHaveAttribute("data-focus","true");
 await page.getByRole("button",{name:"Guardar y salir"}).click();
 await expect(page.getByRole("heading",{name:"History"})).toBeVisible();
 await expect(page.locator(".sidebar")).toBeVisible();
});
