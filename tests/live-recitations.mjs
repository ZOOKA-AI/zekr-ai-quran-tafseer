import {loadRecitations,recitationURL} from '../src/lib/recitationCatalog.js';import assert from 'node:assert/strict';
const choices=await loadRecitations();
for(const [name,n] of [['العفاسي',5],['الحصري',1],['المنشاوي',114]]){
 const x=choices.find(x=>x.reciter.includes(name)&&x.edition==='حفص عن عاصم - مرتل'&&x.surahs.includes(n));assert.ok(x,name);
 const r=await fetch(recitationURL(x,n),{headers:{Range:'bytes=0-1023'},signal:AbortSignal.timeout(15000)});
 assert.ok(r.status===206||r.status===200);assert.match(r.headers.get('content-type')||'',/^audio\//);await r.body?.cancel();console.log('PASS '+x.reciter+' / '+n+' / '+r.status);
}
