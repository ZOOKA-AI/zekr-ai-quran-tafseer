import {webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
const SITE='https://zekr-cyuqyfzn5-zooka-ai1.vercel.app';
const browser=await webkit.launch({headless:true});const ctx=await browser.newContext({...devices['iPhone 13'],timezoneId:'America/New_York'});
const page=await ctx.newPage();page.setDefaultTimeout(45000);page.setDefaultNavigationTimeout(60000);
page.on('crash',()=>console.error('PAGE CRASH '+page.url()));page.on('pageerror',e=>console.error('PAGE ERROR '+e.message));
try{
 const r=await page.goto(SITE+'/memorizationplan',{waitUntil:'domcontentloaded'});assert.equal(r.status(),200);
 await page.getByText('لم تُسجّل أي أيام حفظ بعد.',{exact:false}).waitFor();
 await page.getByRole('textbox',{name:'السورة أو الآيات للحفظ'}).fill('الفاتحة');
 await page.getByRole('spinbutton',{name:'عدد الصفحات'}).fill('1');
 await page.getByRole('button',{name:'إضافة يوم',exact:true}).click();
 await page.getByRole('button',{name:'تمييز كمكتمل'}).click();
 console.log('PLAN BEFORE RELOAD '+JSON.stringify(await page.evaluate(()=>JSON.parse(localStorage.getItem('zekr:memorization:v2:guest')))));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByText('1 من 1 أيام مكتملة حسب تسجيلك.',{exact:true}).waitFor();
 console.log('PASS clean WebKit memorization persistence and same-tab reload');
 await page.goto(SITE+'/stats',{waitUntil:'commit'});await page.getByTestId('honest-stats').waitFor();assert.match(await page.getByTestId('honest-stats').textContent(),/1أيام علّمتها كمكتملة/);
 await page.goto(SITE+'/achievements',{waitUntil:'commit'});await page.getByTestId('honest-milestones').waitFor();assert.match(await page.getByTestId('honest-milestones').textContent(),/1 \/ 1 — مسجّل كمكتمل/);
 await page.goto(SITE+'/newmuslim',{waitUntil:'commit'});await page.getByTestId('new-muslim-guide').waitFor();
 await page.goto(SITE+'/kids',{waitUntil:'commit'});await page.getByRole('link',{name:'تعلم أساسيات الإسلام بمساعدة والديك'}).waitFor();
 await page.goto(SITE+'/orphansservice',{waitUntil:'commit'});await page.getByTestId('orphans-public-info').waitFor();assert.equal(await page.getByTestId('orphans-public-info').locator('form,input').count(),0);
 await page.goto(SITE+'/orphansadmin',{waitUntil:'commit'});await page.getByText('هذه الصفحة مخصصة للإدارة').waitFor();
 console.log('PASS clean WebKit progress, learning and protected orphan administration');
 await page.goto(SITE+'/prayertimes',{waitUntil:'commit'});await page.getByTestId('prayer-clock').waitFor();
 await page.getByLabel('المدينة',{exact:true}).fill('Al Ain');await page.getByLabel('رمز الدولة',{exact:true}).fill('AE');await page.getByRole('button',{name:'عرض المواقيت'}).click();await page.getByTestId('prayer-countdown').waitFor();await page.getByText(/Asia\/Dubai/).waitFor();await page.getByRole('button',{name:'معاينة أذان الفجر'}).click();
 await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="adhan-audio"]');return a&&!a.paused&&a.currentTime>.2&&!a.error;},{},{timeout:45000});await page.getByRole('button',{name:'إيقاف الصوت',exact:true}).click();console.log('PASS clean WebKit live Fajr adhan');
 await page.goto(SITE+'/radio',{waitUntil:'commit'});await page.getByTestId('verified-radio').waitFor();await page.getByRole('searchbox',{name:'ابحث عن إذاعة'}).fill('مشاري');await page.getByTestId('verified-radio').getByRole('button',{name:/مشاري/}).first().click();const audio=page.getByTestId('official-radio-player');await audio.waitFor();
 try{await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="official-radio-player"]');return a&&!a.paused&&a.currentTime>.2&&!a.error;},{},{timeout:20000});}catch{await audio.click();await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="official-radio-player"]');return a&&!a.paused&&a.currentTime>.2&&!a.error;},{},{timeout:35000});}
 console.log('PASS clean WebKit live publisher radio');
}finally{await ctx.close();await browser.close();}
