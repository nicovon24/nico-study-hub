import {test,expect} from '@playwright/test';
import system from '../system-campaign.js';
test('all 60 System Design missions complete through visible controls and remain complete after reload',async({page})=>{
 test.setTimeout(300000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('#skipTutorial').click();
 await page.locator('button[data-world=system]').click();
 await expect(page.locator('#systemPicker option')).toHaveCount(60);
 for(const id of system.SYSTEM_ORDER){
  await page.locator('#systemPicker').selectOption(id);
  const m=system.SYSTEM_MISSIONS[id];
  const slots=m?m.blueprint.slots.filter(s=>s.id!==0&&!m.start.some(n=>n.id===s.id)):[{id:3,kinds:['cache']}];
  for(const s of slots){
   await page.locator('[data-card="'+s.kinds[0]+'"]').click();
   await page.locator('[data-slot="'+s.id+'"]').click();
   await expect(page.locator('[data-slot="'+s.id+'"]')).toHaveClass(/occupied/);
  }
  await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Misión resuelta');
  await expect(page.locator('#systemPicker option:checked')).toContainText('✓');
 }
 await page.locator('#infoToggle').click();await expect(page.locator('#completionCount')).toHaveText('60 / 60 System Design completadas');await page.locator('#closeInfo').click();
 await page.reload();await expect(page.locator('#systemPicker option').filter({hasText:'✓'})).toHaveCount(60);
 expect(errors).toEqual([]);
});
test('System Design mobile mission: quotas, wrong placement, notes and independent progress',async({page})=>{
 await page.goto('/');await page.locator('#skipTutorial').click();await page.locator('button[data-world=system]').click();
 await page.locator('#systemPicker').selectOption('sd-39');await page.setViewportSize({width:390,height:844});
 await page.locator('[data-slot="1"]').click();await page.locator('[data-slot-kind="dns"]').click();await expect(page.locator('#actionStatus')).toContainText('no encaja');
 await page.locator('[data-slot-action="close"]').click();
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Requiere revisión');
 await page.locator('#modePicker').selectOption('interview');await page.locator('#answer').fill('API gateway');
 await page.locator('#systemPicker').selectOption('sd-58');await page.locator('#modePicker').selectOption('interview');await expect(page.locator('#answer')).toHaveValue('');
 await page.locator('#systemPicker').selectOption('sd-39');await page.locator('#modePicker').selectOption('interview');await expect(page.locator('#answer')).toHaveValue('API gateway');
 await page.locator('button[data-mode=learn]').click();await expect(page.getByRole('link',{name:/Material de referencia/})).toBeVisible();
});
