import test from 'node:test';
import assert from 'node:assert/strict';
import {parseHadith,hadithText,createHadithClient} from '../src/lib/hadeethEnc.js';
const fixture={id:'123',title:' exact title ',hadeeth:' exact matn\n',explanation:' full explanation ',attribution:'source',grade:'grade',hints:[' hint '],words_meanings:[{word:' word ',meaning:' meaning '}],reference:' references ',translations:['ar','en']};
test('verbatim fields and attribution',()=>{const v=parseHadith(fixture,'ar','123');assert.deepEqual(v.record,fixture);assert.ok(hadithText(v).includes(fixture.hadeeth));assert.ok(hadithText(v).includes(fixture.reference));assert.ok(hadithText(v).includes('Source: HadeethEnc.com'));assert.ok(hadithText(v).includes(v.url));});
test('reject wrong id, unsupported language and incomplete record',()=>{assert.throws(()=>parseHadith(fixture,'ar','124'));assert.throws(()=>parseHadith(fixture,'fr','123'));assert.throws(()=>parseHadith({...fixture,explanation:''},'ar','123'));assert.throws(()=>parseHadith({...fixture,hints:[{}]},'ar','123'));});
test('request validation before network',async()=>{let calls=0;const c=createHadithClient(async()=>{calls++;return {ok:true,json:async()=>fixture};});await assert.rejects(c.hadith('ar','../123'));assert.equal(calls,0);assert.equal((await c.hadith('ar','123')).record.hadeeth,fixture.hadeeth);assert.equal(calls,1);});
