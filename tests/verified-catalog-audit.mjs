import assert from 'node:assert/strict';
import {loadPartnerVideoPage,loadMediaDetails,partnerCatalogUrl} from '../src/lib/listeningMedia.js';
import {loadRadios} from '../src/lib/radioCatalog.js';
const index=new Map();let page=1,requests=0,duplicates=0,total=null;
while(page&&requests<50){
 const current=await loadPartnerVideoPage(page);requests++;total??=current.total;
 for(const c of current.items){if(index.has(c.id))duplicates++;else index.set(c.id,c);}
 page=current.nextPage;
 if(page)await new Promise(resolve=>setTimeout(resolve,350));
}
const all=[...index.values()];
assert.ok(all.length>0,'publisher returned no video materials');
assert.equal(page,undefined,'catalog exceeds bounded audit');
assert.ok(all.every(c=>c.title&&c.url==='https://islamhouse.com/ar/videos/'+c.id+'/'));
console.log('CATALOG '+JSON.stringify({pages:requests,reportedTotal:total,unique:all.length,duplicates,plainDescriptions:all.filter(c=>c.description).length,formattedDescriptionLinkOnly:all.filter(c=>c.hasFormattedDescription).length,missingDescription:all.filter(c=>!c.description&&!c.hasFormattedDescription).length,preparedNames:all.filter(c=>c.preparedBy.length).length,originalCover:all.filter(c=>c.cover).length}));
const examples=[all.find(c=>c.title.includes('صفة الصلاة')),all.find(c=>c.description&&c.preparedBy.length),all[all.length-1]].filter(Boolean);
for(const c of [...new Map(examples.map(c=>[c.id,c])).values()]){const d=await loadMediaDetails(c);assert.ok(Array.isArray(d.files));console.log('DETAIL '+JSON.stringify({id:c.id,originalTitle:true,descriptionPresent:!!d.description,files:d.files.length,attachments:d.attachmentCount}));}
const radio=await loadRadios();assert.ok(radio.length>0);assert.equal(new Set(radio.map(x=>x.url)).size,radio.length);console.log('RADIO '+JSON.stringify({verifiedCatalogStations:radio.length}));
console.log('PASS publisher catalog and representative source details; media files not bulk downloaded');
