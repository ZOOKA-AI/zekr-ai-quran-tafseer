import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
const site='https://zekr-fzlxnix1l-zooka-ai1.vercel.app',live='https://zekr.by.zooka-ai.com';
const browser=await chromium.launch({channel:'chrome',headless:true});
const mobile=devices['Pixel 7'];
async function context(origin){
 const c=await browser.newContext({...mobile,serviceWorkers:'block'});
 if(origin.endsWith('.vercel.app'))await c.route(origin+'/**',route=>route.request().isNavigationRequest()?route.continue({headers:{...route.request().headers(),'x-vercel-skip-toolbar':'1'}}):route.continue());
 return c;
}
async function normal(origin){
 const samples=[];
 for(let i=0;i<3;i++){const c=await context(origin);try{const p=await c.newPage();const start=Date.now();await p.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:45000});await p.getByTestId('zekr-quran-home').waitFor({timeout:30000});samples.push(Date.now()-start);}finally{await c.close();}}
 return samples;
}
async function delayed(){
 const c=await context(site);try{
 const p=await c.newPage();let began=0,ended=0;
 await c.route('**/api/apps/public/prod/public-settings/by-id/**',async route=>{
  began=Date.now();await new Promise(r=>setTimeout(r,2200));
  const origin=route.request().headers().origin||site;
  await route.fulfill({status:200,json:{id:'692235dc089d5988e8a95db7',public_settings:{}},headers:{'access-control-allow-origin':origin}});
  ended=Date.now();
 });
 const start=Date.now();await p.goto(site+'/',{waitUntil:'domcontentloaded'});
 await p.getByTestId('zekr-startup').waitFor({timeout:5000});
 assert.equal(await p.getByTestId('zekr-quran-home').count(),0);
 await p.getByTestId('zekr-quran-home').waitFor({timeout:15000});
 assert.ok(began&&ended>=began+2100);
 console.log('PASS slow public settings: branded startup, gate remains, then Quran '+(Date.now()-start)+'ms');
 }finally{await c.close();}
}
async function timeoutAndRetry(){
 const c=await context(site);try{
 const p=await c.newPage();let allow=false;
 await c.route('**/api/apps/public/prod/public-settings/by-id/**',async route=>{
  if(!allow){await new Promise(r=>setTimeout(r,12000));try{await route.abort()}catch{}return;}
  await route.fulfill({json:{id:'692235dc089d5988e8a95db7',public_settings:{}},headers:{'access-control-allow-origin':route.request().headers().origin||site}});
 });
 const start=Date.now();await p.goto(site+'/profile',{waitUntil:'domcontentloaded'});
 await p.getByTestId('startup-error').waitFor({timeout:18000});
 assert.ok(Date.now()-start<18000);
 assert.equal(await p.getByTestId('profile-guest').count(),0);
 assert.equal(await p.getByTestId('profile-tabs').count(),0);
 allow=true;await p.getByRole('button',{name:'إعادة المحاولة',exact:true}).click();
 await p.getByTestId('profile-guest').waitFor({timeout:18000});
 console.log('PASS hung policy terminates and retry restores guest profile; no private route rendered before verification');
 }finally{await c.close();}
}
async function denied(){
 const c=await context(site);try{
 const p=await c.newPage();
 await c.route('**/api/apps/public/prod/public-settings/by-id/**',route=>route.fulfill({status:403,json:{message:'Access denied'},headers:{'access-control-allow-origin':route.request().headers().origin||site}}));
 await p.goto(site+'/profile',{waitUntil:'domcontentloaded'});
 await p.getByTestId('startup-error').waitFor({timeout:15000});
 assert.match(await p.getByTestId('startup-error').innerText(),/لا تتوفر صلاحية الوصول/);
 assert.equal(await p.getByTestId('profile-tabs').count(),0);
 console.log('PASS 403 remains denied; no auth bypass');
 }finally{await c.close();}
}
try{
 console.log('LIVE_BASELINE_MS '+JSON.stringify(await normal(live)));
 console.log('CANDIDATE_COLD_MS '+JSON.stringify(await normal(site)));
 await delayed();await timeoutAndRetry();await denied();
}finally{await browser.close();}
