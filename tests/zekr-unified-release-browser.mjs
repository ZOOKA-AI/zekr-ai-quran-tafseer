import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
const SITE='https://zekr-gp0u78hgv-zooka-ai1.vercel.app';
const browser=process.argv[2]==='webkit'?await webkit.launch({headless:true}):await chromium.launch({channel:'chrome',headless:true});
const profiles=process.argv[2]==='webkit'?[{name:'iOS WebKit emulation',options:devices['iPhone 13']}]:[{name:'desktop Chrome',options:{viewport:{width:1440,height:900}}},{name:'Android Chrome emulation',options:devices['Pixel 7']}];
let failures=0;
for(const profile of profiles){
 const ctx=await browser.newContext({...profile.options,timezoneId:'America/New_York'});
 // The preview-only Vercel feedback overlay is not present on the public app.
 if(SITE.endsWith('.vercel.app')) await ctx.route(SITE+'/**', async route=>{
   const request=route.request();
   return request.isNavigationRequest()
     ? route.continue({headers:{...request.headers(),'x-vercel-skip-toolbar':'1'}})
     : route.continue();
 });
 let page=await ctx.newPage();page.setDefaultTimeout(45000);page.setDefaultNavigationTimeout(45000);
 const requests=[],errors=[],records=new Map();
 page.on('request',r=>requests.push(r.url()));
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR '+page.url()+' '+(e.stack||e.message));});
 page.on('requestfailed',r=>{const u=r.url();if(u.startsWith(SITE+'/')&&!u.includes('/assets/'))console.log('NAV REQUEST FAILED '+u+' '+r.failure()?.errorText);});
 page.on('response',async r=>{if(r.url().includes('/main/videos/ar/ar/')&&r.ok()){try{for(const x of (await r.json()).data)records.set(String(x.id),x);}catch{}}});
 try{
 const r=await page.goto(SITE+'/',{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);
 await page.getByTestId('zekr-quran-home').waitFor();
 await page.getByRole('textbox',{name:'ابحث عن سورة بالاسم أو الرقم'}).fill('الفاتحة');
 const fatihah=page.getByRole('link',{name:/1 الفاتحة Al-Fatihah/});
 await fatihah.click();
 const ayat=page.getByTestId('public-verse-card');
 await ayat.nth(6).waitFor({timeout:30000});
 assert.equal(await ayat.count(),7);
 const publisher=await page.request.get('https://quranenc.com/api/v1/translation/sura/english_saheeh/1');
 assert.equal(publisher.status(),200);
 const sourceRows=(await publisher.json()).result;
 for(let i=0;i<7;i++){
   assert.ok((await ayat.nth(i).textContent()).includes(sourceRows[i].arabic_text),'original Arabic verse '+(i+1));
   const sourceLink=ayat.nth(i).getByRole('link',{name:'QuranEnc.com',exact:true});
   assert.equal(await sourceLink.getAttribute('href'),'https://quranenc.com/api/v1/translation/sura/english_saheeh/1');
 }
 const searchAyah=page.getByRole('searchbox',{name:'ابحث داخل السورة'});
 await searchAyah.fill('الحمد');
 await page.getByText('عرض 1 نتيجة من أصل 7 آية',{exact:true}).waitFor();
 assert.equal(await ayat.count(),1);
 await page.getByRole('button',{name:'إلغاء البحث',exact:true}).click();
 await ayat.first().getByRole('button',{name:/ترجمات معاني القرآن.*عرض/}).click();
 await ayat.first().locator('option[value="english_saheeh"]').waitFor({state:'attached'});
 await ayat.first().getByLabel('اختر الترجمة').selectOption('english_saheeh');
 const translated=ayat.first().locator('article');
 await translated.getByText('Source: QuranEnc.com',{exact:true}).waitFor();
 assert.ok((await translated.textContent()).includes(sourceRows[0].translation));
 assert.equal(await translated.locator('p[dir="ltr"]').last().textContent(),sourceRows[0].footnotes);
 console.log('PASS '+profile.name+' seven unmodified public ayat, Arabic search, publisher links, full translation and footnotes');
 await page.goto(SITE+'/',{waitUntil:'domcontentloaded'});await page.getByTestId('zekr-quran-home').waitFor();
 await page.getByRole('link',{name:'المرئيات',exact:true}).filter({visible:true}).first().click();
 await page.getByTestId('zekr-videos-page').waitFor();
 const shelf=page.getByTestId('partner-video-library'),cards=shelf.locator('ul[aria-label] > li > button');
 await cards.first().waitFor();const initial=await cards.count();assert.ok(initial>=1);
 assert.equal(requests.filter(u=>/\.mp4(?:\?|$)/i.test(u)).length,0);
 for(let n=0;n<2;n++){const before=await cards.count();const more=page.getByRole('button',{name:'تحميل المزيد من المرئيات',exact:true});await more.click();await page.waitForFunction(before=>document.querySelectorAll('[data-testid="partner-video-library"] ul[aria-label] > li > button').length>before,before,{timeout:45000});}
 const count=await cards.count();assert.ok(count>initial);
 const shell=page.locator('.zekr-media-shell');assert.equal(await shell.getAttribute('data-media-mode'),'dark');
 const firstArt=cards.first().locator('[data-cover-state]');await firstArt.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="partner-video-library"] ul[aria-label] > li > button [data-cover-state]');return a&&['publisher','loading','designed'].includes(a.dataset.coverState);},{},{timeout:20000});
 await firstArt.locator('img').evaluateAll(async imgs=>{await Promise.race([Promise.all(imgs.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,8000))])});
 const coverStats=await shelf.locator('.zekr-media-card .zekr-artwork').evaluateAll(els=>({total:els.length,deferred:els.filter(e=>e.dataset.coverState==='deferred').length,decoded:els.filter(e=>e.dataset.coverState==='publisher').length,designed:els.filter(e=>e.dataset.coverState==='designed').length,loading:els.filter(e=>e.dataset.coverState==='loading').length,images:els.map(e=>{let i=e.querySelector('img');return i?{url:i.currentSrc||i.src,width:i.naturalWidth,height:i.naturalHeight}:null}).filter(Boolean).slice(0,3)}));
 assert.ok(coverStats.total===count);assert.ok(coverStats.deferred>0,'far-away artwork should be deferred');assert.ok(coverStats.decoded+coverStats.designed>0,'visible artwork should decode or display the explicit designed fallback');console.log('ART '+profile.name+' '+JSON.stringify(coverStats));
 const titleDesign=await firstArt.locator('.zekr-art-title').textContent();assert.ok(titleDesign.trim());
 const railWidth=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,view:innerWidth}));assert.ok(railWidth.doc<=railWidth.view+2,JSON.stringify(railWidth));
 await page.getByRole('button',{name:'العبادات',exact:true}).click();assert.equal(await page.getByRole('button',{name:'العبادات',exact:true}).getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'الكل',exact:true}).click();
 await page.getByRole('button',{name:'تفعيل الوضع الفاتح'}).click();assert.equal(await shell.getAttribute('data-media-mode'),'light');await page.getByRole('button',{name:'تفعيل الوضع الداكن'}).click();assert.equal(await shell.getAttribute('data-media-mode'),'dark');
 console.log('PASS '+profile.name+' compact RTL layout, filter controls, independent media theme');
 const search=page.getByRole('searchbox',{name:'ابحث في المرئيات المحمّلة'});
 await search.fill('صفة الصلاة');
 const candidates=[...records.values()].filter(c=>typeof c.title==='string'&&c.title.includes('صفة الصلاة'));
 const record=candidates[0];assert.ok(record,'expected prayer material in first three pages');
 const card=cards.filter({has:page.getByText(record.title,{exact:true})}).first();await card.waitFor();
 const beforeVideo=requests.filter(u=>/\.mp4(?:\?|$)/i.test(u)).length;
 const response=page.waitForResponse(r=>r.url().includes('/main/get-item/'+record.id+'/ar/json')&&r.ok());
 await card.click();const raw=await (await response).json();
 const detail=page.getByTestId('partner-video-detail'),metadata=detail.getByTestId('publisher-video-metadata');
 await metadata.waitFor();await detail.getByRole('button',{name:/ — تشغيل$/}).first().waitFor();
 assert.equal(requests.filter(u=>/\.mp4(?:\?|$)/i.test(u)).length,beforeVideo);
 if(typeof raw.description==='string'&&raw.description.trim()&&!/[<>]/.test(raw.description)){assert.equal(await metadata.getByTestId('publisher-original-description').textContent(),raw.description);}else{assert.match(await metadata.textContent(),/وصف الناشر المنسّق|لم يوفّر الناشر وصفًا نصيًا/);}
 const src=await detail.getByRole('link',{name:'المادة الأصلية كاملة — IslamHouse.com'}).getAttribute('href');
 assert.equal(src,'https://islamhouse.com/ar/videos/'+record.id+'/');
 if(profile.name==='desktop Chrome'){for(const url of [src,'https://islamhouse.com/ar/videos/ar/1/','https://islamhouse.com/ar/category/179666/videos/ar/1']){const res=await page.request.get(url,{timeout:30000});assert.ok(res.ok(),'source link '+url+' '+res.status());const html=await res.text();assert.doesNotMatch(html,/فالصفحة التي طلبتها غير موجودة/);}}
 await metadata.getByLabel('نص أكبر').check();assert.match(await metadata.getAttribute('class'),/text-lg/);
 await detail.getByRole('button',{name:'حفظ في المفضلة',exact:true}).click();
 const first=detail.getByRole('button',{name:/ — تشغيل$/}).first();await first.click();
 const video=page.getByTestId('partner-video-player');await video.waitFor();
 assert.match(await video.getAttribute('src'),/^https:\/\/d[0-9]+\.islamhouse\.com\/.*\.mp4$/i);
 try{await page.waitForFunction(()=>{const v=document.querySelector('[data-testid="partner-video-player"]');return v&&v.currentTime>1.5&&!v.error&&v.videoWidth>0;},{},{timeout:20000});}catch{await video.click();await page.waitForFunction(()=>{const v=document.querySelector('[data-testid="partner-video-player"]');return v&&v.currentTime>1.5&&!v.error&&v.videoWidth>0;},{},{timeout:45000});}
 await detail.getByRole('button',{name:'حفظ موضع المشاهدة على الجهاز'}).click();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('zekr:video-saved:v1')));
 assert.equal(saved.favorites[0].id,String(record.id));assert.ok(saved.positions[0].seconds>=1);
 const playback=await video.evaluate(v=>({seconds:v.currentTime,width:v.videoWidth,height:v.videoHeight}));
 console.log('PASS '+profile.name+' video original metadata, '+count+' catalog cards, original decoded video '+JSON.stringify(playback));
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByTestId('zekr-videos-page').waitFor();
 const favorites=page.getByTestId('partner-video-library').locator('section').filter({has:page.getByText('مكتبتي على هذا الجهاز',{exact:true})});
 await favorites.getByRole('button',{name:record.title,exact:true}).click();
 await page.getByTestId('partner-video-detail').getByRole('button',{name:'استئناف الموضع المحفوظ'}).click();
 await page.waitForFunction(s=>{const v=document.querySelector('[data-testid="partner-video-player"]');return v&&v.currentTime>=s-.5&&!v.error&&v.videoWidth>0;},saved.positions[0].seconds,{timeout:50000});
 console.log('PASS '+profile.name+' local favorite and explicit playback resume');
 await page.getByRole('button',{name:'فتح القائمة'}).click();
 await page.getByRole('link',{name:'خطة الحفظ',exact:true}).filter({visible:true}).first().click();
 await page.waitForURL('**/memorizationplan',{timeout:45000});
 await page.getByText('لم تُسجّل أي أيام حفظ بعد.',{exact:false}).waitFor();
 await page.getByTestId('partner-video-player').waitFor({state:'detached',timeout:45000});
 assert.equal(await page.getByTestId('partner-video-player').count(),0);
 console.log('PASS '+profile.name+' video unmounted during normal navigation');
 await page.getByRole('textbox',{name:'السورة أو الآيات للحفظ'}).fill('الفاتحة');
 await page.getByRole('spinbutton',{name:'عدد الصفحات'}).fill('1');
 await page.getByRole('button',{name:'إضافة يوم',exact:true}).click();
 await page.getByRole('button',{name:'تمييز كمكتمل'}).click();
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByText('1 من 1 أيام مكتملة حسب تسجيلك.',{exact:true}).waitFor();
 await page.goto(SITE+'/stats',{waitUntil:'domcontentloaded'});await page.getByTestId('honest-stats').waitFor();assert.match(await page.getByTestId('honest-stats').textContent(),/1أيام علّمتها كمكتملة/);
 await page.goto(SITE+'/achievements',{waitUntil:'domcontentloaded'});await page.getByTestId('honest-milestones').waitFor();assert.match(await page.getByTestId('honest-milestones').textContent(),/1 \/ 1 — مسجّل كمكتمل/);
 await page.goto(SITE+'/newmuslim',{waitUntil:'domcontentloaded'});await page.getByTestId('new-muslim-guide').waitFor();
 await page.goto(SITE+'/kids',{waitUntil:'domcontentloaded'});await page.getByRole('link',{name:'تعلم أساسيات الإسلام بمساعدة والديك'}).waitFor();
 const start=requests.length;
 await page.goto(SITE+'/orphansservice',{waitUntil:'domcontentloaded'});await page.getByTestId('orphans-public-info').waitFor();assert.equal(await page.getByTestId('orphans-public-info').locator('form,input').count(),0);
 const officialGuide=await page.getByTestId('orphans-public-info').getByRole('link',{name:/دليل الجهات الرسمية/}).getAttribute('href');assert.equal(officialGuide,'https://u.ae/ar/information-and-services/charity-and-humanitarian-work/faqs-about-charity-and-humanitarian-work');
 if(profile.name==='desktop Chrome'){const res=await page.request.head(officialGuide,{timeout:60000});assert.ok(res.ok(),'official government link '+res.status());}
 await page.goto(SITE+'/orphansadmin',{waitUntil:'domcontentloaded'});await page.getByText('هذه الصفحة مخصصة للإدارة').waitFor();
 assert.equal(requests.slice(start).filter(u=>/\/entities\/(?:Orphan|Donation|AdminBankAccount)/i.test(u)).length,0);
 console.log('PASS '+profile.name+' honest recorded progress, source guide, child navigation, no public orphan records');
 await page.goto(SITE+'/prayertimes',{waitUntil:'domcontentloaded'});await page.getByTestId('prayer-clock').waitFor();
 await page.getByLabel('المدينة',{exact:true}).fill('Al Ain');await page.getByLabel('رمز الدولة',{exact:true}).fill('AE');await page.getByRole('button',{name:'عرض المواقيت'}).click();
 await page.getByTestId('prayer-countdown').waitFor({timeout:45000});await page.getByText(/Asia\/Dubai/).waitFor();
 await page.getByRole('button',{name:'معاينة أذان الفجر'}).click();
 await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="adhan-audio"]');return a&&!a.paused&&a.currentTime>.2&&!a.error;},{},{timeout:30000});
 await page.getByRole('button',{name:'إيقاف الصوت',exact:true}).click();
 console.log('PASS '+profile.name+' Al Ain prayer and real Fajr adhan');
 await page.goto(SITE+'/radio',{waitUntil:'domcontentloaded'});await page.getByTestId('verified-radio').waitFor();

 const radio=page.getByTestId('verified-radio'),national=page.getByTestId('national-live-radio');
 await national.getByRole('heading',{name:'إذاعات القرآن الرسمية المباشرة'}).waitFor();
 assert.equal(await national.getByRole('listitem').count(),3);
 for(const [button,id,host] of [['مصر','eg-cairo','misrquran.gov.eg'],['السعودية','sa-quran','radioplus.sba.sa'],['الإمارات','ae-abudhabi','www.admn.ae']]){
   await national.getByRole('button',{name:button,exact:true}).click();
   assert.equal(await national.getByRole('listitem').count(),1);
   assert.equal(new URL(await national.getByTestId(id).getAttribute('href')).hostname,host);
 }
 await national.getByRole('button',{name:'كل الدول',exact:true}).click();
 assert.equal(await national.getByRole('listitem').count(),3);
 const recorded=page.getByTestId('recorded-ibtihalat');await recorded.getByText(/ليست بثًا مباشرًا/).waitFor();assert.equal(await recorded.getByRole('listitem').count(),5);
 const naq=await recorded.getByTestId('naqshabandi').getAttribute('href');assert.match(naq,/^https:\/\/misrquran\.gov\.eg\/audio-details\//);
 assert.equal(await radio.locator('video').count(),0,'radio must be audio only');
 const pinned=page.getByTestId('persistent-radio-bar');
 assert.equal(await pinned.isVisible(),false,'radio must not play automatically');
 console.log('PASS '+profile.name+' three country filters, five separately labeled recordings and audio-only radio');
 await radio.getByRole('searchbox',{name:'ابحث عن إذاعة'}).fill('إبراهيم الأخضر');
 const station=radio.getByRole('button',{name:'إبراهيم الأخضر',exact:true});await station.waitFor();
 const audio=page.getByTestId('official-radio-player');
 const radioState=()=>audio.evaluate(a=>({source:a.currentSrc,paused:a.paused,ready:a.readyState,network:a.networkState,time:a.currentTime,error:a.error?.code??null}));
 page.on('response',r=>{if(r.url().includes('qurango.net/radio/'))console.log('RADIO HTTP',r.status(),r.url(),r.headers()['content-type']);});
 page.on('requestfailed',r=>{if(r.url().includes('qurango.net/radio/'))console.log('RADIO NETWORK',r.url(),r.failure()?.errorText);});
 await station.click();await audio.waitFor();
 assert.equal(await audio.getAttribute('crossorigin'),'anonymous');
 assert.equal(await pinned.getByTestId('official-radio-source').getAttribute('href'),await audio.getAttribute('src'));
 assert.match(await audio.getAttribute('src'),/^https:\/\/(?:(?:www|backup)\.)?qurango\.net\/radio\//i);
 try{await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="official-radio-player"]');return a&&!a.paused&&a.currentTime>.2&&!a.error;},{},{timeout:20000});}catch{console.log('RADIO FIRST WAIT',JSON.stringify(await radioState()));await pinned.getByRole('button',{name:'إعادة محاولة البث',exact:true}).click();await page.waitForFunction(()=>{const a=document.querySelector('[data-testid="official-radio-player"]');return a&&!a.paused&&a.currentTime>.2&&!a.error;},{},{timeout:35000}).catch(async e=>{console.log('RADIO FINAL WAIT',JSON.stringify(await radioState()));throw e;});}

 console.log('PASS '+profile.name+' live publisher radio');
 const t0=(await radioState()).time;
 await radio.getByRole('link',{name:'البث المرئي في قسم المرئيات'}).click();
 await page.getByTestId('zekr-videos-page').waitFor();
 await page.waitForFunction(({t0})=>{const a=document.querySelector('[data-testid="official-radio-player"]');return a&&!a.paused&&a.currentTime>t0;},{t0},{timeout:20000});
 console.log('PASS '+profile.name+' radio audio continues after route navigation');
 await pinned.getByRole('button',{name:'إغلاق الإذاعة'}).click();
 assert.equal(await audio.getAttribute('src'),null,'stop frees previous stream');
 assert.equal(await pinned.isVisible(),false);
 const videoPanelEntry=page.getByTestId('haramain-tv-destination');
 await videoPanelEntry.getByRole('button',{name:'اعرض قنوات الحرمين المباشرة'}).click();
 const tv=videoPanelEntry.getByTestId('official-live-tv');await tv.waitFor();
 assert.equal(await tv.locator('video,iframe').count(),0);
 const links=await tv.getByRole('link',{name:'صفحة البث لدى MP3Quran'}).evaluateAll(els=>els.map(e=>e.href));
 assert.deepEqual(links,['https://www.mp3quran.net/ar/live/3','https://www.mp3quran.net/ar/live/4']);
 assert.equal(await tv.getByRole('link',{name:'القناة الرسمية'}).count(),2);
 console.log('PASS '+profile.name+' separate Haramain video publication links, no dead embedded player');

 const width=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,view:innerWidth}));assert.ok(width.doc<=width.view+2,JSON.stringify(width));assert.deepEqual(errors,[]);
 }catch(e){failures++;console.error('FAIL '+profile.name+' '+(e.stack||e.message).slice(0,3500));}
 finally{await ctx.close();}
}
await browser.close();if(failures)process.exitCode=1;
