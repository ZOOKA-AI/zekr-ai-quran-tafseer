import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tafsirSnapshot,DATA_COMMIT} from '../src/lib/localTafsir.js';
import {saveSnapshot,listSnapshots,removeSnapshot,validateSnapshot} from '../public/offline-store.js';
const db=()=>{const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}};
const slug='ar-tafsir-ibn-kathir';
const original='  نص أصلي\n[[حاشية المحقق]]\n ';
const make=()=>tafsirSnapshot(slug,12,2,{text:original,fromAyah:1},'2026-12-10T00:00:00Z');
test('independent tafsir snapshot keeps text and footnotes exactly, including grouped verse attribution',()=>{
 const s=make(),storage=db();
 assert.equal(s.text.slice(0,original.length),original);
 assert.equal(s.version,DATA_COMMIT);
 assert.equal(s.ref.fromAyah,1);
 assert.match(s.url,/\/12\/1\.json$/);
 assert.equal(s.id,'tafsir:'+slug+':12:2');
 saveSnapshot(s,storage);assert.deepEqual(listSnapshots(storage),[s]);
 removeSnapshot(s.id,storage);assert.deepEqual(listSnapshots(storage),[]);
});
test('tafsir snapshots reject a wrong source, verse, or missing attribution',()=>{
 const s=make();
 for(const v of [{...s,url:'https://example.com/'},{...s,url:s.url.replace('/12/1.json','/12/2.json')},{...s,ref:{...s.ref,fromAyah:3}},{...s,text:original},{...s,version:'unknown'}])assert.throws(()=>validateSnapshot(v));
 assert.throws(()=>tafsirSnapshot('unknown',1,1,{text:original,fromAyah:1}));
});
test('tafsir save UI and offline reader use the same validation and scoped cache',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 assert.match(read('src/components/tafsir/AskAboutVerse.jsx'),/SaveTafsirSnapshot/);
 assert.match(read('src/components/quran/OfflineLibraryControls.jsx'),/zekr-offline-reader-v2/);
 assert.match(read('public/offline-library-sw.js'),/zekr-offline-reader-v2/);
 assert.equal(read('src/lib/offlineStore.js'),read('public/offline-store.js'));
});
