import {test,expect} from '@playwright/test';
import aws from '../aws-campaign.js';
const {AWS_ORDER,AWS_MISSIONS}=aws;
test('all sixty AWS missions can be completed through the visible board',async({page})=>{
 test.setTimeout(360000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('#skipTutorial').click();
 await expect(page.locator('#awsPicker option')).toHaveCount(60);
 for(const id of AWS_ORDER){
  await page.locator('#awsPicker').selectOption(id);
  const mission=AWS_MISSIONS[id];
  const slots=mission?mission.blueprint.slots.filter(s=>s.id!==0&&s.required&&!mission.start.some(n=>n.id===s.id&&n.kind===s.kinds[0])):[{id:4,kinds:['app']}];
  for(const slot of slots){
   await page.locator('[data-card="'+slot.kinds[0]+'"]').click();
   await page.locator('[data-slot="'+slot.id+'"]').click();
   if(await page.locator('#replace').isVisible())await page.locator('#replace').click();
   await expect(page.locator('[data-slot="'+slot.id+'"]')).toHaveClass(/occupied/);
  }
  for(let event=0;event<(mission?.events?.length||1);event++){
   await page.locator('#simulate').click();
   await expect(page.locator('#boardStatus')).toHaveText(event===(mission?.events?.length||1)-1?'Misión resuelta':'Evento superado');
  }
  await expect(page.locator('#awsPicker option:checked')).toContainText('✓');
 }
 await page.locator('#infoToggle').click();await expect(page.locator('#completionCount')).toHaveText('60 / 60 AWS completadas');await page.locator('#closeInfo').click();
 await page.reload();await expect(page.locator('#awsPicker option')).toHaveCount(60);
 await expect(page.locator('#awsPicker option').filter({hasText:'✓'})).toHaveCount(60);
 expect(errors).toEqual([]);
});
test('dense board, wrong placement, incomplete results, and per-mission drafts',async({page})=>{
 await page.goto('/');await page.locator('#skipTutorial').click();
 await page.locator('#awsPicker').selectOption('aws-26');
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('#cards')).toBeVisible();
 await page.locator('[data-slot="1"]').click();
 await page.locator('[data-slot-kind="cache"]').click();
 await expect(page.locator('#actionStatus')).toContainText('no encaja');
 await page.locator('[data-slot-action="close"]').click();
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Requiere revisión');
 await page.locator('#modePicker').selectOption('interview');
 await page.locator('#answer').fill('Pico y escalado');
 await page.locator('#awsPicker').selectOption('aws-30');
 await page.locator('#modePicker').selectOption('interview');await expect(page.locator('#answer')).toHaveValue('');
 await page.locator('#awsPicker').selectOption('aws-26');await page.locator('#modePicker').selectOption('interview');await expect(page.locator('#answer')).toHaveValue('Pico y escalado');
 await page.locator('button[data-mode=learn]').click();await expect(page.getByRole('link',{name:/Material de referencia/})).toBeVisible();
});
