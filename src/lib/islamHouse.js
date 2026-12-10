// IslamHouse navigation catalog. Full texts and media remain on original material pages.
// Public developer key documented by the publisher: not a user secret.
const ROOT='https://api3.islamhouse.com/v3/paV29H2gm56kvLP';
const TYPES=new Set(['books','articles','audios','videos','fatwas']);
const languageOK=x=>typeof x==='string'&&/^[a-z]{2,3}$/.test(x);
const idOK=x=>typeof x==='string'&&/^[1-9][0-9]{0,9}$/.test(x);
export function parseIslamHouseItem(data,id,language) {
 if(!idOK(id)||!languageOK(language)||String(data?.id)!==id||
   !TYPES.has(data?.type)||typeof data?.title!=='string'||!data.title.trim())throw new Error('invalid-item');
 return Object.freeze({id,language,type:data.type,title:data.title,source:'IslamHouse.com',
   url:'https://islamhouse.com/'+language+'/'+data.type+'/'+id+'/'});
}
export function islamHouseText(item){return [item.title,'Source: IslamHouse.com',item.url].join('\n\n');}
export function createIslamHouseClient(fetcher=globalThis.fetch){
 async function item(id,language){
  if(!idOK(id)||!languageOK(language))throw new Error('invalid-request');
  const res=await fetcher(ROOT+'/main/get-item/'+id+'/'+language+'/json',{signal:AbortSignal.timeout(12000),redirect:'error',headers:{Accept:'application/json'}});
  if(!res.ok)throw new Error('islamhouse-http-'+res.status);
  return parseIslamHouseItem(await res.json(),id,language);
 }
 return {item};
}
export const islamHouse=createIslamHouseClient();
