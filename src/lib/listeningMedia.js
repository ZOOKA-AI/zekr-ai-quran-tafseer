import {recitationURL} from './recitationCatalog.js';
import {VIDEO_PAGE_SIZE,videoPage} from './videoDiscovery.js';
const ROOT='https://api3.islamhouse.com/v3/paV29H2gm56kvLP';
// Publisher catalog paths require a content language and page number.
export function partnerCatalogUrl(type){
 if(!['audios','videos'].includes(type))throw Error('invalid-type');
 return 'https://islamhouse.com/ar/'+type+'/ar/1/';
}
export function publisherCover(input){
 try{const u=new URL(input);return u.protocol==='https:'&&/^d[0-9]+\.islamhouse\.com$/.test(u.hostname)&&!u.username&&!u.password&&!u.port&&!u.hash&&/^\/data\/.+\.(?:jpe?g|png|webp)$/i.test(u.pathname)?u.href:null;}catch{return null;}
}
// Preserve plain publisher text verbatim. Never interpret HTML or invent missing descriptions.
export function originalText(value){
 return typeof value==='string'&&value.trim()&&!/[<>]/.test(value)?value:null;
}
export function publisherMetadata(record){
 const preparedBy=Array.isArray(record?.prepared_by)?[...new Set(record.prepared_by.map(p=>originalText(p?.title)).filter(Boolean))]:[];
 const count=record?.num_attachments;
 const attachmentCount=(typeof count==='number'||(typeof count==='string'&&/^\d+$/.test(count)))&&Number.isSafeInteger(Number(count))&&Number(count)>=0?Number(count):null;
 const description=originalText(record?.description);
 return {description,preparedBy,attachmentCount,hasFormattedDescription:!description&&typeof record?.description==='string'&&!!record.description.trim()};
}
export function partnerMedia(data,type){
 if(!['audios','videos'].includes(type)||!Array.isArray(data?.data))throw Error('invalid-catalog');
 return data.data.filter(x=>x?.type===type&&/^[1-9]\d{0,9}$/.test(String(x.id))&&typeof x.title==='string'&&x.title.trim()).map(x=>({id:String(x.id),title:x.title,type,url:'https://islamhouse.com/ar/'+type+'/'+x.id+'/',source:'IslamHouse.com',cover:publisherCover(x.image),...publisherMetadata(x)}));
}
export async function loadPartnerMedia(type,fetcher=fetch){
 if(!['audios','videos'].includes(type))throw Error('invalid-type');
 const r=await fetcher(ROOT+'/main/'+type+'/ar/ar/1/12/json',{signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('source-unavailable');return partnerMedia(await r.json(),type);
}
export async function loadPartnerVideoPage(page,fetcher=fetch,signal){
 if(!Number.isInteger(page)||page<1||page>10000)throw Error('invalid-page');
 const deadline=AbortSignal.timeout(12000);
 const r=await fetcher(ROOT+'/main/videos/ar/ar/'+page+'/'+VIDEO_PAGE_SIZE+'/json',{signal:signal?AbortSignal.any([signal,deadline]):deadline,headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('source-unavailable');
 const raw=await r.json();
 return videoPage(raw,partnerMedia(raw,'videos'),page);
}
// Only complete publisher recordings; for multi-file material, present every supported file.
export function parseMediaFiles(record,card){
 if(String(record?.id)!==card.id||record.type!==card.type||record.title!==card.title||!Array.isArray(record.attachments))throw Error('item-changed');
 const source=card.url;
 return record.attachments.flatMap((a,i)=>{
  try{const u=new URL(a.url),ext=String(a.extension_type).toUpperCase(),wanted=card.type==='audios'?'MP3':'MP4';
   if(u.protocol!=='https:'||!/^d[0-9]+\.islamhouse\.com$/.test(u.hostname)||u.username||u.password||u.port||u.hash||ext!==wanted||!u.pathname.toLowerCase().endsWith('.'+wanted.toLowerCase()))return [];
   return [{id:'ih:'+card.id+':'+i,title:record.title,subtitle:originalText(a.title)||(record.attachments.length>1?'الملف '+(i+1)+' من '+record.attachments.length:'التسجيل الأصلي'),description:originalText(a.description),duration:originalText(a.duration),url:u.href,source,cover:card.cover??null,provider:'IslamHouse.com',kind:card.type==='audios'?'audio':'video'}];
  }catch{return []}
 });
}
export async function loadMediaDetails(card,fetcher=fetch){
 if(!/^[1-9]\d{0,9}$/.test(card.id)||!['audios','videos'].includes(card.type)||card.url!=='https://islamhouse.com/ar/'+card.type+'/'+card.id+'/')throw Error('invalid-item');
 const r=await fetcher(ROOT+'/main/get-item/'+card.id+'/ar/json',{signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('source-unavailable');const record=await r.json();const files=parseMediaFiles(record,card);return {...publisherMetadata(record),attachmentCount:record.attachments.length,files};
}
export async function loadPartnerVideoItem(id,fetcher=fetch){
 if(typeof id!=='string'||!/^[1-9]\d{0,9}$/.test(id))throw Error('invalid-item');
 const r=await fetcher(ROOT+'/main/get-item/'+id+'/ar/json',{signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('source-unavailable');
 const record=await r.json();if(String(record?.id)!==id||record.type!=='videos')throw Error('item-changed');
 const card=partnerMedia({data:[record]},'videos')[0];if(!card)throw Error('invalid-item');
 const files=parseMediaFiles(record,card);return {card,details:{...publisherMetadata(record),attachmentCount:record.attachments.length,files}};
}
export async function loadMediaFiles(card,fetcher=fetch){return (await loadMediaDetails(card,fetcher)).files;}
export function quranTrack(choice,surah){
 return {id:'q:'+choice.id+':'+surah.number,title:'سورة '+surah.name,subtitle:choice.reciter+' — '+choice.edition,url:recitationURL(choice,surah.number),source:'https://www.mp3quran.net/ar',provider:'MP3Quran.net',kind:'audio',surah:surah.number};
}
export function queueIndex(index,length,delta){if(!Number.isInteger(index)||!Number.isInteger(length)||length<1)return -1;const next=index+delta;return next>=0&&next<length?next:-1;}
