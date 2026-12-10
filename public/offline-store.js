// Only explicit public partner snapshots, never account data or tokens.
export const STORAGE_KEY='zekr-public-partner-library-v1';
const MAX_ITEMS=100, MAX_BYTES=2*1024*1024;
const SPECS={quran:{source:'QuranEnc.com',host:'quranenc.com'},hadith:{source:'HadeethEnc.com',host:'hadeethenc.com'},islamhouse:{source:'IslamHouse.com',host:'islamhouse.com'}};
const keyOK=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
const idOK=x=>typeof x==='string'&&/^[1-9][0-9]{0,9}$/.test(x);
export function validateSnapshot(v){
 const spec=SPECS[v?.kind];if(!spec||v.source!==spec.source||typeof v.text!=='string'||!v.text.trim()||typeof v.title!=='string'||!v.title.trim()||typeof v.savedAt!=='string'||!Number.isFinite(Date.parse(v.savedAt)))throw Error('invalid-snapshot');
 const u=new URL(v.url);if(u.protocol!=='https:'||u.hostname!==spec.host||u.username||u.password||u.port)throw Error('invalid-source');
 const a=v.ref||{};let id;
 if(v.kind==='quran'){
 if(!keyOK(a.key)||!Number.isInteger(a.surah)||a.surah<1||a.surah>114||!Number.isInteger(a.ayah)||a.ayah<1||a.ayah>286||typeof v.version!=='string'||!v.version.trim())throw Error('invalid-verse');
 id='quran:'+a.key+':'+a.surah+':'+a.ayah;
 if(u.pathname!=='/api/v1/translation/aya/'+a.key+'/'+a.surah+'/'+a.ayah)throw Error('wrong-url');
 }else{
 if(!keyOK(a.language)||!idOK(a.id))throw Error('invalid-ref');
 id=v.kind+':'+a.language+':'+a.id;
 if(v.kind==='hadith'&&u.pathname!=='/'+a.language+'/browse/hadith/'+a.id)throw Error('wrong-url');
 if(v.kind==='islamhouse'&&!new RegExp('^/'+a.language+'/(books|articles|audios|videos|fatwas)/'+a.id+'/$').test(u.pathname))throw Error('wrong-url');
 }
 if(v.id!==id||!v.text.includes('Source: '+spec.source)||!v.text.includes(v.url))throw Error('missing-attribution');
 if(v.kind==='quran'&&(!v.text.includes('Version: '+v.version)||!v.text.includes(v.title)))throw Error('missing-version');
 return {id,kind:v.kind,source:v.source,title:v.title,url:v.url,version:v.kind==='quran'?v.version:null,text:v.text,savedAt:v.savedAt,ref:v.kind==='quran'?{key:a.key,surah:a.surah,ayah:a.ayah}:{id:a.id,language:a.language}};
}
export function listSnapshots(storage=localStorage){
 const raw=storage.getItem(STORAGE_KEY);if(!raw)return [];
 if(raw.length>MAX_BYTES)throw Error('library-too-large');
 const data=JSON.parse(raw);if(!Array.isArray(data)||data.length>MAX_ITEMS)throw Error('invalid-library');
 return data.map(validateSnapshot);
}
export function saveSnapshot(snapshot,storage=localStorage){
 const v=validateSnapshot(snapshot);
 const list=[v,...listSnapshots(storage).filter(x=>x.id!==v.id)];
 if(list.length>MAX_ITEMS)throw Error('library-full');
 const raw=JSON.stringify(list);if(new TextEncoder().encode(raw).length>MAX_BYTES)throw Error('library-full');
 storage.setItem(STORAGE_KEY,raw);return v;
}
export function removeSnapshot(id,storage=localStorage){
 storage.setItem(STORAGE_KEY,JSON.stringify(listSnapshots(storage).filter(x=>x.id!==id)));
}
