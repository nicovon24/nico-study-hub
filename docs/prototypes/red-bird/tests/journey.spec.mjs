import {test,expect} from '@playwright/test';
const place=async(page,kind,id)=>{await page.locator('[data-card="'+kind+'"]').click();await page.locator('[data-slot="'+id+'"]').click();};
const validate=async page=>{await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Misión resuelta');};
test('guided tutorial, blind challenge, hints, next and persisted full campaign',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await placeTutorial(page);
 await expect(page.locator('#worldPicker')).toHaveValue('aws');
 await page.reload();await expect(page.locator('#worldPicker')).toHaveValue('aws');
 await page.locator('#awsPicker').selectOption('aws');
 await expect(page.locator('#cards')).not.toContainText('COMPUTE');
 await expect(page.locator('[data-slot="4"]')).toContainText('Espacio 04');
 await page.locator('[data-slot="4"]').click();
 await expect(page.locator('#slotMenu [data-slot-kind]')).toHaveCount(4);
 await page.locator('[data-slot-kind="cache"]').click();
 await expect(page.locator('[data-slot="4"]')).toHaveClass(/empty/);
 await expect(page.locator('#actionStatus')).toContainText('no encaja');
 await page.locator('[data-slot-action="hint"]').click();
 await expect(page.locator('#missionInfo')).toBeVisible();
 await page.locator('#hint').click();
 await expect(page.locator('#redMessage')).toContainText('EC2');
 await page.locator('#closeInfo').click();
 await place(page,'cache',5);await place(page,'app',4);
 await validate(page);await expect(page.locator('#energy')).toHaveText('0 / 13');
 await expect(page.locator('.slot.failed')).toHaveCount(0);
 await page.locator('#toggleFailure').click();await expect(page.locator('.slot.failed')).toHaveCount(1);
 await page.locator('#advanceMission').click();await expect(page.locator('#awsPicker')).toHaveValue('aws-09');
 await page.locator('#previousMission').click();await expect(page.locator('#awsPicker')).toHaveValue('aws');await expect(page.locator('#boardStatus')).toHaveText('Misión resuelta');
 await page.locator('button[data-world=system]').click();await page.locator('#systemPicker').selectOption('system');await page.reload();
 await expect(page.locator('#worldPicker')).toHaveValue('system');
 await place(page,'queue',4);await place(page,'cache',3);await validate(page);
 await page.locator('#advanceMission').click();await expect(page.locator('#systemPicker')).toHaveValue('sd-20');
 await page.locator('#previousMission').click();await expect(page.locator('#systemPicker')).toHaveValue('system');
 await expect(page.locator('#boardStatus')).toHaveText('Misión resuelta');
 await page.locator('button[data-mode=interview]').click();await page.locator('#answer').fill('Borrador local de prueba');
 await page.reload();await page.locator('button[data-world=system]').click();await page.locator('#systemPicker').selectOption('system');
 await page.locator('button[data-mode=interview]').click();await expect(page.locator('#answer')).toHaveValue('Borrador local de prueba');
 await page.locator('button[data-mode=play]').click();await page.locator('#infoToggle').click();await expect(page.locator('#completionCount')).toHaveText('1 / 60 System Design completadas');
 await page.locator('#closeInfo').click();await page.locator('button[data-world=aws]').click();await page.locator('#awsPicker').selectOption('aws');await page.locator('#reset').click();await place(page,'cache',5);await page.reload();await expect(page.locator('#worldPicker')).toHaveValue('aws');await expect(page.locator('[data-slot="5"]')).toHaveClass(/occupied/);
 expect(errors).toEqual([]);
});
async function placeTutorial(page){
 await page.locator('[data-card="app"]').click();await page.locator('#nextMission').click();
 await page.locator('[data-slot="1"]').click();await page.locator('#nextMission').click();
 await validate(page);await page.locator('#nextMission').click();
}
test('skip tutorial persists, mobile and desktop retain board and hand',async({page})=>{
 await page.goto('/');await page.locator('#skipTutorial').click();await page.reload();
 await expect(page.locator('#worldPicker')).toHaveValue('aws');
 for(const [width,height] of [[1440,900],[1366,768],[1160,668],[1024,768],[768,1024],[390,844],[360,640],[320,568],[844,390]]){
  await page.setViewportSize({width,height});
  await expect.poll(async()=>page.evaluate(()=>{const b=document.querySelector('#canvas').getBoundingClientRect(),c=document.querySelector('#cards').getBoundingClientRect();return b.height>=50&&b.top>=0&&c.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth;})).toBe(true);
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('#awsPicker').selectOption('aws');
 await page.locator('#mapView').click();await expect(page.locator('#canvas')).toHaveClass(/map/);
 await place(page,'app',4);await place(page,'cache',5);await validate(page);
 await page.locator('#advanceMission').click();await expect(page.locator('#awsPicker')).toHaveValue('aws-09');
});
test('small-screen tutorial, keyboard navigation and malformed storage recovery',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await page.goto('/');
 await page.evaluate(()=>localStorage.setItem('red-bird-lab:v1','{broken'));
 await page.reload();
 await expect(page.locator('#worldPicker')).toHaveValue('tutorial');
 const card=page.locator('[data-card="app"]');
 await card.focus();await page.keyboard.press('Enter');
 await page.locator('#nextMission').focus();await page.keyboard.press('Enter');
 await page.locator('[data-slot="1"]').focus();await page.keyboard.press('Enter');
 await page.locator('#nextMission').focus();await page.keyboard.press('Enter');
 await validate(page);
 await expect(page.locator('#cards')).toBeVisible();
 await page.locator('#nextMission').click();
 await expect(page.locator('#worldPicker')).toHaveValue('aws');
 await expect.poll(async()=>page.evaluate(()=>document.querySelector('#cards').getBoundingClientRect().bottom<=innerHeight+1)).toBe(true);
});

test('Claude is hidden and old saves resume into an available world',async({page})=>{
 await page.goto('/');await page.evaluate(()=>localStorage.setItem('red-bird-lab:v1',JSON.stringify({version:1,lastWorld:'claude',skipped:true,completed:[],missions:{},drafts:{claude:'previous note'}})));await page.reload();
 await expect(page.locator('#worldPicker')).toHaveValue('aws');await expect(page.locator('button[data-world=claude]')).toHaveCount(0);await expect(page.locator('#worldPicker option[value=claude]')).toHaveCount(0);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('red-bird-lab:v1')).drafts.claude)).toBe('previous note');
});
