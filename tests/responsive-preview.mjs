import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const SITE='https://zekr-ai-git-fix-zekr-responsive-source-first-zooka-ai1.vercel.app';
await mkdir('qa-screenshots',{recursive:true});
const browser=await chromium.launch({headless:true,channel:'chrome'});
let failures=0;
for(const [name,width,height,mobile] of [['desktop',1440,900,false],['mobile',390,844,true],['small-mobile',320,700,true]]){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,acceptDownloads:true});
 const p=await ctx.newPage();p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
 const res=await p.goto(SITE,{waitUntil:'domcontentloaded',timeout:35000});assert.equal(res.status(),200);assert.equal(new URL(p.url()).origin,SITE);
 await p.getByTestId('zekr-quran-home').waitFor();
 await p.getByRole('heading',{name:'القرآن الكريم',exact:true,level:1}).waitFor();
 assert.equal(await p.getByText('تحديث تلقائي ذكي',{exact:false}).count(),0);
 assert.equal(await p.getByTestId('surah-list').locator('a').count(),114);
 assert.ok(await p.getByRole('button',{name:'فتح القائمة'}).isVisible());
 const widthCheck=await p.evaluate(()=>({doc:document.documentElement.scrollWidth,viewport:innerWidth,hero:document.querySelector('h1').getBoundingClientRect().top}));
 assert.ok(widthCheck.doc<=widthCheck.viewport+2,JSON.stringify(widthCheck));
 assert.ok(widthCheck.hero<height/2,JSON.stringify(widthCheck));
 await p.screenshot({path:'qa-screenshots/'+name+'.png'});
 await p.getByRole('button',{name:'فتح القائمة'}).click();
 await p.getByRole('navigation',{name:'جميع الأقسام'}).waitFor();
 assert.ok(await p.getByRole('navigation',{name:'جميع الأقسام'}).getByRole('link',{name:'مواقيت الصلاة',exact:true}).isVisible());
 await p.keyboard.press('Escape');
 assert.equal(await p.getByRole('navigation',{name:'جميع الأقسام'}).count(),0);
 const search=p.getByRole('textbox',{name:'ابحث عن سورة بالاسم أو الرقم'});
 await search.fill('الفاتحة');
 assert.equal(await p.getByTestId('surah-list').locator('a').count(),1);
 await search.fill('لايوجدسورة');
 assert.equal(await p.getByTestId('surah-list').locator('a').count(),0);
 await search.fill('');
 assert.equal(await p.getByTestId('surah-list').locator('a').count(),114);
 await p.getByTestId('zekr-quran-home').getByRole('link',{name:'الباحث الموثق',exact:true}).click();
 await p.getByRole('heading',{name:/الباحث الموثّق/}).waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS '+name+' responsive home, menu, all surahs, search, source navigation');
 }catch(e){failures++;console.error('FAIL '+name+' '+e.message.slice(0,800));await p.screenshot({path:'qa-screenshots/'+name+'-failure.png'}).catch(()=>{});}
 await ctx.close();
}
await browser.close();if(failures)process.exitCode=1;
