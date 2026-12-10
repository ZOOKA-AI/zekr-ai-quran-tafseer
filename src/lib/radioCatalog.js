const SOURCE='https://mp3quran.net/api/v3/radios?language=ar';
export function parseRadios(raw){if(!Array.isArray(raw?.radios))throw Error('invalid-catalog');const seen=new Set(),out=[];
 for(const row of raw.radios){if(typeof row?.name!=='string'||!row.name.trim()||/تجريبي|\btest\b|xxxx/i.test(row.name))continue;
 try{const u=new URL(row.url);if(u.protocol!=='https:'||!['qurango.net','www.qurango.net','backup.qurango.net'].includes(u.hostname)||u.username||u.password||u.port||u.hash||!/^\/radio\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname)||seen.has(u.href))continue;seen.add(u.href);out.push({id:u.href,name:row.name,url:u.href});}catch{}
 }return out;}
export async function loadRadios(fetcher=fetch){const r=await fetcher(SOURCE,{signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});if(!r.ok)throw Error('source-unavailable');return parseRadios(await r.json());}
