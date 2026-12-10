import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const OLD='https://quran.zekr.by.zooka-ai.com';
const NEW='https://zekr-ai-git-perf-lazy-navigation-shell-zooka-ai1.vercel.app';
const browser=await chromium.launch({channel:'chrome',headless:true});
async function sample(base,profile,checkNav){
 const ctx=await browser.newContext({viewport:profile.viewport,isMobile:profile.mobile,hasTouch:profile.mobile});
 const page=await ctx.newPage();page.setDefaultTimeout(25000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
 const start=Date.now();
 const response=await page.goto(base,{waitUntil:'domcontentloaded',timeout:45000});
 assert.equal(response.status(),200);
 await page.getByTestId('zekr-quran-home').waitFor();
 assert.equal(await page.getByTestId('surah-list').locator('a').count(),114);
 const readyMs=Date.now()-start;
 const js=await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>new URL(e.name).origin===location.origin&&new URL(e.name).pathname.endsWith('.js')).map(e=>({path:new URL(e.name).pathname,bytes:e.decodedBodySize,transfer:e.transferSize})));
 const bytes=js.reduce((a,e)=>a+e.bytes,0);
 assert.ok(bytes>0);
 console.log('MEASURE '+JSON.stringify({base,profile:profile.name,readyMs,bytes,chunks:js.length,assets:js.map(e=>e.path)}));
 if(checkNav){
 await page.evaluate(()=>window.__qaHeader=document.querySelector('[data-testid="zekr-header"]'));
 const open=page.getByRole('button',{name:'فتح القائمة'});
 await open.click();
 await page.getByRole('navigation',{name:'جميع الأقسام'}).getByRole('link',{name:'الباحث الموثق',exact:true}).click();
 await page.getByRole('heading',{name:/الباحث الموثّق/}).waitFor();
 assert.equal(await page.evaluate(()=>window.__qaHeader===document.querySelector('[data-testid="zekr-header"]')),true,'header remounted');
 await page.getByRole('button',{name:/ترجمات معاني القرآن من QuranEnc.com/}).click();
 const select=page.locator('select').filter({has:page.locator('option[value=""]')}).first();
 await select.locator('option[value="english_saheeh"]').waitFor({state:'attached'});
 await select.selectOption('english_saheeh');
 const article=page.locator('article').filter({hasText:'Source: QuranEnc.com'}).first();await article.waitFor();
 assert.match(await article.textContent(),/Version:/);
 assert.equal(await article.getByRole('link',{name:'الإبلاغ عن خطأ للمصدر'}).count(),1);
 await page.getByRole('button',{name:'فتح القائمة'}).click();
 await page.getByRole('navigation',{name:'جميع الأقسام'}).getByRole('link',{name:'القرآن',exact:true}).click();
 await page.getByTestId('zekr-quran-home').waitFor();
 assert.equal(await page.evaluate(()=>window.__qaHeader===document.querySelector('[data-testid="zekr-header"]')),true);
 const search=page.getByRole('textbox',{name:'ابحث عن سورة بالاسم أو الرقم'});await search.fill('الفاتحة');
 assert.equal(await page.getByTestId('surah-list').locator('a').count(),1);
 await page.getByTestId('surah-list').locator('a').first().click();
 await page.waitForURL(/surahview\?surah=1/i);
 assert.equal(await page.evaluate(()=>window.__qaHeader===document.querySelector('[data-testid="zekr-header"]')),true);
 await page.getByTestId('zekr-header').waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS '+profile.name+' persistent shell, navigation and verified content');
 }
 return bytes;
 }finally{await ctx.close();}
}
try{
 for(const p of [{name:'desktop',viewport:{width:1440,height:900},mobile:false},{name:'mobile',viewport:{width:390,height:844},mobile:true}]){
 const before=await sample(OLD,p,false);
 const after=await sample(NEW,p,true);
 const decrease=100*(before-after)/before;
 console.log('RESULT '+JSON.stringify({profile:p.name,before,after,decrease}));
 assert.ok(after<before,'Initial same-origin JS did not shrink');
 }
}finally{await browser.close();}
