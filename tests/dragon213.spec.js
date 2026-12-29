import {test,expect} from '@playwright/test';
test('六档试映',async({page})=>{
 test.setTimeout(75000);
 const errors=[];page.on('pageerror',e=>errors.push(e.stack));
 await page.setViewportSize({width:390,height:812});
 // Serve the standalone HTML without Vite's injected dev client.
 if(!process.env.DRAGON_URL)await page.route('**/stage213/',route=>route.fulfill({path:'stage213/index.html',contentType:'text/html'}));
 await page.goto(process.env.DRAGON_URL||'http://127.0.0.1:4173/stage213/');
 await expect(page.locator('#go')).toHaveText('播放三炸',{timeout:20000});
 await page.screenshot({scale:"css",path:'test-results/idle.jpg'});
 for(let i=0;i<6;i++){
  await page.locator('nav button').nth(i).click();
  await expect(page.locator('input')).toHaveValue('1500',{timeout:4500});
  for(const t of [575,895]){
   await page.locator('input').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t);
   await page.screenshot({scale:"css",path:'test-results/t'+(i+1)+'-'+t+'.jpg'})
  }
 }
 await page.click('#sound');await page.click('#slow');await page.click('#all');
 await expect(page.locator('#all')).toHaveText('停止');await page.click('#all');
 await page.click('#slow');await page.click('#all');
 await expect(page.locator('#all')).toHaveText('连续看',{timeout:14500});
 await expect(page.locator('nav button').last()).toHaveAttribute('aria-pressed','true');
 for(const [width,height] of [[320,568],[667,320],[1440,900]]){
  await page.setViewportSize({width,height});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({scale:"css",path:'test-results/size'+width+'.jpg'})
 }
 expect(errors).toEqual([])
});