import {sourceInput} from '@/lib/contracts';import {authenticate,rate,readJSON,fail,responseError} from '@/lib/server';import {retrieve} from '@/lib/ai/verified';
export const runtime='nodejs';
export async function POST(req:Request){try{const ctx=await authenticate(req);await rate(ctx);const v=sourceInput.safeParse(await readJSON(req));if(!v.success)throw fail(400,'مرجع المصدر غير صالح.');return Response.json({kind:'source',title:'المصدر الأصلي',data:await retrieve(v.data)},{headers:{'Cache-Control':'no-store'}});}catch(e){return responseError(e);}}
