import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {saveSnapshot,listSnapshots,removeSnapshot,STORAGE_KEY} from '../public/offline-store.js';
function storage(){let m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}}
const url='https://quranenc.com/api/v1/translation/aya/english_saheeh/1/1';
const item={id:'quran:english_saheeh:1:1',kind:'quran',source:'QuranEnc.com',title:'English',version:'1.1.2',url,text:'Original text\nSource: QuranEnc.com\nEnglish\nVersion: 1.1.2\n'+url,savedAt:'2026-12-10T00:00:00Z',ref:{key:'english_saheeh',surah:1,ayah:1}};
test('explicit snapshots retain exact text and replace only the selected record',()=>{const db=storage();saveSnapshot(item,db);assert.deepEqual(listSnapshots(db),[item]);assert.throws(()=>saveSnapshot({...item,url:'https://example.org'},db));assert.equal(listSnapshots(db)[0].text,item.text);const fresh={...item,text:item.text+'\nfootnote'};saveSnapshot(fresh,db);assert.equal(listSnapshots(db)[0].text,fresh.text);removeSnapshot(item.id,db);assert.equal(listSnapshots(db).length,0);});
test('invalid data is rejected and oversized snapshots do not overwrite stored text',()=>{const db=storage();saveSnapshot(item,db);assert.throws(()=>saveSnapshot({...item,text:item.text+'x'.repeat(2*1024*1024)},db));assert.equal(listSnapshots(db)[0].text,item.text);assert.throws(()=>saveSnapshot({...item,text:'no attribution'},db));});
test('service worker only handles exact public reader assets',()=>{const sw=readFileSync(new URL('../public/offline-library-sw.js',import.meta.url),'utf8');assert.match(sw,/!FILES\.includes\(u\.pathname\)/);assert.match(sw,/request\.method!=='GET'/);assert.doesNotMatch(sw,/\/api\/|index\.html|localStorage|authorization/i);const reader=readFileSync(new URL('../public/offline-library.js',import.meta.url),'utf8');assert.doesNotMatch(reader,/innerHTML/);});

test('standalone reader and application share identical storage validation',()=>{assert.equal(readFileSync(new URL('../src/lib/offlineStore.js',import.meta.url),'utf8'),readFileSync(new URL('../public/offline-store.js',import.meta.url),'utf8'));});
