import {test,expect} from '@playwright/test';
const place=async(page,kind,id)=>{
 await page.locator('[data-card="'+kind+'"]').click();
 await page.locator('[data-slot="'+id+'"]').click();
 if(await page.locator('#replace').isVisible())await page.locator('#replace').click();
};
test('Black Friday repair, sequential events, reload and revalidation after edits',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('#skipTutorial').click();
 await page.locator('#awsPicker').selectOption('aws-60');
 await expect(page.locator('#architectureZones .architecture-zone')).toHaveCount(5);
 await expect(page.locator('#eventSequence .event-step')).toHaveCount(3);
 await page.locator('#simulate').click();
 await expect(page.locator('#boardStatus')).toHaveText('Requiere revisión');
 await place(page,'fargate',3);await place(page,'fargate',4);await place(page,'svcscale',8);
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Evento superado');
 await expect(page.locator('#eventSequence .passed')).toHaveCount(1);
 await page.reload();await expect(page.locator('#awsPicker')).toHaveValue('aws-60');await expect(page.locator('#eventSequence .passed')).toHaveCount(1);
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Requiere revisión');
 await place(page,'multi',5);
 await page.locator('#simulate').click();await expect(page.locator('#eventSequence .passed')).toHaveCount(2);
 await place(page,'ec2',3);
 await expect(page.locator('#eventSequence .passed')).toHaveCount(0);
 await place(page,'fargate',3);
 await page.locator('#simulate').click();await expect(page.locator('#eventSequence .passed')).toHaveCount(1);
 await page.locator('#simulate').click();await expect(page.locator('#eventSequence .passed')).toHaveCount(2);
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Requiere revisión');
 await place(page,'cache',6);
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Misión resuelta');
 await expect(page.locator('#eventSequence .passed')).toHaveCount(3);
 await page.setViewportSize({width:390,height:844});await expect(page.locator('#canvas')).toBeVisible();await expect(page.locator('#cards')).toBeVisible();
 await page.reload();await expect(page.locator('#boardStatus')).toHaveText('Misión resuelta');
 expect(errors).toEqual([]);
});

test('cost trade-off with optional service, and compact layouts',async({page})=>{
 await page.goto('/');await page.locator('#skipTutorial').click();
 await page.locator('#awsPicker').selectOption('aws-43');
 for(const [kind,id] of [['sqs',1],['batch',2],['spot',3],['s3',4],['cw',5]])await place(page,kind,id);
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Evento superado');
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Requiere revisión');
 await expect(page.locator('#actionStatus')).toContainText('10 / 8');
 page.once('dialog',dialog=>dialog.accept());await page.locator('[data-slot="5"]').click();await page.locator('#remove').click();
 await page.locator('#simulate').click();await expect(page.locator('#boardStatus')).toHaveText('Misión resuelta');
 await page.locator('#awsPicker').selectOption('aws-60');
 for(const [width,height] of [[1366,768],[768,1024],[390,844],[320,568],[844,390]]){
  await page.setViewportSize({width,height});
  await expect.poll(()=>page.evaluate(()=>{const board=document.querySelector('#canvas').getBoundingClientRect(),deck=document.querySelector('#deck').getBoundingClientRect();return board.height>100&&deck.bottom<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth;})).toBe(true);
 }
 await page.locator('#mapView').click();await expect(page.locator('#canvas')).toHaveClass(/map/);
 await expect(page.locator('#architectureZones .architecture-zone')).toHaveCount(5);
});
