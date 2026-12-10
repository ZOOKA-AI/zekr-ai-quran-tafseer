import {SavePartnerSnapshot} from '@/components/quran/OfflineLibraryControls';
import { partnerReportLink } from '@/lib/partnerReporting';
import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {islamHouse,islamHouseText} from '@/lib/islamHouse';
import {toast} from 'sonner';
import {downloadOfflineText} from '@/lib/partnerOffline';
export default function IslamHousePanel(){
 const [id,setId]=useState('');
 const [language,setLanguage]=useState('ar');
 const [request,setRequest]=useState(null);
 const result=useQuery({queryKey:['islamhouse',request?.id,request?.language],queryFn:()=>islamHouse.item(request.id,request.language),enabled:!!request,retry:false});
 const item=result.isError||result.isFetching?null:result.data;
 async function copy(){try{await navigator.clipboard.writeText(islamHouseText(item));toast.success('تم النسخ مع المصدر');}catch{toast.error('تعذر النسخ');}}
 return <section className="space-y-3 rounded-lg border border-gray-200 p-3">
 <h3 className="font-bold">مكتبة IslamHouse — فهرس المواد</h3>
 <p className="text-sm">استرجاع عنوان المادة من المصدر، ثم فتح النص أو الملف الكامل مجانًا في صفحته الأصلية. لا نعرض ملخصًا مولّدًا أو نصًا مبتورًا.</p>
 <form className="space-y-2" onSubmit={e=>{e.preventDefault();if(/^[1-9][0-9]{0,9}$/.test(id)&&/^[a-z]{2,3}$/.test(language))setRequest({id,language});}}>
 <label className="block">رقم المادة<input required className="block w-full rounded border p-2" inputMode="numeric" pattern="[1-9][0-9]{0,9}" value={id} onChange={e=>{setId(e.target.value);setRequest(null);}}/></label>
 <label className="block">رمز لغة الواجهة (مثل ar أو en)<input required className="block w-full rounded border p-2" pattern="[a-z]{2,3}" value={language} onChange={e=>{setLanguage(e.target.value);setRequest(null);}}/></label>
 <button type="submit" className="rounded bg-emerald-700 px-4 py-2 text-white">استرجاع رابط المادة</button>
 </form>
 {result.isFetching&&<p>جاري الاسترجاع...</p>}
 {result.isError&&<p role="alert">تعذر العثور على مادة مطابقة من المصدر.</p>}
 {item&&<article className="space-y-2 rounded border p-3" dir="auto">
 <h4 className="font-bold whitespace-pre-wrap">{item.title}</h4>
 <p>Source: IslamHouse.com</p>
 <a className="underline" href={item.url} target="_blank" rel="noopener noreferrer">فتح المادة الأصلية كاملة</a>
 <a className="block underline" href={partnerReportLink({source:item.source,url:item.url,reference:item.id})}>الإبلاغ عن خطأ للمصدر</a><button className="block underline" onClick={copy}>نسخ العنوان والمصدر</button>
 <button type="button" className="block underline" onClick={()=>downloadOfflineText(islamHouseText(item),`islamhouse-link-${item.id}`)}>حفظ عنوان ورابط المادة</button><SavePartnerSnapshot kind="islamhouse" item={item}/>
 <p className="text-xs">هذا الملف يحفظ العنوان والرابط فقط؛ فتح المادة الأصلية يحتاج إلى اتصال.</p>
 </article>}
 <div className="flex flex-wrap gap-3 text-sm"><a href="https://islamhouse.com/ar/" target="_blank" rel="noopener noreferrer" className="underline">تصفح جميع المواد واللغات</a><a href="https://islamhouse.com/read/ar/" target="_blank" rel="noopener noreferrer" className="underline">الكتب الكاملة في القارئ الرسمي</a><a href="https://islamhouse.com/ar/services" target="_blank" rel="noopener noreferrer" className="underline">التصنيفات والصوتيات والمرئيات</a></div>
 </section>;
}
