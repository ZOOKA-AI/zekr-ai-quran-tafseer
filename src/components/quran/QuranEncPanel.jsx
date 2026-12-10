import {SavePartnerSnapshot} from '@/components/quran/OfflineLibraryControls';
import { partnerReportLink } from '@/lib/partnerReporting';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { quranEnc, validVerse, attributedText } from '@/lib/quranEnc';
import { toast } from 'sonner';
import { downloadOfflineText } from '@/lib/partnerOffline';

export default function QuranEncPanel({surah, ayah}) {
  const [open,setOpen]=useState(false);
  const [key,setKey]=useState('');
  const catalog=useQuery({queryKey:['quranenc-catalog'],queryFn:()=>quranEnc.list(),
    enabled:open,staleTime:300000,retry:false});
  const verse=useQuery({queryKey:['quranenc-verse',key,surah,ayah],
    queryFn:()=>quranEnc.verse(key,surah,ayah),
    enabled:open && !!key && validVerse(surah,ayah),staleTime:0,retry:false});
  const item=verse.isError || verse.isFetching ? null : verse.data;
  async function copy() {
    try {await navigator.clipboard.writeText(attributedText(item));toast.success('تم النسخ مع المصدر');}
    catch {toast.error('تعذر النسخ');}
  }
  async function share() {
    if (!navigator.share) return copy();
    try {await navigator.share({text:attributedText(item)});}
    catch (err) {if(err?.name!=='AbortError') toast.error('تعذرت المشاركة');}
  }
  return <section className="my-4 rounded-xl border border-emerald-300 bg-white p-4 text-gray-900" dir="rtl">
    <button type="button" className="font-bold text-emerald-800" aria-expanded={open}
      onClick={()=>setOpen(v=>!v)}>ترجمات معاني القرآن من QuranEnc.com — {open?'إخفاء':'عرض'}</button>
    {open && <div className="mt-3 space-y-3">
      <p className="text-sm">محتوى مجاني يعرض حرفيًا من المصدر دون معالجة بالذكاء الاصطناعي.</p>
      {!validVerse(surah,ayah) && <p role="alert">رقم الآية غير صالح لهذه السورة.</p>}
      {catalog.isFetching && <p>جاري تحميل قائمة الترجمات...</p>}
      {catalog.isError && <p role="alert">تعذر الاتصال بالمصدر. <button onClick={()=>catalog.refetch()}>إعادة المحاولة</button></p>}
      <label className="block">اختر الترجمة
        <select className="block w-full rounded border p-2 bg-white" value={key} onChange={e=>setKey(e.target.value)}>
          <option value="">اختر اللغة والترجمة</option>
          {(catalog.data||[]).map(x=><option key={x.key} value={x.key}>{x.language} — {x.title}</option>)}
        </select>
      </label>
      {verse.isFetching && <p>جاري التحقق من النص والإصدار...</p>}
      {verse.isError && <p role="alert">لم يتوفر نص موثق. <button onClick={()=>verse.refetch()}>إعادة المحاولة</button></p>}
      {item && <article className="space-y-3">
        <p className="text-xl whitespace-pre-wrap" dir="rtl">{item.arabic}</p>
        <p className="whitespace-pre-wrap" dir={item.direction}>{item.text}</p>
        {item.footnotes && <p className="whitespace-pre-wrap text-sm" dir={item.direction}>{item.footnotes}</p>}
        <footer className="border-t pt-3 text-sm" dir="auto">
          <p>Source: QuranEnc.com</p><p>{item.title}</p>
          <p className="whitespace-pre-wrap">{item.description}</p>
          <p>Version: {item.version}</p>
          <a className="underline" href={item.url} target="_blank" rel="noopener noreferrer">المصدر الأصلي</a><a className="mt-2 block underline" href={partnerReportLink({source:item.source,url:item.url,reference:`${item.key} / ${item.surah}:${item.ayah} / ${item.version}`})}>الإبلاغ عن خطأ للمصدر</a>
        </footer>
        <div className="flex flex-wrap gap-4">
          <button className="underline" onClick={copy}>نسخ مع المصدر</button>
          <button className="underline" onClick={share}>مشاركة مع المصدر</button>
          <button type="button" className="underline" onClick={()=>downloadOfflineText(attributedText(item),`quranenc-${item.key}-${item.surah}-${item.ayah}`)}>تنزيل النص للقراءة دون اتصال</button><SavePartnerSnapshot kind="quran" item={item}/>
        </div>
      </article>}
    </div>}
  </section>;
}
