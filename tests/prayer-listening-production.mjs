import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
const SITE='https://quran.zekr.by.zooka-ai.com';
const profiles=[{name:'Android Chrome emulation',engine:chromium,launch:{channel:'chrome',headless:true},options:devices['Pixel 7']},{name:'iOS WebKit emulation',engine:webkit,launch:{headless:true},options:devices['iPhone 13']}];
const selected=process.argv[2];
let failed=0;
for(const p of profiles.filter(p=>selected==='webkit'?p.engine===webkit:p.engine===chromium)){
 let browser;
 try{
 browser=await p.engine.launch(p.launch);
 const ctx=await browser.newContext({...p.options,timezoneId:'America/New_York'});
 const page=await ctx.newPage();page.setDefaultTimeout(30000);
 const r=await page.goto(SITE+'/home',{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);
 await page.getByTestId('zekr-listening-home').waitFor();
 await page.getByRole('link',{name:'ضبط مواقيت الصلاة والأذان'}).waitFor();
 await page.getByRole('button',{name:/قصار السور/}).click();
 const mini=page.getByTestId('persistent-mini-player');await mini.waitFor();
 await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="persistent-audio"]');return a&&!a.paused&&a.currentTime>.2&&!a.error;},{},{timeout:30000});
 await page.getByRole('link',{name:'ضبط مواقيت الصلاة والأذان'}).click();
 await page.getByTestId('prayer-clock').waitFor();
 assert.equal(await mini.count(),1);
 await page.getByLabel('المدينة',{exact:true}).fill('Al Ain');await page.getByLabel('رمز الدولة',{exact:true}).fill('AE');await page.getByRole('button',{name:'عرض المواقيت'}).click();
 await page.getByTestId('prayer-countdown').waitFor({timeout:45000});
 await page.getByText(/Asia\/Dubai/).waitFor();
 assert.equal(await page.getByLabel('مؤذن الفجر',{exact:true}).inputValue(),'suraihi-fajr');
 await page.getByRole('button',{name:'معاينة أذان الفجر'}).click();
 await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="adhan-audio"]'),q=document.querySelector('[data-testid="persistent-audio"]');return a&&!a.paused&&a.currentTime>.2&&!a.error&&q?.paused;},{},{timeout:30000});
 await page.getByRole('button',{name:'إيقاف الصوت',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('[data-testid="adhan-audio"]').paused);
 await page.getByText('تعمل في التطبيق المفتوح. التنبيهات الخلفية عند إغلاقه ليست مفعلة بعد.',{exact:true}).waitFor();
 const manifest=await page.evaluate(async()=>{const r=await fetch('/manifest.json');return await r.json()});assert.equal(manifest.display,'standalone');
 const width=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,view:innerWidth}));assert.ok(width.doc<=width.view+2,JSON.stringify(width));
 console.log('PASS '+p.name+' production prayer clock, adhan priority, persistent player, foreground disclosure and manifest');
 await ctx.close();
 }catch(e){failed++;console.error('FAIL '+p.name+' '+e.message.slice(0,1800));}finally{await browser?.close()}
}
if(failed)process.exitCode=1;