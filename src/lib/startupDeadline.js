// A bounded request is not a successful authentication check. Late responses are ignored.
export const STARTUP_DEADLINE_MS=8000;
export function withStartupDeadline(operation,ms=STARTUP_DEADLINE_MS){
 const controller=new AbortController();
 let timer;
 const request=Promise.resolve().then(()=>operation(controller.signal));
 const limit=new Promise((_,reject)=>{timer=setTimeout(()=>{const e=new Error('startup-timeout');e.code='STARTUP_TIMEOUT';reject(e);controller.abort();},ms);});
 return Promise.race([request,limit]).finally(()=>clearTimeout(timer));
}
export function normalizeStartupError(error){
 const status=error?.status??error?.response?.status;
 const reason=error?.data?.extra_data?.reason??error?.response?.data?.extra_data?.reason;
 if(status===403&&reason==='user_not_registered')return {type:'user_not_registered'};
 if(status===401||(status===403&&reason==='auth_required'))return {type:'auth_required'};
 if(status===403)return {type:'access_denied'};
 return {type:error?.code==='STARTUP_TIMEOUT'?'timeout':'unavailable'};
}
