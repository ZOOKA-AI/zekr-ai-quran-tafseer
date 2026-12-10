import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPartnerVideoPage,parseMediaFiles,publisherCover} from '../src/lib/listeningMedia.js';
import {mergeVideoPages,findVideos,videoShelves} from '../src/lib/videoDiscovery.js';
const v=(id,title='التفسير',type='videos')=>({id,title,type});
test('loads 24 per request and keeps the original title and publisher',async()=>{
 const raw=Array.from({length:24},(_,i)=>v(i+1,'آياتُ القرآنِ'));
 const page=await loadPartnerVideoPage(2,async(url,opts)=>{assert.match(url,/\/main\/videos\/ar\/ar\/2\/24\/json$/);assert.equal(opts.headers.Accept,'application/json');return {ok:true,json:async()=>({data:raw})};});
 assert.equal(page.nextPage,3);assert.equal(page.items.length,24);assert.equal(page.items[0].title,'آياتُ القرآنِ');assert.equal(page.items[0].url,'https://islamhouse.com/ar/videos/1/');
});
test('filters wrong media without ending pagination early',async()=>{
 const data=Array.from({length:24},(_,i)=>v(i+1,'test',i<5?'audios':'videos'));
 const page=await loadPartnerVideoPage(1,async()=>({ok:true,json:async()=>({data})}));
 assert.equal(page.items.length,19);assert.equal(page.nextPage,2);
});
test('stops at a short or empty publisher page',async()=>{
 for(const data of [[],[v(100)]]){
 const page=await loadPartnerVideoPage(3,async()=>({ok:true,json:async()=>({data})}));assert.equal(page.nextPage,undefined);}
});
test('does not send invalid page requests and surfaces provider errors',async()=>{
 await assert.rejects(loadPartnerVideoPage(0,()=>assert.fail('fetch')),/invalid-page/);
 await assert.rejects(loadPartnerVideoPage(1,async()=>({ok:false})),/source-unavailable/);
 await assert.rejects(loadPartnerVideoPage(1,async()=>({ok:true,json:async()=>({oops:[]})})),/invalid-catalog/);
});
test('deduplicates 72 rows from three pages in order',()=>{
 const range=(base)=>Array.from({length:24},(_,i)=>v(base+i));
 const library=mergeVideoPages([{items:range(1)},{items:range(25)},{items:range(49)}]);
 assert.equal(library.length,72);
 assert.equal(mergeVideoPages([{items:[v(1,'first')]},{items:[v(1,'duplicate'),v(2)]}])[0].title,'first');
});
test('search normalizes Arabic accents, punctuation and word order without modifying titles',()=>{
 const item=v('1','القرآنُ الكريمُ: تفسِير آية');
 assert.deepEqual(findVideos([item,v('2','حديث')],'آيه تفسير'),[]);assert.deepEqual(findVideos([item,v('2','حديث')],'اية، تفسير'),[item]);assert.match(item.title,/القرآنُ/);
});
test('uses one shelf per card and keeps publisher wording',()=>{
 const cards=[v('1','تَفسير القرآن'),v('2','صلاة الجمعة'),v('3','السيرة'),v('4','أخلاق')];
 assert.deepEqual(videoShelves(cards).map(r=>r.key),['quran','prayer','seerah','lessons']);assert.equal(videoShelves(cards).flatMap(r=>r.items).length,4);
});
test('unchanged media allowlist excludes off-source and preserves full recordings',()=>{
 const card={...v('9','العنوان'),url:'https://islamhouse.com/ar/videos/9/'};
 const record={...card,attachments:[{url:'https://d1.islamhouse.com/data/original.mp4',extension_type:'mp4'},{url:'https://outside.invalid/copy.mp4',extension_type:'mp4'}]};
 const parts=parseMediaFiles(record,card);assert.equal(parts.length,1);assert.equal(parts[0].source,card.url);
});
test('exposes provider total and follows numbered page bounds, not remote links',async()=>{
 const page=await loadPartnerVideoPage(4,async()=>({ok:true,json:async()=>({data:[v(100)],links:{total_items:'97',pages_number:'5',next:'https://outside.invalid'}})}));
 assert.equal(page.total,97);assert.equal(page.nextPage,5);
 const final=await loadPartnerVideoPage(5,async()=>({ok:true,json:async()=>({data:[v(101)],links:{total_items:97,pages_number:5}})}));
 assert.equal(final.nextPage,undefined);
});
test('only renders HTTPS publisher images and rejects alternate hosts and formats',()=>{
 assert.equal(publisherCover('https://d1.islamhouse.com/data/ar/a.jpg'),'https://d1.islamhouse.com/data/ar/a.jpg');
 for(const url of ['https://example.org/data/a.jpg','http://d1.islamhouse.com/data/a.jpg','https://d1.islamhouse.com/data/a.svg','https://example.org@d1.islamhouse.com/data/a.jpg'])assert.equal(publisherCover(url),null);
});
