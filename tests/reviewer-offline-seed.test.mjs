import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source = await readFile(new URL('../src/lib/localTafsir.js',import.meta.url),'utf8');
const makeResponse = (s,a,title='text') => Response.json({surah:s,ayah:a,text:title});
const ibn='ar-tafsir-ibn-kathir';
const commit='b6d01854b1b2e019e66cdaef6132e25521ee86f2';
let n=0;
function setup({cache={},online={},cdnCache={},manifest}={}) {
  const requests=[];
  globalThis.caches={
    match: async (url,{cacheName}) => {assert.equal(cacheName,'zekr-seed-v1');return cache[url]?.clone()},
    open: async () => ({match: async (url)=>cdnCache[url.split('/tafsir/')[1]]?.clone(),put:async()=>{}}),
  };
  globalThis.fetch=async url=>{
    requests.push(url);
    if(url==='/tafsir-seed/manifest.json' && manifest) return Response.json(manifest);
    if(online[url]) return online[url].clone();
    throw new TypeError('offline');
  };
  return {requests,load:async()=> (await import('data:text/javascript;base64,'+Buffer.from(source+'\n// fresh '+(++n)).toString('base64'))).getTafsir};
}
test('unvisited Yusuf and Juz 30 use exact cached records with no network',async()=>{
  const {load,requests}=setup({cache:{['/tafsir-seed/'+ibn+'/12/1.json']:makeResponse(12,1),['/tafsir-seed/'+ibn+'/114/1.json']:makeResponse(114,1)}});
  const get=await load();
  assert.deepEqual(await get(ibn,12,1),{text:'text',fromAyah:1});
  assert.equal((await get(ibn,114,1)).fromAyah,1);
  assert.deepEqual(requests,[]);
});
test('manifest can establish grouped verse and uses nearest proven record',async()=>{
  const {load,requests}=setup({cache:{['/tafsir-seed/'+ibn+'/12/1.json']:makeResponse(12,1)},manifest:{generatedFrom:commit,sources:[ibn],surahs:[12],files:[ibn+'/12/1.json']}});
  assert.deepEqual(await (await load())(ibn,12,2),{text:'text',fromAyah:1});
  assert.deepEqual(requests,['/tafsir-seed/manifest.json']);
});
test('missing cached seed with exact file listed is not mistaken for a grouped verse',async()=>{
  const {load}=setup({cache:{['/tafsir-seed/'+ibn+'/12/1.json']:makeResponse(12,1)},manifest:{generatedFrom:commit,sources:[ibn],surahs:[12],files:[ibn+'/12/1.json',ibn+'/12/2.json']}});
  await assert.rejects((await load())(ibn,12,2),/offline/);
});
test('unseeded data still reads previously visited CDN cache',async()=>{
  const {load}=setup({cdnCache:{[ibn+'/2/1.json']:makeResponse(2,1)}});
  assert.deepEqual(await (await load())(ibn,2,1),{text:'text',fromAyah:1});
});
test('wrong verse metadata is not used in place of valid prior CDN data',async()=>{
  const {load}=setup({cache:{['/tafsir-seed/'+ibn+'/12/1.json']:makeResponse(12,2,'wrong')},cdnCache:{[ibn+'/12/1.json']:makeResponse(12,1,'right')}});
  assert.deepEqual(await (await load())(ibn,12,1),{text:'right',fromAyah:1});
});
