import {chromium} from 'playwright';import assert from 'node:assert/strict';
const SITE='https://zekr-ai-git-fix-verified-recitation-player-zooka-ai1.vercel.app';
const browser=await chromium.launch({channel:'chrome',headless:true});let failed=0;
for(const p of [{name:'desktop',viewport:{width:1440,height:900},mobile:false},{name:'mobile',viewport:{width:390,height:844},mobile:true}]){
 const ctx=await browser.newContext({viewport:p.viewport,isMobile:p.mobile,hasTouch:p.mobile});const page=await ctx.newPage();page.setDefaultTimeout(25000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
 const res=await page.goto(SITE+'/Tilawa',{waitUntil:'domcontentloaded',timeout:45000});assert.equal(res.status(),200);
 await page.getByTestId('verified-recitation').waitFor();
 const select=page.getByLabel('القارئ والرواية',{exact:true});
 const reciter=select.locator('option').filter({hasText:'مشاري العفاسي — حفص عن عاصم - مرتل'});
 await reciter.waitFor({state:'attached'});await select.selectOption(await reciter.getAttribute('value'));
 const surahs=page.getByLabel('السورة',{exact:true});assert.equal(await surahs.locator('option').count(),114);await surahs.selectOption('5');
 const audio=page.locator('audio');await audio.waitFor({state:'attached'});
 const url=await audio.getAttribute('src');assert.ok(url.includes('mishary-alafasy')&&url.endsWith('/005.mp3'),url);
 assert.equal(await audio.getAttribute('crossorigin'),null);
 await page.getByRole('button',{name:'تشغيل التلاوة',exact:true}).click();
 await page.waitForFunction(()=>{const a=document.querySelector('audio');return a&&!a.paused&&a.currentTime>0.25&&!a.error;},{},{timeout:30000});
 await page.getByRole('button',{name:'إيقاف مؤقت',exact:true}).click();await page.waitForFunction(()=>document.querySelector('audio')?.paused);
 await page.getByRole('button',{name:'تشغيل التلاوة',exact:true}).click();await page.waitForFunction(()=>{const a=document.querySelector('audio');return a&&!a.paused&&a.currentTime>0.5&&!a.error;});
 await page.getByRole('button',{name:'إيقاف مؤقت',exact:true}).click();
 const widths=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(widths.doc<=widths.viewport+2,JSON.stringify(widths));
 assert.deepEqual(errors,[]);console.log('PASS '+p.name+' actual Alafasy Al-Maidah audio starts, pauses, resumes and preserves source identity');
 }catch(e){failed++;console.error('FAIL '+p.name+' '+e.message.slice(0,1200));}await ctx.close();
}
await browser.close();if(failed)process.exitCode=1;
