import {z} from 'zod';
export const SCOPE='/orphansservice' as const;
export const uuid=z.string().uuid();
export const queryInput=z.object({table:z.enum(['bookings','orders','invoices','services']),status:z.enum(['scheduled','pending','completed','cancelled','issued','paid']).optional(),limit:z.number().int().min(1).max(20).default(5)}).strict();
export const bookingInput=z.object({slotId:uuid,bookingId:uuid.optional()}).strict();
export const workflowInput=z.object({workflowEvent:z.enum(['booking_notification','request_followup']),bookingId:uuid}).strict();
export const actionInput=z.discriminatedUnion('kind',[z.object({kind:z.literal('booking'),input:bookingInput}).strict(),z.object({kind:z.literal('n8n'),input:workflowInput}).strict()]);
export const confirmInput=z.object({actionId:uuid,decision:z.enum(['confirm','cancel'])}).strict();
export const chatInput=z.object({sessionId:uuid.optional(),message:z.string().trim().min(1).max(1200)}).strict();
export const sourceInput=z.discriminatedUnion('provider',[
 z.object({provider:z.literal('quranenc'),key:z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/),surah:z.number().int().min(1).max(114),ayah:z.number().int().min(1).max(286)}).strict(),
 z.object({provider:z.literal('hadeethenc'),language:z.string().regex(/^[a-z]{2,3}(?:-[a-zA-Z]{2,8})?$/),id:z.string().regex(/^[1-9]\d{0,9}$/)}).strict(),
 z.object({provider:z.literal('islamhouse'),language:z.string().regex(/^[a-z]{2,3}$/),id:z.string().regex(/^[1-9]\d{0,9}$/)}).strict()
]);
export const summaryInput=z.object({title:z.enum(['service_summary','next_steps']),items:z.array(z.object({label:z.string().min(1).max(80),value:z.string().min(1).max(200)}).strict()).min(1).max(6)}).strict();
export const privatePattern=/(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\s().-]*){7,}|[A-Z]{2}\d{2}[A-Z0-9]{10,}|https?:\/\/|(?:اسم الطفل|اسم اليتيم|رقم الهوية|رقم الحساب|كلمة المرور|رقم الهاتف|عنوان المنزل)\s*[:：])/iu;
export function validateMessage(s:string){if(privatePattern.test(s))throw new Error('private-content');return s;}
export type Action=z.infer<typeof actionInput>;
export type Card={kind:'records'|'confirmation'|'source'|'summary'|'result';title:string;data:unknown};
export type Event={type:'text';text:string}|{type:'status';id:string;label:string;active:boolean}|{type:'card';card:Card}|{type:'session';sessionId:string}|{type:'error';message:string}|{type:'done'};
