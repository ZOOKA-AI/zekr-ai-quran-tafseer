import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {withStartupDeadline,normalizeStartupError,STARTUP_DEADLINE_MS} from '../src/lib/startupDeadline.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('startup requests finish normally or time out without becoming successful checks',async()=>{
 assert.equal(await withStartupDeadline(()=>Promise.resolve('verified'),100),'verified');
 let aborted=false;
 await assert.rejects(withStartupDeadline(signal=>new Promise(()=>{signal.addEventListener('abort',()=>{aborted=true;});}),15),e=>e.code==='STARTUP_TIMEOUT');
 assert.equal(aborted,true);assert.equal(STARTUP_DEADLINE_MS,8000);
});
test('timeout, unavailable, access denied and login required remain distinct',()=>{
 assert.equal(normalizeStartupError({code:'STARTUP_TIMEOUT'}).type,'timeout');
 assert.equal(normalizeStartupError({response:{status:403,data:{extra_data:{reason:'user_not_registered'}}}}).type,'user_not_registered');
 assert.equal(normalizeStartupError({status:403,data:{extra_data:{reason:'auth_required'}}}).type,'auth_required');
 assert.equal(normalizeStartupError({status:403}).type,'access_denied');
 assert.equal(normalizeStartupError({status:500}).type,'unavailable');
});
test('public home can warm but policy/session gate precedes every rendered route',()=>{
 const app=read('src/App.jsx'),auth=read('src/lib/AuthContext.jsx');
 assert.match(app,/if \(isLoadingPublicSettings \|\| isLoadingAuth\) return <StartupScreen/);
 assert.match(app,/if \(authError\) return <StartupScreen/);
 assert.match(app,/preparePublicHome\(\)/);
 assert.ok(app.indexOf('if (authError) return')<app.indexOf('<Layout currentPageName'));
 assert.match(auth,/const publicSettings=await policy;/);
 assert.match(auth,/const result=await session;/);
 assert.ok(auth.indexOf('const publicSettings=await policy;')<auth.indexOf('setIsAuthenticated(Boolean(result.value?.id))'));
 assert.match(auth,/checkVersion.current\+\+;/);
 assert.match(read('index.html'),/data-testid="zekr-html-startup"/);
});
