import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadArabicSurah,parseArabicSurah} from '../src/lib/publicSurah.js';

const fixture = () => ({result:Array.from({length:7},(_,i)=>({sura:'1',aya:String(i+1),arabic_text:' نصّ fixture '+i+'  ',translation:'not rendered'}))});

test('public reader loads all numbered verses and does not edit source strings',async()=>{
 const data=fixture();
 const rows=await loadArabicSurah(1,{fetcher:async (url,options)=>{
   assert.equal(url,'https://quranenc.com/api/v1/translation/sura/english_saheeh/1');
   assert.equal(options.credentials,'omit');
   return new Response(JSON.stringify(data));
 }});
 assert.equal(rows.length,7);
 assert.equal(rows[0].arabic_text,data.result[0].arabic_text);
 assert.equal(rows[6].verse_number,7);
 assert.equal(rows[0].arabic_source_url,'https://quranenc.com/api/v1/translation/sura/english_saheeh/1');
 assert.equal(Object.hasOwn(rows[0],'translation'),false);
});
test('public reader refuses incomplete, duplicate, out-of-order, off-surah or empty payloads',()=>{
 const edits=[d=>d.result.pop(),d=>d.result[1].aya='1',d=>d.result.reverse(),d=>d.result[0].sura='2',d=>d.result[0].arabic_text='  '];
 for(const edit of edits){const data=fixture();edit(data);assert.throws(()=>parseArabicSurah(data,1));}
 assert.throws(()=>parseArabicSurah(fixture(),115));
});
test('upstream failure never returns invented or partial verses',async()=>{
 await assert.rejects(loadArabicSurah(1,{fetcher:async()=>new Response(null,{status:503})}),/publisher-http-503/);
});
