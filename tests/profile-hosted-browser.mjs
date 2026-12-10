import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
const SITE='https://zekr-fzlxnix1l-zooka-ai1.vercel.app';
const AUTH='https://zekr-ai-copy-e8a95db7.base44.app';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 const guest=await browser.newContext({...devices['Pixel 7'],serviceWorkers:'block'});
 await guest.route(SITE+'/**',route=>route.request().isNavigationRequest()?route.continue({headers:{...route.request().headers(),'x-vercel-skip-toolbar':'1'}}):route.continue());
 const page=await guest.newPage();
 await page.goto(SITE+'/profile',{waitUntil:'domcontentloaded',timeout:45000});
 await page.getByTestId('profile-guest').waitFor({timeout:45000});
 assert.equal(await page.getByRole('button',{name:'تسجيل الخروج',exact:true}).count(),0);
 const login=page.waitForRequest(r=>r.isNavigationRequest()&&r.url().startsWith(AUTH+'/login?'),{timeout:30000});
 await page.getByRole('button',{name:'تسجيل الدخول',exact:true}).click({noWaitAfter:true});
 const loginRequest=await login;
 assert.equal(new URL(loginRequest.url()).searchParams.get('from_url'),SITE+'/profile');
 await page.waitForURL(u=>u.origin===AUTH,{timeout:45000});
 await page.waitForLoadState('domcontentloaded');
 assert.doesNotMatch(await page.locator('body').innerText(),/Page Not Found|APPLICATION_NOT_FOUND/);
 console.log('PASS guest navigates to real Base44 hosted login; no login credentials supplied');
 await guest.close();

 const fresh=await browser.newContext();
 const response=await fresh.request.get(AUTH+'/api/apps/auth/logout?from_url='+encodeURIComponent(SITE+'/'),{maxRedirects:0,timeout:30000});
 console.log('HOSTED_LOGOUT_HTTP',response.status());
 assert.ok([200,301,302,303,307,308].includes(response.status()),'provider endpoint unavailable');
 if(response.status()>=300&&response.status()<400){
   const location=new URL(response.headers()['location'],AUTH);
   assert.ok([SITE,AUTH].includes(location.origin),'unexpected provider redirect');
 }
 await fresh.close();

 // Isolated browser fixture. All API traffic is locally fulfilled; no fixture
 // identity, token, or personal data is ever sent to a remote endpoint.
 const ctx=await browser.newContext({...devices['Pixel 7'],serviceWorkers:'block'});
 await ctx.addInitScript(({site})=>{
   if(location.origin===site&&!sessionStorage.getItem('qa-fixture-initialized')){
     sessionStorage.setItem('qa-fixture-initialized','1');
     localStorage.setItem('base44_access_token','qa-local-fixture');
     localStorage.setItem('token','qa-local-fixture');
   }
 },{site:SITE});
 const identity={id:'qa-profile-local',email:'qa-profile@example.invalid',full_name:'QA Test Account',role:'user',created_date:'2026-12-10T00:00:00Z'};
 let logoutUrl='',bookmarkRequests=0;
 await ctx.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.origin===AUTH&&u.pathname==='/api/apps/auth/logout'){
     logoutUrl=u.href;
     return route.fulfill({status:302,headers:{location:SITE+'/'}});
   }
   if(u.pathname.includes('/api/')){
     const headers={'access-control-allow-origin':SITE,'access-control-allow-methods':'GET, POST, PUT, OPTIONS','access-control-allow-headers':'*'};
     if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
     if(u.pathname.includes('/public-settings/by-id/'))return route.fulfill({json:{id:'692235dc089d5988e8a95db7',public_settings:{}},headers});
     if(u.pathname.endsWith('/entities/User/me'))return route.fulfill({json:identity,headers});
     if(u.pathname.includes('/entities/Bookmark')){
       bookmarkRequests++;
       return route.fulfill({json:[],headers});
     }
     return route.fulfill({json:[],headers});
   }
   if(u.origin===SITE&&route.request().method()==='GET'&&!route.request().headers()['authorization'])return route.continue(route.request().isNavigationRequest()?{headers:{...route.request().headers(),'x-vercel-skip-toolbar':'1'}}:{});
   return route.abort();
 });
 const p=await ctx.newPage();
 await p.goto(SITE+'/profile',{waitUntil:'domcontentloaded'});
 const tabs=p.getByTestId('profile-tabs');
 await tabs.waitFor({timeout:45000});
 assert.equal(await tabs.getByRole('tab').count(),3);
 const boxes=await tabs.getByRole('tab').evaluateAll(els=>els.map(e=>({left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,scroll:e.scrollWidth,width:e.clientWidth})));
 for(const x of boxes){assert.ok(x.scroll<=x.width+2,'tab label overflows');assert.ok(x.left>=0&&x.right<=412,'tab outside viewport');}
 await p.getByRole('tab',{name:'الإعدادات',exact:true}).click();
 await p.getByRole('button',{name:'تسجيل الخروج',exact:true}).click({noWaitAfter:true});
 await p.waitForURL(SITE+'/',{timeout:30000});
 assert.equal(new URL(logoutUrl).origin,AUTH);
 assert.equal(new URL(logoutUrl).searchParams.get('from_url'),SITE+'/');
 const keys=await p.evaluate(()=>({token:localStorage.getItem('token'),base:localStorage.getItem('base44_access_token')}));
 assert.equal(keys.token,null);assert.equal(keys.base,null);
 console.log('PASS isolated signed-in fixture, responsive tabs, SDK logout origin and local token clearing; not a real signed-in account test');
 await ctx.close();
} finally {await browser.close();}
