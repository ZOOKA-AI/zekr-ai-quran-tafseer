import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const SITE='https://zekr-ai-git-feat-offline-partner-library-zooka-ai1.vercel.app';
const browser=await chromium.launch({channel:'chrome',headless:true});
let fails=0;
for(const profile of [{name:'desktop',viewport:{width:1440,height:900},isMobile:false},{name:'mobile',viewport:{width:390,height:844},isMobile:true}]){
 const ctx=await browser.newContext({viewport:profile.viewport,isMobile:profile.isMobile,hasTouch:profile.isMobile});
 const page=await ctx.newPage();page.setDefaultTimeout(25000);
 try{
 await page.goto(SITE+'/Assistant',{waitUntil:'domcontentloaded',timeout:45000});
 await page.getByRole('heading',{name:/الباحث الموثّق/}).waitFor();
 await page.getByRole('button',{name:/ترجمات معاني القرآن من QuranEnc.com/}).click();
 const select=page.locator('select').filter({has:page.locator('option[value=""]')}).first();
 await select.locator('option[value="english_saheeh"]').waitFor({state:'attached'});
 await select.selectOption('english_saheeh');
 const q=page.locator('article').filter({hasText:'Source: QuranEnc.com'}).first();await q.waitFor();
 const original=await q.locator('p').nth(1).textContent();
 await q.getByRole('button',{name:'حفظ في مكتبتي دون اتصال'}).click();
 await page.getByRole('link',{name:/فتح المكتبة المحفوظة \(1\)/}).waitFor();
 await page.getByRole('button',{name:'تفعيل المكتبة دون اتصال',exact:true}).click();
 await page.getByRole('button',{name:'إعادة التحقق من التفعيل'}).waitFor();
 await page.getByRole('button',{name:'التحقق من المصدر وتحديث النسخة'}).click();
 await page.getByText('تم التحقق من المصدر وتحديث النسخة المحفوظة',{exact:true}).waitFor();
 const cachesInfo=await page.evaluate(async()=>{const c=await caches.open('zekr-offline-reader-v1');return (await c.keys()).map(r=>new URL(r.url).pathname).sort()});
 assert.deepEqual(cachesInfo,['/offline-library.html','/offline-library.js','/offline-store.js']);
 await page.getByRole('button',{name:/الأحاديث والمصادر الإسلامية/}).click();
 await page.getByLabel('رقم الحديث في HadeethEnc').fill('2962');
 await page.getByRole('button',{name:'استرجاع الحديث',exact:true}).click();
 const h=page.locator('article').filter({hasText:'Source: HadeethEnc.com'}).first();await h.waitFor();
 await h.getByRole('button',{name:'حفظ في مكتبتي دون اتصال'}).click();
 await page.getByRole('link',{name:/فتح المكتبة المحفوظة \(2\)/}).waitFor();
 await page.getByLabel('رقم المادة',{exact:true}).fill('2807064');
 await page.getByRole('button',{name:'استرجاع رابط المادة'}).click();
 const i=page.locator('article').filter({hasText:'Source: IslamHouse.com'}).first();await i.waitFor();
 await i.getByRole('button',{name:'حفظ في مكتبتي دون اتصال'}).click();
 await page.getByRole('link',{name:/فتح المكتبة المحفوظة \(3\)/}).waitFor();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 // First opening of the standalone reader occurs only after cutting the network.
 await ctx.setOffline(true);
 await page.goto(SITE+'/offline-library.html',{waitUntil:'domcontentloaded'});
 await page.getByText('المواد المحفوظة: 3',{exact:true}).waitFor();
 assert.equal(await page.locator('article').count(),3);
 const all=await page.locator('main').textContent();assert.ok(all.includes(original)&&all.includes('Source: QuranEnc.com')&&all.includes('Version: ')&&all.includes('Source: HadeethEnc.com')&&all.includes('Source: IslamHouse.com'));
 await page.reload({waitUntil:'domcontentloaded'});await page.getByText('المواد المحفوظة: 3',{exact:true}).waitFor();
 assert.equal(await page.locator('article').count(),3);
 page.once('dialog',d=>d.accept());
 await page.locator('article').first().getByRole('button',{name:'حذف هذه النسخة من الجهاز'}).click();
 await page.getByText('المواد المحفوظة: 2',{exact:true}).waitFor();
 console.log('PASS '+profile.name+' public provider snapshots, online refresh, offline first navigation and reload, isolated cache, local deletion');
 }catch(e){fails++;console.error('FAIL '+profile.name+' '+e.message.slice(0,1000))}
 await ctx.close();
}
await browser.close();if(fails)process.exitCode=1;
