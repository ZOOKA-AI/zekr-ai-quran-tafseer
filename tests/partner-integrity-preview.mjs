import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validVerse} from '../src/lib/quranEnc.js';
const SITE='https://zekr-ai-git-fix-partner-integrity-reporting-zooka-ai1.vercel.app';
const browser=await chromium.launch({headless:true,channel:'chrome'});
const failures=[];
let total=0;
async function run(name,fn){try{await fn();total++;console.log('PASS '+name)}catch(e){failures.push(name);console.error('FAIL '+name+': '+String(e.message).slice(0,600))}}
const sourceFetch=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(15000)});assert.ok(r.ok);return r.json()};
const catalog=await sourceFetch('https://quranenc.com/api/v1/translations/list');
const translation=catalog.translations.find(t=>t.key==='english_saheeh');
assert.ok(translation);
const verse=(await sourceFetch('https://quranenc.com/api/v1/translation/aya/english_saheeh/1/1')).result;
const hadith=await sourceFetch('https://hadeethenc.com/api/v1/hadeeths/one/?language=ar&id=2962');
await run('114 surahs and 6236 verse boundaries',async()=>{
 let sum=0;for(let s=1;s<=114;s++){let n=0;while(validVerse(s,n+1))n++;assert.ok(n>=3&&n<=286);assert.equal(validVerse(s,0),false);assert.equal(validVerse(s,n+1),false);sum+=n;}assert.equal(sum,6236);assert.equal(validVerse(115,1),false);
});
for(const profile of [{name:'desktop',viewport:{width:1440,height:900},isMobile:false},{name:'mobile',viewport:{width:390,height:844},isMobile:true}]){
 const ctx=await browser.newContext({viewport:profile.viewport,isMobile:profile.isMobile,hasTouch:profile.isMobile,deviceScaleFactor:1,acceptDownloads:true});
 await ctx.addInitScript(()=>{
   // Capture payloads passed to browser APIs; native OS share-sheet behavior is not under test.
   window.__qaCopied=null;window.__qaShared=null;
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__qaCopied=t}}});
   Object.defineProperty(navigator,'share',{configurable:true,value:async obj=>{window.__qaShared=obj}});
 });
 const page=await ctx.newPage();page.setDefaultTimeout(20000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let pageOK=false;
 await run(profile.name+' public verified assistant',async()=>{
   const resp=await page.goto(SITE+'/Assistant',{waitUntil:'domcontentloaded',timeout:35000});
   assert.equal(resp.status(),200);assert.equal(new URL(page.url()).origin,SITE);
   await page.getByRole('heading',{name:/ذِكر.*الباحث الموثّق/}).waitFor();
   pageOK=true;
   assert.ok(await page.locator('footer').last().getByText('info@zooka-ai.com',{exact:true}).count());
   assert.equal(await page.locator('footer a[href*="zaka.ai"]').count(),0);
 });
 if(pageOK){
   await run(profile.name+' invalid verse rejected',async()=>{
     await page.getByLabel('رقم الآية',{exact:true}).fill('8');
     await page.getByRole('button',{name:'اختيار الآية',exact:true}).click();
     await page.getByRole('alert').filter({hasText:'رقم السورة أو الآية غير صالح'}).waitFor();
     await page.getByLabel('رقم الآية',{exact:true}).fill('1');
     await page.getByRole('button',{name:'اختيار الآية',exact:true}).click();
   });
   await run(profile.name+' QuranEnc exact text and copy/share',async()=>{
     await page.getByRole('button',{name:/ترجمات معاني القرآن من QuranEnc.com/}).click();
     const select=page.locator('select').filter({has:page.locator('option[value=""]')}).first();
     await select.waitFor();
     console.log('QuranEnc diagnostic '+JSON.stringify({options:await select.locator('option').count(),catalogError:await page.getByText('تعذر الاتصال بالمصدر.',{exact:false}).count()}));
     await select.locator('option[value="english_saheeh"]').waitFor({state:'attached',timeout:20000});
     await select.selectOption('english_saheeh');
     const article=page.locator('article').filter({hasText:'Source: QuranEnc.com'}).first();
     await article.waitFor();
     assert.equal(await article.locator('p').nth(0).textContent(),verse.arabic_text);
     assert.equal(await article.locator('p').nth(1).textContent(),verse.translation);
     assert.ok((await article.textContent()).includes('Version: '+translation.version));
     if(verse.footnotes)assert.ok((await article.textContent()).includes(verse.footnotes));
     const report=await article.getByRole('link',{name:'الإبلاغ عن خطأ للمصدر'}).getAttribute('href');
     assert.ok(report.startsWith('mailto:admin@islamhouse.com?'));
     assert.ok(decodeURIComponent(report).includes('Original link: https://'));
     await article.getByRole('button',{name:'نسخ مع المصدر',exact:true}).click();
     const copied=await page.evaluate(()=>window.__qaCopied);
     assert.ok(copied.includes(verse.translation)&&copied.includes(verse.arabic_text)&&copied.includes('Source: QuranEnc.com')&&copied.includes('Version: '+translation.version));
     if(verse.footnotes)assert.ok(copied.includes(verse.footnotes));
     await article.getByRole('button',{name:'مشاركة مع المصدر',exact:true}).click();
     assert.equal(await page.evaluate(()=>window.__qaShared?.text),copied);
     const [dl]=await Promise.all([page.waitForEvent('download'),article.getByRole('button',{name:'تنزيل النص للقراءة دون اتصال'}).click()]);
     const contents=await readFile(await dl.path(),'utf8');assert.ok(contents.startsWith(copied));assert.ok(contents.includes('Offline snapshot'));
     await ctx.setOffline(true);assert.ok((await readFile(await dl.path(),'utf8')).includes(verse.translation));await ctx.setOffline(false);
   });
   await run(profile.name+' HadeethEnc original and copy/share',async()=>{
     await page.getByRole('button',{name:/الأحاديث والمصادر الإسلامية/}).click();
     await page.getByLabel('رقم الحديث في HadeethEnc').fill('2962');
     await page.getByRole('button',{name:'استرجاع الحديث',exact:true}).click();
     const article=page.locator('article').filter({hasText:'Source: HadeethEnc.com'}).first();
     await article.waitFor();
     assert.equal(await article.locator('h3').textContent(),hadith.title);
     const text=await article.textContent();
     const report=await article.getByRole('link',{name:'الإبلاغ عن خطأ للمصدر'}).getAttribute('href');
     assert.ok(report.startsWith('mailto:admin@islamhouse.com?'));
     assert.ok(decodeURIComponent(report).includes('Original link: https://'));
     for(const field of ['hadeeth_intro','hadeeth','explanation','attribution','grade','reference'])if(hadith[field])assert.ok(text.includes(hadith[field]),field);
     for(const hint of hadith.hints||[])assert.ok(text.includes(hint));
     for(const word of hadith.words_meanings||[]){assert.ok(text.includes(word.word));assert.ok(text.includes(word.meaning))}
     await article.getByRole('button',{name:'نسخ مع المصدر',exact:true}).click();
     const copy=await page.evaluate(()=>window.__qaCopied);
     assert.ok(copy.includes(hadith.hadeeth)&&copy.includes(hadith.explanation)&&copy.includes('Source: HadeethEnc.com'));
     await article.getByRole('button',{name:'مشاركة مع المصدر',exact:true}).click();
     assert.equal(await page.evaluate(()=>window.__qaShared?.text),copy);
   });
   await run(profile.name+' IslamHouse original link and copy',async()=>{
     await page.getByLabel('رقم المادة',{exact:true}).fill('2807064');
     await page.getByRole('button',{name:'استرجاع رابط المادة',exact:true}).click();
     const article=page.locator('article').filter({hasText:'Source: IslamHouse.com'}).first();await article.waitFor();
     const link=await article.getByRole('link',{name:'فتح المادة الأصلية كاملة'}).getAttribute('href');
     assert.equal(new URL(link).hostname,'islamhouse.com');
     assert.ok(link.includes('/2807064/'));
     const report=await article.getByRole('link',{name:'الإبلاغ عن خطأ للمصدر'}).getAttribute('href');
     assert.ok(report.startsWith('mailto:admin@islamhouse.com?'));
     assert.ok(decodeURIComponent(report).includes('Original link: https://'));
     await article.getByRole('button',{name:'نسخ العنوان والمصدر'}).click();
     const copied=await page.evaluate(()=>window.__qaCopied);assert.ok(copied.includes(link)&&copied.includes('Source: IslamHouse.com'));
   });
   await run(profile.name+' page width and uncaught errors',async()=>{
     const widths=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,viewport:innerWidth}));
     assert.ok(widths.doc<=widths.viewport+2,'horizontal overflow '+JSON.stringify(widths));
     assert.deepEqual(errors,[]);
   });
 }
 await ctx.close();
}
await browser.close();
console.log(JSON.stringify({passed:total,failed:failures.length,failures}));
if(failures.length)process.exitCode=1;
