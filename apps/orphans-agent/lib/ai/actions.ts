import 'server-only';
import {actionInput,bookingInput,SCOPE,type Action,type Card} from '../contracts';
import {fail,type Context} from '../server';
import {z} from 'zod';
export async function availability(ctx:Context,input:z.infer<typeof bookingInput>){
 const {data:slot,error}=await ctx.db.from('orphans_agent_slots').select('id,service_id,starts_at,ends_at,active').eq('id',input.slotId).eq('active',true).gt('starts_at',new Date().toISOString()).maybeSingle();if(error||!slot)throw fail(409,'الموعد غير متاح.');
 if(input.bookingId){const {data,error:e}=await ctx.db.from('orphans_agent_bookings').select('id,status,revision').eq('user_id',ctx.userId).eq('id',input.bookingId).eq('status','scheduled').maybeSingle();if(e||!data)throw fail(404,'الطلب غير متاح.');return {slot,revision:data.revision as number};}
 return {slot,revision:null};
}
export async function propose(ctx:Context,action:Action):Promise<Card>{
 await ctx.verify();const checked=actionInput.parse(action);
 let description:unknown,revision:number|null=null;
 if(checked.kind==='booking'){const a=await availability(ctx,checked.input);revision=a.revision;description={slotId:a.slot.id,startsAt:a.slot.starts_at,endsAt:a.slot.ends_at,bookingId:checked.input.bookingId||null};}
 else{if(!process.env.ORPHANS_N8N_WEBHOOK_URL)throw fail(503,'الإشعارات الخارجية غير مفعلة.');const {data,error}=await ctx.db.from('orphans_agent_bookings').select('id,status').eq('id',checked.input.bookingId).eq('user_id',ctx.userId).maybeSingle();if(error||!data)throw fail(404,'الطلب غير متاح.');description={event:checked.input.workflowEvent,bookingId:data.id};}
 const expires=new Date(Date.now()+10*60000).toISOString();
 const {data,error}=await ctx.write.from('orphans_agent_actions').insert({user_id:ctx.userId,session_id:ctx.sessionId,route_scope:SCOPE,action:checked,expected_revision:revision,expires_at:expires}).select('id').single();if(error||!data)throw fail();
 return {kind:'confirmation',title:checked.kind==='booking'?'تأكيد طلب الموعد':'تأكيد الإشعار الخارجي',data:{actionId:data.id,description,expiresAt:expires}};
}
function webhookConfig(){const raw=process.env.ORPHANS_N8N_WEBHOOK_URL,host=process.env.ORPHANS_N8N_ALLOWED_HOST,secret=process.env.ORPHANS_N8N_WEBHOOK_SECRET;if(!raw||!host||!secret)throw fail(503,'الإشعارات غير مفعلة.');const url=new URL(raw);if(url.protocol!=='https:'||url.hostname!==host||url.username||url.password||url.port||url.search||url.hash||!url.pathname.startsWith('/webhook/'))throw fail(503,'الإشعارات غير مفعلة.');return {url,secret};}
export async function decide(ctx:Context,id:string,decision:'confirm'|'cancel'){
 await ctx.verify();
 // Atomic claim: no model, client-supplied payload or confirmation flag can alter the stored action.
 const {data:row,error}=await ctx.write.from('orphans_agent_actions').update({status:decision==='cancel'?'cancelled':'executing'}).eq('id',id).eq('user_id',ctx.userId).eq('route_scope',SCOPE).eq('status','pending').gt('expires_at',new Date().toISOString()).select('id,action,expected_revision,session_id').maybeSingle();
 if(error||!row)throw fail(409,'انتهت صلاحية التأكيد أو سبق استخدامه.');
 if(decision==='cancel')return {status:'cancelled',message:'تم إلغاء الإجراء.'};
 let status='failed',message='تعذر إتمام الإجراء.';
 try{
 const action=actionInput.parse(row.action);await ctx.verify();
 if(action.kind==='booking'){
  const {data,error}=await ctx.write.rpc('orphans_agent_book',{p_user:ctx.userId,p_slot:action.input.slotId,p_booking:action.input.bookingId||null,p_revision:row.expected_revision,p_action:row.id});
  if(error||!data){message='الموعد لم يعد متاحًا أو تغير الطلب. أعد التحقق.';}else{status='completed';message='تم حفظ الموعد المؤكد.';}
 }else{
  const {url,secret}=webhookConfig();const {data,error}=await ctx.db.from('orphans_agent_bookings').select('id,status').eq('id',action.input.bookingId).eq('user_id',ctx.userId).maybeSingle();if(error||!data)throw fail(404);
  // Only opaque IDs and an allowlisted event; no child, guardian or financial details.
  const r=await fetch(url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret,'Idempotency-Key':row.id},body:JSON.stringify({userId:ctx.userId,route:SCOPE,event:action.input.workflowEvent,bookingId:data.id,actionId:row.id})});
  if(r.ok){status='completed';message='تم قبول الطلب لدى خدمة الإشعارات، دون تأكيد التسليم النهائي.';}else{status='unknown';message='تعذر تأكيد الاستلام. لا يُعاد الإرسال تلقائيًا.';}
 }
 }catch{status='unknown';message='تعذر تأكيد النتيجة. لا يُعاد التنفيذ تلقائيًا.';}
 const update=await ctx.write.from('orphans_agent_actions').update({status}).eq('id',row.id).eq('user_id',ctx.userId).eq('status','executing');
 if(update.error)return {status:'unknown',message:'تعذر تأكيد الحالة النهائية. لا تعِد التنفيذ تلقائيًا.'};
 return {status,message};
}
