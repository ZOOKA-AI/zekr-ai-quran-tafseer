// Explicit device-local saves only; no account, analytics, or automatic history.
const KEY='zekr:video-saved:v1',MAX=50;
const validId=id=>typeof id==='string'&&/^[1-9]\d{0,9}$/.test(id);
const text=x=>typeof x==='string'&&x.trim()&&x.length<=1000;
function validUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&/^d[0-9]+\.islamhouse\.com$/.test(u.hostname)&&!u.username&&!u.password&&!u.port&&!u.hash&&u.pathname.toLowerCase().endsWith('.mp4');}catch{return false;}}
export function cleanVideoLocal(raw){
 const favorites=[],positions=[],ids=new Set(),keys=new Set();
 if(Array.isArray(raw?.favorites))for(const x of raw.favorites){if(!validId(x?.id)||!text(x?.title)||ids.has(x.id))continue;ids.add(x.id);favorites.push({id:x.id,title:x.title});if(favorites.length===MAX)break;}
 if(Array.isArray(raw?.positions))for(const x of raw.positions){if(!validId(x?.id)||!validUrl(x?.url)||!Number.isFinite(x?.seconds)||x.seconds<1||x.seconds>604800)continue;const key=x.id+'|'+x.url;if(keys.has(key))continue;keys.add(key);positions.push({id:x.id,url:x.url,seconds:x.seconds});if(positions.length===MAX)break;}
 return {favorites,positions};
}
export function readVideoLocal(storage){try{return cleanVideoLocal(JSON.parse((storage??globalThis.localStorage).getItem(KEY)||'null'));}catch{return cleanVideoLocal(null);}}
export function writeVideoLocal(value,storage){try{(storage??globalThis.localStorage).setItem(KEY,JSON.stringify(cleanVideoLocal(value)));return true;}catch{return false;}}
export function toggleFavorite(saved,card){const current=cleanVideoLocal(saved),exists=current.favorites.some(x=>x.id===card.id);return cleanVideoLocal({...current,favorites:exists?current.favorites.filter(x=>x.id!==card.id):[{id:card.id,title:card.title},...current.favorites]});}
export function saveVideoPosition(saved,card,file,seconds){if(!validId(card?.id)||!validUrl(file?.url)||!Number.isFinite(seconds)||seconds<1||seconds>604800)return null;const current=cleanVideoLocal(saved);return cleanVideoLocal({...current,positions:[{id:card.id,url:file.url,seconds},...current.positions.filter(x=>x.id!==card.id||x.url!==file.url)]});}
export function savedPosition(saved,card,file){return saved.positions.find(x=>x.id===card.id&&x.url===file.url)?.seconds??0;}
