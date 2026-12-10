import {chromium} from 'playwright';import assert from 'node:assert/strict';
const SITE='https://zekr-ai-git-feat-prayer-clock-verified-adhan-zooka-ai1.vercel.app';
const browser=await chromium.launch({channel:'chrome',headless:true});let fails=0;
for(const profile of [{name:'desktop',viewport:{width:1440,height:900},mobile:false},{name:'mobile',viewport:{width:390,height:844},mobile:true}]){
 const ctx=await browser.newContext({viewport:profile.viewport,isMobile:profile.mobile,hasTouch:profile.mobile,timezoneId:'America/New_York',permissions:['notifications']});
 const page=await ctx.newPage();page.setDefaultTimeout(30000);
 try{
 const r=await page.goto(SITE+'/PrayerTimes',{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);
 await page.getByTestId('prayer-clock').waitFor();await page.getByLabel('المدينة',{exact:true}).fill('Al Ain');await page.getByLabel('رمز الدولة',{exact:true}).fill('AE');await page.getByRole('button',{name:'عرض المواقيت'}).click();
 await page.getByTestId('prayer-countdown').waitFor({timeout:45000});await page.getByText(/Asia\/Dubai/).waitFor();
 assert.match(await page.getByTestId('prayer-countdown').textContent(),/^\d\d:\d\d:\d\d$/);
 const voice=page.getByLabel('مؤذن الفجر',{exact:true});assert.equal(await voice.inputValue(),'suraihi-fajr');
 await page.getByRole('button',{name:'معاينة أذان الفجر'}).click();
 await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="adhan-audio"]');return a&&!a.paused&&a.currentTime>.2&&!a.error;},{},{timeout:30000});
 assert.match(await page.locator('[data-testid="adhan-audio"]').getAttribute('src'),/ar_020_Athan\.mp3$/);
 await page.getByRole('button',{name:'إيقاف الصوت',exact:true}).click();await page.waitForFunction(()=>document.querySelector('[data-testid="adhan-audio"]').paused);
 await page.getByRole('button',{name:'السماح بإشعارات الجهاز'}).click();
 await page.getByLabel('التذكيرات داخل التطبيق',{exact:true}).waitFor();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('zekr-prayer-settings-v1')||'{}').enabled===true);
 await page.getByLabel('أذكار الصباح (بعد الفجر)',{exact:true}).uncheck();
 await page.reload({waitUntil:'domcontentloaded'});await page.getByTestId('prayer-countdown').waitFor();
 assert.equal(await page.getByLabel('أذكار الصباح (بعد الفجر)',{exact:true}).isChecked(),false);
 assert.equal(await page.getByLabel('التذكيرات داخل التطبيق',{exact:true}).isChecked(),true);
 const w=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(w.doc<=w.viewport+2,JSON.stringify(w));
 console.log('PASS '+profile.name+' live city prayer times, independent timezone, actual Suraihi Fajr audio, stop, notification permission and persisted preferences');
 }catch(e){fails++;console.error('FAIL '+profile.name+' '+e.message.slice(0,1500));}
 await ctx.close();
}
await browser.close();if(fails)process.exitCode=1;