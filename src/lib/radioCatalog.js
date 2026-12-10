const SOURCE='https://mp3quran.net/api/v3/radios?language=ar';
export function parseRadios(raw){if(!Array.isArray(raw?.radios))throw Error('invalid-catalog');const seen=new Set(),out=[];
 for(const row of raw.radios){if(typeof row?.name!=='string'||!row.name.trim()||/تجريبي|\btest\b|xxxx/i.test(row.name))continue;
 try{const u=new URL(row.url);if(u.protocol!=='https:'||!['qurango.net','www.qurango.net','backup.qurango.net'].includes(u.hostname)||u.username||u.password||u.port||u.hash||!/^\/radio\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname)||seen.has(u.href))continue;seen.add(u.href);out.push({id:u.href,name:row.name,url:u.href});}catch{}
 }return out;}
export async function loadRadios(fetcher=fetch){const r=await fetcher(SOURCE,{signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});if(!r.ok)throw Error('source-unavailable');return parseRadios(await r.json());}

/* These TV feeds are documented separately from the radio catalog by MP3Quran.
 * https://www.mp3quran.net/eng/api (live-tv)
 * Do not infer a live mosque feed from a radio station name. */
const LIVE_SOURCE='https://mp3quran.net/api/v3/live-tv?language=ar';
export const LIVE_CHANNELS=Object.freeze([
 {id:3,name:'المسجد الحرام — مكة المكرمة',channel:'قناة القرآن الكريم',path:'/live/quran/playlist.m3u8',source:'https://www.mp3quran.net/ar/live/3',official:'https://www.youtube.com/channel/UCos52azQNBgW63_9uDJoPDA'},
 {id:4,name:'المسجد النبوي — المدينة المنورة',channel:'قناة السنة النبوية',path:'/live/sunnah/playlist.m3u8',source:'https://www.mp3quran.net/ar/live/4',official:'https://aloula.sba.sa/en/live/sunnatvsa'}
]);
export const OFFICIAL_RADIO_PAGE='https://radioplus.sba.sa/live/4';
export function parseLiveTv(raw){
 if(!Array.isArray(raw?.livetv))throw Error('invalid-live-catalog');
 const result=[];
 for(const channel of LIVE_CHANNELS){
  const row=raw.livetv.find(x=>String(x?.id)===String(channel.id));
  try{
   const u=new URL(row?.url);
   if(u.protocol!=='https:'||u.hostname!=='win.holol.com'||u.username||u.password||u.port||u.hash||u.search||u.pathname!==channel.path)continue;
   result.push({...channel,url:u.href});
  }catch{}
 }
 return result;
}
export async function loadLiveTv(fetcher=fetch){
 const r=await fetcher(LIVE_SOURCE,{signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('live-source-unavailable');
 return parseLiveTv(await r.json());
}
