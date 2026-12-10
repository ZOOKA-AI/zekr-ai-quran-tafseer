// Keep new progress on the current device, separately for each verified account.
const key=scope=>'zekr:memorization:v2:'+scope;
export function validPlan(value){
 if(!Array.isArray(value))return null;
 const days=new Set(),out=[];
 for(const x of value){
  if(!x||!Number.isSafeInteger(x.day)||x.day<1||days.has(x.day)||typeof x.surah!=='string'||!x.surah.trim()||!Number.isSafeInteger(x.pages)||x.pages<1||x.pages>604||typeof x.completed!=='boolean')continue;
  days.add(x.day);out.push({day:x.day,surah:x.surah,pages:x.pages,completed:x.completed});
 }
 return out;
}
export function readPlan(scope,serverPlan,storage){
 try{const raw=(storage??globalThis.localStorage).getItem(key(scope));if(raw!==null){const v=validPlan(JSON.parse(raw));if(v!==null)return v;}}catch{}
 // Do not infer who owns the previous, unscoped memorization_plan cache.
 return validPlan(serverPlan)??[];
}
export function savePlan(scope,plan,storage){
 try{const valid=validPlan(plan);if(!valid||valid.length!==plan.length)return false;(storage??globalThis.localStorage).setItem(key(scope),JSON.stringify(valid));return true;}catch{return false;}
}

export function memorizationScope(user,isAuthenticated){return isAuthenticated&&typeof user?.id==='string'&&user.id?'account:'+encodeURIComponent(user.id):'guest';}
export function planProgress(plan){const items=validPlan(plan)??[],done=items.filter(x=>x.completed);return {days:items.length,completed:done.length,plannedPages:items.reduce((n,x)=>n+x.pages,0),markedPages:done.reduce((n,x)=>n+x.pages,0)};}
