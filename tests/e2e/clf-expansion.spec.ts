import {expect,test} from "@playwright/test";
import {existsSync,readFileSync} from "node:fs";

const bankExists=existsSync("questions/aws.json");
const expanded=bankExists&&JSON.parse(readFileSync("questions/aws.json","utf8")).filter((q:{locale:string;tracks:Record<string,string>})=>q.locale==="en"&&q.tracks["CLF-C02"]).length===3000;

test("expanded CLF bank preserves other certifications and supports new filtered practice",async({page})=>{
 test.skip(process.env.STUDY_DB_ENV!=="development"||!expanded,"Requires complete private CLF bank and Neon development");
 await page.goto("/aws");
 await expect(page.getByText("3000 preguntas disponibles",{exact:true})).toBeVisible();
 await page.getByLabel("Idioma").selectOption("es");
 await expect(page.getByText("150 preguntas disponibles",{exact:true})).toBeVisible();
 await page.getByLabel("Certificación / perfil").selectOption("SAA-C03");
 await expect(page.getByText("1000 preguntas disponibles",{exact:true})).toBeVisible();
 await page.getByLabel("Certificación / perfil").selectOption("AIF-C01");
 await expect(page.getByText("1000 preguntas disponibles",{exact:true})).toBeVisible();
 await page.getByLabel("Certificación / perfil").selectOption("CLF-C02");
 await page.getByLabel("Tema",{exact:true}).selectOption("Cloud economics");
 await page.getByLabel("Subtema").selectOption("Demand variability");
 await expect(page.getByText("1 preguntas disponibles",{exact:true})).toBeVisible();
 await page.getByLabel("Cantidad").fill("1");
 await page.getByRole("button",{name:/Iniciar sesión de estudio/}).click();
 await expect(page.getByText(/A theatre rents infrastructure/)).toBeVisible();
 await expect(page.getByText("Cloud economics · Demand variability",{exact:true})).toHaveCount(0);
 await page.getByText("Scale capacity down when the release ends",{exact:true}).click();
 await page.getByRole("button",{name:"Confirmar respuesta"}).click();
 await expect(page.getByText("Respuesta correcta",{exact:true})).toBeVisible();
});
