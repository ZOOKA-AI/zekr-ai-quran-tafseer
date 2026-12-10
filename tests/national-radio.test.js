import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NATIONAL_RADIO,RECORDED_PROGRAMMES,nationalRadioFor} from '../src/lib/nationalRadio.js';
test('country radio links point to the verified broadcaster, not raw media or recordings',()=>{
 assert.equal(nationalRadioFor('all').length,3);
 const urls={sa:'https://radioplus.sba.sa/live/4',eg:'https://misrquran.gov.eg/home',ae:NATIONAL_RADIO.find(s=>s.country==='ae').url};
 for(const c of ['sa','eg','ae']){
  assert.equal(nationalRadioFor(c).length,1);
  const item=nationalRadioFor(c)[0],u=new URL(item.url);
  assert.equal(item.url,urls[c]);
  assert.equal(u.protocol,'https:');
  assert.equal(u.username+u.password,'');
 }
 assert.equal(new URL(urls.ae).hostname,'www.admn.ae');
 assert.equal(nationalRadioFor('ae')[0].method,'app');
 assert.equal(nationalRadioFor('unsupported').length,0);
});
test('archival items stay in the broadcaster archive and never become live radio links',()=>{
 assert.equal(RECORDED_PROGRAMMES.length,5);
 assert.equal(new Set(RECORDED_PROGRAMMES.map(x=>x.url)).size,5);
 for(const a of RECORDED_PROGRAMMES){const u=new URL(a.url);assert.equal(u.hostname,'misrquran.gov.eg');assert.match(u.pathname,/^\/(audio-details|programmes\/details)\//);assert.ok(!('country' in a));}
 const ui=readFileSync(new URL('../src/components/listening/OfficialRadioDirectory.jsx',import.meta.url),'utf8');
 assert.match(ui,/ليست بثًا مباشرًا/);
 assert.doesNotMatch(ui,/<(?:audio|video|iframe)\b/);
});
