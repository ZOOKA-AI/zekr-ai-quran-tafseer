import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
const SITE='https://zekr-pcpwt74ys-zooka-ai1.vercel.app';
const browser=await chromium.launch({channel:'chrome',headless:true});
let failures=0;
for(const profile of [{name:'desktop Chrome',options:{viewport:{width:1440,height:900}}},{name:'Android Chrome emulation',options:devices['Pixel 7']}]){
 const context=await browser.newContext(profile.options);
 const page=await context.newPage();page.setDefaultTimeout(30000);
 const requests=[],errors=[];
 page.on('request',r=>{if(/\.mp4(?:\?|$)/i.test(r.url()))requests.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 try{
 const r=await page.goto(SITE+'/',{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r.status(),200);
 await page.getByTestId('zekr-quran-home').waitFor();
 await page.getByRole('link',{name:'المرئيات',exact:true}).filter({visible:true}).first().click();
 await page.getByTestId('zekr-videos-page').waitFor();
 await page.getByText(/تصفح أول ١٢ مادة مرئية/).waitFor();
 const shelf=page.getByTestId('partner-video-library');
 const card=shelf.getByRole('button',{name:/دبلوم تأهيل الدعاة للتعريف بالإسلام/}).first();
 await card.waitFor();
 assert.equal(requests.length,0,'video loaded before explicit interaction');
 await card.click();
 const detail=page.getByTestId('partner-video-detail');
 await detail.waitFor();
 const file=detail.getByRole('button',{name:/ — تشغيل$/}).first();await file.waitFor();
 assert.equal(requests.length,0,'video loaded before file selection');
 await file.click();
 const video=page.getByTestId('partner-video-player');await video.waitFor();
 assert.match(await video.getAttribute('src'),/^https:\/\/d[0-9]+\.islamhouse\.com\/.*\.mp4$/i);
 const source=await detail.getByRole('link',{name:'المادة الأصلية كاملة — IslamHouse.com'}).getAttribute('href');assert.match(source,/^https:\/\/islamhouse\.com\/ar\/videos\/\d+\/$/);
 try{await page.waitForFunction(()=>{const v=document.querySelector('[data-testid="partner-video-player"]');return v&&v.currentTime>.2&&!v.error&&v.videoWidth>0;},{},{timeout:15000});}catch{await video.click();await page.waitForFunction(()=>{const v=document.querySelector('[data-testid="partner-video-player"]');return v&&v.currentTime>.2&&!v.error&&v.videoWidth>0;},{},{timeout:45000});}
 const playback=await video.evaluate(v=>({seconds:v.currentTime,width:v.videoWidth,height:v.videoHeight,readyState:v.readyState}));
 assert.ok(requests.some(u=>u.startsWith('https://d')&&u.includes('.islamhouse.com/')));
 assert.ok(await video.isVisible());
 const width=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,view:innerWidth}));assert.ok(width.doc<=width.view+2,JSON.stringify(width));
 assert.deepEqual(errors,[]);console.log('PASS '+profile.name+' original video decoded and advanced '+JSON.stringify(playback));
 await page.goto(SITE+'/home',{waitUntil:'domcontentloaded'});await page.getByTestId('zekr-listening-home').waitFor();await page.getByTestId('partner-video-library').getByRole('button',{name:/دبلوم تأهيل الدعاة للتعريف بالإسلام/}).first().waitFor();
 console.log('PASS '+profile.name+' Home video cards automatically visible');
 }catch(e){failures++;console.error('FAIL '+profile.name+' '+e.message.slice(0,2000));}finally{await context.close();}
}
await browser.close();if(failures)process.exitCode=1;
