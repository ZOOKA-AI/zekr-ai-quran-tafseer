import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
const site='https://zekr-j5jm7egi6-zooka-ai1.vercel.app';
const browser=await chromium.launch({channel:'chrome',headless:true});
let failures=0;
for(const profile of [{name:'desktop',opts:{viewport:{width:1440,height:900}}},{name:'Android emulation',opts:devices['Pixel 7']}]){
 const context=await browser.newContext({...profile.opts,timezoneId:'Asia/Dubai',serviceWorkers:'allow'});
 // Suppress only the Vercel feedback toolbar on navigation in our own preview.
 await context.route(site+'/**',route=>route.request().isNavigationRequest()?route.continue({headers:{...route.request().headers(),'x-vercel-skip-toolbar':'1'}}):route.continue());
 try{
  const page=await context.newPage();page.setDefaultTimeout(45000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.install({time:new Date('2026-12-11T15:30:00Z')});
  await page.goto(site+'/notifications',{waitUntil:'domcontentloaded'});
  const center=page.getByTestId('worship-center');await center.waitFor({timeout:60000});
  const fajr=page.getByTestId('habit-Fajr');assert.equal(await fajr.isChecked(),false);
  await fajr.check();assert.equal(await fajr.isChecked(),true);
  await page.reload({waitUntil:'domcontentloaded'});await center.waitFor();assert.equal(await fajr.isChecked(),true);
  assert.equal(await page.getByTestId('habit-friday').count(),1);
  const box=await page.evaluate(()=>({document:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(box.document<=box.viewport+2,JSON.stringify(box));
  await page.getByTestId('reminders-enabled').check();
  const read=page.getByRole('checkbox',{name:'ورد القرآن',exact:true}).last();assert.equal(await read.isChecked(),true);
  await page.getByRole('checkbox',{name:'الحفظ والمراجعة',exact:true}).last().check();
  await page.getByRole('textbox',{name:'وقت الحفظ',exact:true}).count().catch(()=>0);
  await page.getByLabel('وقت الحفظ',{exact:true}).fill('21:15');
  await page.reload({waitUntil:'domcontentloaded'});await center.waitFor();
  assert.equal(await page.getByTestId('reminders-enabled').isChecked(),true);
  assert.equal(await page.getByLabel('وقت الحفظ',{exact:true}).inputValue(),'21:15');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('zekr-prayer-settings-v1')).deviceNotifications),false);
  console.log('PASS '+profile.name+' settings, mobile width, manual daily habit and reload');
  // Calendar fixture exercises scheduling deterministically; it is not a live prayer-time certificate.
  await page.evaluate(()=>{
   const d='2026-12-11',timings=['05:28','12:13','15:10','17:33','18:52'];
   const c={days:[{day:d,zone:'Asia/Dubai',method:'fixture',events:['Fajr','Dhuhr','Asr','Maghrib','Isha'].map((key,i)=>{const raw=d+'T'+timings[i]+':00+04:00';return {key,raw,at:Date.parse(raw)};})}],zone:'Asia/Dubai',savedAt:Date.now(),method:'auto',location:{kind:'city',city:'Al Ain',country:'AE'}};
   localStorage.setItem('zekr-prayer-calendar-v1',JSON.stringify(c));
   const s=JSON.parse(localStorage.getItem('zekr-prayer-settings-v1'));s.readingHour='19:31';s.reading=true;s.prayers=false;s.afterPrayer=false;s.sound=false;s.deviceNotifications=false;localStorage.setItem('zekr-prayer-settings-v1',JSON.stringify(s));
  });
  await page.reload({waitUntil:'domcontentloaded'});await center.waitFor();
  await page.getByText('تذكير بقراءة القرآن',{exact:true}).waitFor();
  // Do not use a real user or send server-side messages.
  await page.clock.fastForward(65000);
  await page.getByText('تذكير بقراءة القرآن',{exact:true}).last().waitFor({timeout:12000});
  assert.ok(await page.evaluate(()=>localStorage.getItem('zekr-reminder-delivered:2026-12-11:reading')));
  console.log('PASS '+profile.name+' due reminder actually delivered with controlled calendar/time');
  if(profile.name==='desktop'){
   await context.grantPermissions(['notifications'],{origin:site});
   await page.getByRole('button',{name:'السماح بإشعارات الجهاز',exact:true}).click();
   await page.getByRole('button',{name:'إشعار تجريبي',exact:true}).waitFor();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('zekr-prayer-settings-v1')).deviceNotifications===true,{},{timeout:20000});
   await page.getByRole('button',{name:'إشعار تجريبي',exact:true}).click();
   await page.getByText('تم طلب عرض إشعار تجريبي من نظام الجهاز.',{exact:true}).waitFor();
   const count=await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration('/');return reg? (await reg.getNotifications({tag:'zekr-test-notification'})).length:0;});assert.ok(count>0);
   await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration('/');for(const n of await reg.getNotifications({tag:'zekr-test-notification'}))n.close();});
   console.log('PASS desktop system test notification via actual service worker (not physical device)');
  }
  await page.clock.setSystemTime(new Date('2026-12-11T20:00:10Z'));await page.clock.fastForward(1000);
  await page.reload({waitUntil:'domcontentloaded'});await center.waitFor();assert.equal(await fajr.isChecked(),false);assert.equal(await page.getByTestId('habit-friday').count(),0);
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('zekr-daily-v1:habits:2026-12-11')||'[]').includes('Fajr')));
  await page.goto(site+'/notificationsettings',{waitUntil:'domcontentloaded'});await center.waitFor();
  await page.goto(site+'/adhkar',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'تسجيل قراءة هذا الذكر',exact:true}).first().waitFor();
  await page.getByRole('button',{name:'تسجيل قراءة هذا الذكر',exact:true}).first().click();
  assert.ok(await page.getByRole('button',{name:'إلغاء تسجيل قراءة هذا الذكر',exact:true}).count());
  assert.deepEqual(errors,[]);
  console.log('PASS '+profile.name+' independent next-day record, canonical settings, daily adhkar');
 }catch(e){failures++;console.error('FAIL '+profile.name+' '+(e.stack||e.message));}
 finally{await context.close();}
}
await browser.close();if(failures)process.exitCode=1;
