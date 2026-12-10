import {confirmInput} from '@/lib/contracts';
import {authenticate,readJSON,rate,fail,responseError} from '@/lib/server';
import {decide} from '@/lib/ai/actions';
export const runtime='nodejs';
export async function POST(req:Request){try{const ctx=await authenticate(req);const v=confirmInput.safeParse(await readJSON(req));if(!v.success)throw fail(400,'تأكيد غير صالح.');await rate(ctx);return Response.json(await decide(ctx,v.data.actionId,v.data.decision),{headers:{'Cache-Control':'no-store'}});}catch(e){return responseError(e);}}
