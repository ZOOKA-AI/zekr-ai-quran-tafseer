import 'server-only';
import {tool} from 'ai';
import {z} from 'zod';
import {queryInput,bookingInput,workflowInput,sourceInput,summaryInput,type Card,type Event} from '../../contracts';
import {type Context,saveMessage} from '../../server';
import {propose} from '../actions';
import {retrieve} from '../verified';
const queries={bookings:{table:'orphans_agent_bookings',columns:'id,slot_id,status,created_at'},orders:{table:'orphans_agent_orders',columns:'id,status,created_at'},invoices:{table:'orphans_agent_invoices',columns:'id,status,currency,amount_minor,created_at'},services:{table:'orphans_agent_services',columns:'id,title,description,active'}} as const;
export function createPlatformTools(ctx:Context,emit:(event:Event)=>void){
 let calls=0;
 function wrap<T>(label:string,fn:(v:T)=>Promise<Card>){return async(v:T)=>{const id=crypto.randomUUID();if(++calls>5)return {ok:false,message:'تم بلوغ حد الخطوات.'};emit({type:'status',id,label,active:true});try{await ctx.verify();const card=await fn(v);await saveMessage(ctx,ctx.sessionId!,'tool',{kind:card.kind,title:card.title,status:'success',...(card.kind==='confirmation'?{actionId:(card.data as {actionId:string}).actionId}:{})});emit({type:'card',card});return {ok:true,kind:card.kind,message:card.kind==='confirmation'?'انتظر تأكيد المستخدم.':'تم عرض النتيجة الموثقة في بطاقة منفصلة.'};}catch{await saveMessage(ctx,ctx.sessionId!,'tool',{status:'failed',label}).catch(()=>{});return {ok:false,message:'تعذر إتمام الخطوة.'};}finally{emit({type:'status',id,label,active:false});}}}
 return {
 query_supabase_records:tool({description:'اعرض سجلات صاحب الحساب فقط؛ الخدمات دليل عام. لا ترسل محتويات السجلات للنموذج.',inputSchema:queryInput,execute:wrap('جارٍ التحقق من البيانات…',async(v:z.infer<typeof queryInput>)=>{const spec=queries[v.table];let q=ctx.db.from(spec.table).select(spec.columns).limit(v.limit);if(v.table==='services')q=q.eq('active',true);else{q=q.eq('user_id',ctx.userId);if(v.status)q=q.eq('status',v.status);}const {data,error}=await q;if(error)throw Error('records');return {kind:'records',title:'نتائج الحساب',data:{table:v.table,records:data||[]}};})}),
 create_or_update_booking:tool({description:'جهز موعدًا أو تعديله من معرف موعد متاح. التنفيذ يحتاج تأكيدًا مستقلًا.',inputSchema:bookingInput,execute:wrap('جارٍ تجهيز الموعد…',v=>propose(ctx,{kind:'booking',input:v}))}),
 trigger_n8n_workflow:tool({description:'جهز إشعارًا خارجيًا مرتبطًا بطلب المستخدم فقط. لا يمكن تجاوز التأكيد.',inputSchema:workflowInput,execute:wrap('جارٍ تجهيز الإشعار…',v=>propose(ctx,{kind:'n8n',input:v}))}),
 retrieve_verified_sources:tool({description:'استرجع نص الشريك الأصلي بمرجع محدد؛ يعرضه النظام خارج النموذج دون تلخيص.',inputSchema:sourceInput,execute:wrap('جارٍ البحث في المصدر…',async(v)=>({kind:'source',title:'المصدر الأصلي',data:await retrieve(v)}))}),
 search_knowledge_base:tool({description:'اعرض دليل الخدمات المتاحة دون توليد نص ديني.',inputSchema:z.object({limit:z.number().int().min(1).max(20).default(5)}).strict(),execute:wrap('جارٍ البحث في دليل الخدمات…',async(v)=>{const {data,error}=await ctx.db.from('orphans_agent_services').select('id,title,description').eq('active',true).limit(v.limit);if(error)throw Error('catalog');return {kind:'records',title:'دليل الخدمات',data:{table:'services',records:data||[]}};})}),
 list_available_slots:tool({description:'اعرض المواعيد المنشورة المستقبلية، والتوفر النهائي عند التأكيد.',inputSchema:z.object({serviceId:z.string().uuid()}).strict(),execute:wrap('جارٍ التحقق من المواعيد…',async(v)=>{const {data,error}=await ctx.db.from('orphans_agent_slots').select('id,starts_at,ends_at').eq('service_id',v.serviceId).eq('active',true).gt('starts_at',new Date().toISOString()).order('starts_at').limit(20);if(error)throw Error('slots');return {kind:'records',title:'المواعيد المقترحة',data:{table:'slots',records:data||[]}};})}),
 present_structured_summary:tool({description:'بطاقة خطوات إدارية فقط، دون نصوص الشركاء أو بيانات حساسة.',inputSchema:summaryInput,execute:wrap('جارٍ تنظيم الخطوات…',async(v)=>({kind:'summary',title:v.title==='service_summary'?'ملخص الخدمة':'الخطوات التالية',data:v.items}))})
 };
}
