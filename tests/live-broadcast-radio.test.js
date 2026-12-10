import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseLiveTv,loadLiveTv,LIVE_CHANNELS,OFFICIAL_RADIO_PAGE} from '../src/lib/radioCatalog.js';

const quran='https://win.holol.com/live/quran/playlist.m3u8';
const sunnah='https://win.holol.com/live/sunnah/playlist.m3u8';
test('live television accepts documented channel and source pairs only',()=>{
 const channels=parseLiveTv({livetv:[{id:3,url:quran},{id:4,url:sunnah}]});
 assert.deepEqual(channels.map(x=>[x.id,x.url]),[[3,quran],[4,sunnah]]);
 assert.equal(channels[0].source,'https://www.mp3quran.net/ar/live/3');
 assert.equal(channels[1].source,'https://www.mp3quran.net/ar/live/4');
 assert.equal(OFFICIAL_RADIO_PAGE,'https://radioplus.sba.sa/live/4');
});
test('does not relabel a mismatched or unknown channel as a mosque broadcast',()=>{
 for(const url of [sunnah,'http://win.holol.com/live/quran/playlist.m3u8','https://example.com/live/quran/playlist.m3u8',quran+'?x=1','https://win.holol.com.evil.example/live/quran/playlist.m3u8']){
  assert.equal(parseLiveTv({livetv:[{id:3,url}]}).length,0);
 }
 assert.equal(parseLiveTv({livetv:[{id:7,url:quran}]}).length,0);
 assert.throws(()=>parseLiveTv({radios:[]}),/invalid-live-catalog/);
 assert.equal(LIVE_CHANNELS.length,2);
});
test('live catalog uses the separate documented API and reports source errors',async()=>{
 let called;
 const channels=await loadLiveTv(async(url,options)=>{called=url;assert.equal(options.headers.Accept,'application/json');return {ok:true,json:async()=>({livetv:[{id:3,url:quran}]})};});
 assert.equal(called,'https://mp3quran.net/api/v3/live-tv?language=ar');
 assert.equal(channels.length,1);
 await assert.rejects(()=>loadLiveTv(async()=>({ok:false})),/live-source-unavailable/);
});
test('route does not own radio audio; shared layout keeps one player across navigation',()=>{
 const page=readFileSync(new URL('../src/pages/Radio.jsx',import.meta.url),'utf8');
 const layout=readFileSync(new URL('../src/Layout.jsx',import.meta.url),'utf8');
 assert.match(layout,/<RadioProvider>[\s\S]*<main id="main-content"[^>]*>\{children\}<\/main>[\s\S]*<\/RadioProvider>/);
 assert.equal((page.match(/data-testid="official-radio-player"/g)||[]).length,1);
 assert.match(page,/export function RadioProvider/);
 assert.doesNotMatch(page.slice(page.indexOf('export default function RadioPage')),/<audio/);
 assert.doesNotMatch(page,/official-live-tv-player|<video/);
 const videos=readFileSync(new URL('../src/pages/Videos.jsx',import.meta.url),'utf8');
 assert.match(videos,/showLive&&[\s\S]*<OfficialLivePanel\/>/);
 const tv=readFileSync(new URL('../src/components/listening/OfficialLivePanel.jsx',import.meta.url),'utf8');
 assert.match(tv,/data-testid="official-live-tv"/);
 assert.doesNotMatch(tv,/<(?:video|iframe)\b/);
 assert.match(tv,/href=\{c\.official\}/);
 assert.match(tv,/href=\{c\.source\}/);
 assert.doesNotMatch(page+tv,/<(?:audio|video)[^>]*autoPlay/);
});
