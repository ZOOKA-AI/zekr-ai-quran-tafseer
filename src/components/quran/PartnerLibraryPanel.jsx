import {SavePartnerSnapshot} from '@/components/quran/OfflineLibraryControls';
import { partnerReportLink } from '@/lib/partnerReporting';
import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {hadeethEnc,hadithText} from '@/lib/hadeethEnc';
import {toast} from 'sonner';
import {downloadOfflineText} from '@/lib/partnerOffline';
import IslamHousePanel from './IslamHousePanel';
export default function PartnerLibraryPanel(){
 const [open,setOpen]=useState(false);
 const [language,setLanguage]=useState('ar');
 const [id,setId]=useState('');
 const [request,setRequest]=useState(null);
 const languages=useQuery({queryKey:['hadeethenc-languages'],queryFn:()=>hadeethEnc.languages(),enabled:open,staleTime:300000,retry:false});
 const result=useQuery({queryKey:['hadeethenc',request?.language,request?.id],queryFn:()=>hadeethEnc.hadith(request.language,request.id),enabled:open&&!!request,retry:false});
 const item=result.isFetching||result.isError?null:result.data;
 const d=item?.record;
 async function copy(){try{await navigator.clipboard.writeText(hadithText(item));toast.success('تم النسخ مع المصدر');}catch{toast.error('تعذر النسخ');}}
 async function share(){if(!navigator.share)return copy();try{await navigator.share({text:hadithText(item)});}catch(e){if(e?.name!=='AbortError')toast.error('تعذرت المشاركة');}}
 return <section className="my-4 rounded-xl border border-emerald-300 bg-white p-4 text-gray-900" dir="rtl">
 <button type="button" className="font-bold text-emerald-800" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>الأحاديث والمصادر الإسلامية — {open?'إخفاء':'عرض'}</button>
 {open&&<div className="mt-3 space-y-3">
 <p>محتوى مجاني من المصادر الأصلية، دون إعادة صياغة بالذكاء الاصطناعي.</p>
 <form className="space-y-2" onSubmit={e=>{e.preventDefault();if(/^[1-9][0-9]{0,9}$/.test(id))setRequest({language,id});}}>
 <label className="block">لغة الحديث<select className="block w-full border rounded p-2" value={language} onChange={e=>{setLanguage(e.target.value);setRequest(null);}}>
 {!(languages.data||[]).some(x=>x.code==='ar')&&<option value="ar">العربية</option>}
 {(languages.data||[]).map(x=><option key={x.code} value={x.code}>{x.native}</option>)}</select></label>
 <label className="block">رقم الحديث في HadeethEnc<input className="block w-full border rounded p-2" required pattern="[1-9][0-9]{0,9}" inputMode="numeric" value={id} onChange={e=>{setId(e.target.value);setRequest(null);}}/></label>
 <button className="rounded bg-emerald-700 px-4 py-2 text-white" type="submit">استرجاع الحديث</button>
 </form>
 {languages.isError&&<p role="alert">تعذّر تحميل اللغات من المصدر.</p>}
 {result.isFetching&&<p>جاري التحميل...</p>}
 {result.isError&&<p role="alert">تعذّر استرجاع الحديث كاملاً. لا يوجد نص بديل مولّد.</p>}
 {item&&<article className="space-y-3 border rounded p-3" dir="auto">
 <h3 className="font-bold whitespace-pre-wrap">{d.title}</h3>
 {[d.hadeeth_intro,d.hadeeth,d.attribution,d.grade,d.explanation].map((x,i)=>x&&<p key={i} className="whitespace-pre-wrap">{x}</p>)}
 {(d.hints||[]).map((x,i)=><p key={i} className="whitespace-pre-wrap">{x}</p>)}
 {(d.words_meanings||[]).map((x,i)=><div key={i} className="whitespace-pre-wrap"><p>{x.word}</p><p>{x.meaning}</p></div>)}
 {d.reference&&<p className="whitespace-pre-wrap">{d.reference}</p>}
 <footer className="border-t pt-2"><p>Source: HadeethEnc.com</p><a href={item.url} target="_blank" rel="noopener noreferrer" className="underline">المصدر الأصلي</a><a className="block underline" href={partnerReportLink({source:item.source,url:item.url,reference:`${item.language} / ${item.id}`})}>الإبلاغ عن خطأ للمصدر</a></footer>
 <div className="flex flex-wrap gap-4"><button className="underline" onClick={copy}>نسخ مع المصدر</button><button className="underline" onClick={share}>مشاركة مع المصدر</button><button type="button" className="underline" onClick={()=>downloadOfflineText(hadithText(item),`hadeethenc-${item.language}-${item.id}`)}>تنزيل النص للقراءة دون اتصال</button><SavePartnerSnapshot kind="hadith" item={item}/></div>
 </article>}
 <a href="https://hadeethenc.com/ar/" target="_blank" rel="noopener noreferrer" className="block underline">فهرس الأحاديث في المصدر</a>
 <IslamHousePanel />
 </div>}
 </section>;
}
