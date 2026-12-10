// Recording identity and coverage are taken from the provider, not guessed from names.
export const RECITATION_CATALOG='https://www.mp3quran.net/api/v3/reciters?language=ar';
function safeBase(raw){
 try{const u=new URL(raw);if(u.protocol!=='https:'||!/(^|\.)mp3quran\.net$/.test(u.hostname)||u.username||u.password||u.port||u.search||u.hash||!u.pathname.endsWith('/'))return null;return u.href;}catch{return null;}
}
export function parseRecitations(data){
 if(!Array.isArray(data?.reciters))throw Error('invalid-catalog');
 const choices=[],seen=new Set();
 for(const r of data.reciters){
  if(!Number.isInteger(r?.id)||typeof r.name!=='string'||!r.name.trim()||!Array.isArray(r.moshaf))continue;
  for(const m of r.moshaf){
   const base=safeBase(m?.server),id=r.id+':'+m?.id;
   if(!base||!Number.isInteger(m?.id)||typeof m.name!=='string'||!m.name.trim()||typeof m.surah_list!=='string'||seen.has(id))continue;
   const surahs=[...new Set(m.surah_list.split(',').map(x=>x.trim()).filter(x=>/^\d{1,3}$/.test(x)).map(Number).filter(x=>x>=1&&x<=114))].sort((a,b)=>a-b);
   if(!surahs.length)continue;seen.add(id);choices.push({id,reciter:r.name,edition:m.name,base,surahs});
  }
 }
 if(!choices.length)throw Error('empty-catalog');return choices;
}
export function recitationURL(choice,surah){
 const base=safeBase(choice?.base);
 if(!base||!Number.isInteger(surah)||surah<1||surah>114||!choice.surahs?.includes(surah))throw Error('recording-unavailable');
 return new URL(String(surah).padStart(3,'0')+'.mp3',base).href;
}
export async function loadRecitations(fetcher=fetch){
 const r=await fetcher(RECITATION_CATALOG,{signal:AbortSignal.timeout(15000),headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('catalog-http-'+r.status);return parseRecitations(await r.json());
}
