import 'server-only';
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import {SCOPE} from './contracts';
export class PublicError extends Error{constructor(public status:number,message:string){super(message)}}
export const fail=(status=500,message='تعذر تنفيذ الطلب. حاول مرة أخرى.')=>new PublicError(status,message);
export function responseError(e:unknown){const err=e instanceof PublicError?e:fail();return Response.json({error:err.message},{status:err.status,headers:{'Cache-Control':'no-store'}});}
export function enabled(){if(process.env.ORPHANS_AGENT_ENABLED!=='true')throw fail(503,'الخدمة قيد التجهيز.');}
function config(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,secret=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key||!secret)throw fail(503,'الخدمة قيد التجهيز.');return {url,key,secret};}
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
export type Context={userId:string;token:string;db:SupabaseClient;write:SupabaseClient;sessionId?:string;route:typeof SCOPE;verify:()=>Promise<void>};
export async function authenticate(req:Request):Promise<Context>{
 enabled();const match=req.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/);if(!match||match[1].length>8192)throw fail(401,'سجّل الدخول أولًا.');
 const token=match[1],{url,key,secret}=config();const db=createClient(url,key,{...opts,global:{headers:{Authorization:'Bearer '+token}}});
 const {data,error}=await db.auth.getUser(token);if(error||!data.user||data.user.is_anonymous)throw fail(401,'انتهت الجلسة. سجّل الدخول مجددًا.');
 const userId=data.user.id;const write=createClient(url,secret,opts);
 const verify=async()=>{const v=await db.auth.getUser(token);if(v.error||v.data.user?.id!==userId||v.data.user.is_anonymous)throw fail(401,'انتهت الجلسة.');};
 return {userId,token,db,write,verify,route:SCOPE};
}
export async function readJSON(req:Request){
 const type=req.headers.get('content-type')||'';if(!type.startsWith('application/json'))throw fail(415,'صيغة الطلب غير مدعومة.');
 if(Number(req.headers.get('content-length')||0)>8192)throw fail(413,'الطلب أكبر من الحد المسموح.');
 const reader=req.body?.getReader();if(!reader)throw fail(400,'طلب غير صالح.');
 const decoder=new TextDecoder();let n=0,s='';for(;;){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>8192){await reader.cancel();throw fail(413,'الطلب أكبر من الحد المسموح.');}s+=decoder.decode(value,{stream:true});}s+=decoder.decode();try{return JSON.parse(s)}catch{throw fail(400,'طلب غير صالح.');}
}
export async function rate(ctx:Context){const {data,error}=await ctx.write.rpc('orphans_agent_rate',{p_user:ctx.userId});if(error||data!==true)throw fail(429,'تم بلوغ الحد المؤقت للطلبات.');}
export async function session(ctx:Context,id?:string){
 if(id){const {data,error}=await ctx.db.from('orphans_agent_chat_sessions').select('id').eq('id',id).eq('user_id',ctx.userId).eq('route_scope',SCOPE).maybeSingle();if(error||!data)throw fail(404,'المحادثة غير متاحة.');return data.id as string;}
 const {data,error}=await ctx.write.from('orphans_agent_chat_sessions').insert({user_id:ctx.userId,route_scope:SCOPE}).select('id').single();if(error||!data)throw fail();return data.id as string;
}
export async function saveMessage(ctx:Context,id:string,role:'user'|'assistant'|'tool',body:unknown){
 const {error}=await ctx.write.from('orphans_agent_chat_messages').insert({session_id:id,user_id:ctx.userId,route_scope:SCOPE,role,body});
 if(error)throw fail();
}
export async function memory(ctx:Context,id:string){
 const {data,error}=await ctx.db.from('orphans_agent_chat_messages').select('role,body,created_at').eq('session_id',id).eq('user_id',ctx.userId).order('created_at',{ascending:false}).limit(12);
 if(error)throw fail();
 // Deterministic rolling summary of prior administrative actions; never summarize partner text.
 const {count,error:countError}=await ctx.db.from('orphans_agent_chat_messages').select('id',{head:true,count:'exact'}).eq('session_id',id).eq('user_id',ctx.userId);
 if(countError)throw fail();
 const older=Math.max(0,(count||0)-(data?.length||0));
 const recent=(data||[]).reverse().flatMap(row=>{if(row.role==='tool')return [];const text=row.body?.text;return typeof text==='string'&&text.length<=1600?[{role:row.role as 'user'|'assistant',content:text}]:[]});
 const summary='Administrative conversation: '+older+' earlier messages retained in storage; use verified account tools for current state. No publisher text enters model context.';
 await ctx.write.from('orphans_agent_chat_sessions').update({context_summary:summary,updated_at:new Date().toISOString()}).eq('id',id).eq('user_id',ctx.userId);
 return {recent,summary};
}
