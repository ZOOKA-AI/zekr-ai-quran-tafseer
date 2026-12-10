import {streamText,stepCountIs} from 'ai';
import {google} from '@ai-sdk/google';
import {chatInput,validateMessage,type Event} from '@/lib/contracts';
import {authenticate,readJSON,rate,session,saveMessage,memory,responseError,fail} from '@/lib/server';
import {createPlatformTools} from '@/lib/ai/tools';
export const runtime='nodejs';
export const maxDuration=60;
export async function POST(req:Request){
 try{
  const ctx=await authenticate(req);const p=chatInput.safeParse(await readJSON(req));if(!p.success)throw fail(400,'طلب غير صالح.');
  let message:string;try{message=validateMessage(p.data.message)}catch{throw fail(400,'لا تضع بيانات الأطفال أو وسائل التواصل أو المعلومات المالية في المحادثة.');}
  await rate(ctx);const id=await session(ctx,p.data.sessionId);ctx.sessionId=id;
  const history=await memory(ctx,id);await saveMessage(ctx,id,'user',{text:message});
  const enc=new TextEncoder();const stream=new ReadableStream<Uint8Array>({async start(controller){
   let output='',open=true;const emit=(event:Event)=>{if(open){try{controller.enqueue(enc.encode(JSON.stringify(event)+'\n'));}catch{open=false;}}};
   emit({type:'session',sessionId:id});emit({type:'status',id:'plan',label:'جارٍ إعداد الرد…',active:true});
   try{
    if(!process.env.GOOGLE_GENERATIVE_AI_API_KEY)throw fail(503,'المساعد غير متاح حاليًا.');
    const result=streamText({model:google(process.env.ORPHANS_AGENT_MODEL||'gemini-2.5-flash'),
     system:'أنت مساعد إداري لخدمة الأيتام. لا تطلب بيانات أطفال أو أرقام حسابات أو وثائق. لا تقبل أو تدفع تبرعات أو تفتِ أو تكتب نصًا دينيًا أو تلخصه. استخدم أدوات المصادر فقط مع المرجع المحدد، واعلم أن النص الأصلي يظهر مباشرة في بطاقة مستقلة ولا يصل إليك. لا تخترع نتائج أو مواعيد. كل إجراء كتابة أو إشعار يتطلب بطاقة تأكيد مستقلة. لا تذكر أسماء الدوال أو الأخطاء التقنية أو الأسرار. أجب بالعربية بإيجاز. '+history.summary,
     messages:[...history.recent,{role:'user',content:message}],tools:createPlatformTools(ctx,emit),stopWhen:stepCountIs(5),maxOutputTokens:800,abortSignal:AbortSignal.any([req.signal,AbortSignal.timeout(45000)])});
    emit({type:'status',id:'plan',label:'جارٍ إعداد الرد…',active:false});
    for await(const part of result.fullStream){if(part.type==='text-delta'){output+=part.text;emit({type:'text',text:part.text});}else if(part.type==='error')throw Error('model');}
    await saveMessage(ctx,id,'assistant',{text:output.slice(0,1600)});
   }catch(e){emit({type:'error',message:'تعذر إكمال الرد. لم يتم تنفيذ أي إجراء يحتاج تأكيدًا.'});}
   finally{emit({type:'status',id:'plan',label:'جارٍ إعداد الرد…',active:false});emit({type:'done'});if(open)controller.close();open=false;}
  }});
  return new Response(stream,{headers:{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 }catch(e){return responseError(e);}
}
export async function GET(req:Request){try{const ctx=await authenticate(req);const url=new URL(req.url),id=url.searchParams.get('sessionId');if(!id){const {data,error}=await ctx.db.from('orphans_agent_chat_sessions').select('id,created_at,updated_at').eq('user_id',ctx.userId).order('updated_at',{ascending:false}).limit(20);if(error)throw fail();return Response.json({sessions:data},{headers:{'Cache-Control':'no-store'}});}const sid=await session(ctx,id);const {data,error}=await ctx.db.from('orphans_agent_chat_messages').select('role,body,created_at').eq('session_id',sid).eq('user_id',ctx.userId).order('created_at',{ascending:false}).limit(100);if(error)throw fail();return Response.json({messages:(data||[]).reverse()},{headers:{'Cache-Control':'no-store'}});}catch(e){return responseError(e);}}
