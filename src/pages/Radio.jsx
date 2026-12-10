import {useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Radio as RadioIcon} from 'lucide-react';
import {loadRadios} from '@/lib/radioCatalog';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';
const provider='https://www.mp3quran.net/ar/radios';
export default function RadioPage(){
 const list=useQuery({queryKey:['mp3quran-official-radios'],queryFn:()=>loadRadios(),retry:false,staleTime:3600000});
 const [query,setQuery]=useState(''),[selected,setSelected]=useState(null),[state,setState]=useState(''),[limit,setLimit]=useState(40);
 const ref=useRef(null);
 useEffect(()=>onAudioEvent(({action,except,source})=>{if((action==='requestStopOthers'&&except!=='zekr-radio')||(action==='notifyStart'&&source!=='zekr-radio'))ref.current?.pause();}),[]);
 const matches=(list.data??[]).filter(x=>x.name.includes(query.trim()));
 return <div data-testid="verified-radio" dir="rtl" className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6"><header className="rounded-2xl bg-emerald-950 p-6 text-white"><RadioIcon className="mb-2 h-8 w-8 text-amber-200"/><h1 className="text-2xl font-bold">الإذاعات من المصدر</h1><p className="mt-2 text-emerald-100">أسماء القنوات وروابط البث كما يوفّرها MP3Quran. لا نسمّي بثًا من الحرم أو مسجد بعينه إلا وفق الاسم المنشور.</p><a href={provider} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-amber-200 underline">فهرس الإذاعات الأصلي</a></header>
 {list.isFetching&&<p role="status">جاري تحميل القنوات…</p>}{list.isError&&<div role="alert">تعذر جلب الإذاعات. <button className="min-h-11 underline" onClick={()=>list.refetch()}>إعادة المحاولة</button> أو <a href={provider} className="underline">افتح المصدر</a>.</div>}
 {selected&&<section className="space-y-2 rounded-xl border p-3"><h2 className="font-semibold">{selected.name}</h2><audio key={selected.id} ref={ref} data-testid="official-radio-player" controls autoPlay preload="none" src={selected.url} className="w-full" onPlaying={()=>{setState('البث يعمل');sendAudioEvent('requestStopOthers',{except:'zekr-radio'});sendAudioEvent('notifyStart',{source:'zekr-radio'});}} onPause={()=>{setState('متوقف مؤقتًا');sendAudioEvent('notifyStop',{source:'zekr-radio'});}} onWaiting={()=>setState('جاري تحميل البث…')} onError={()=>setState('تعذر تشغيل البث. افتح المصدر أو أعد المحاولة.')}/><p role="status">{state}</p><a className="text-sm underline" href={provider}>المصدر: MP3Quran.net</a></section>}
 <label className="block text-sm">ابحث عن إذاعة<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(40);}} className="mt-1 min-h-11 w-full rounded-lg border bg-transparent px-3"/></label>
 {list.isSuccess&&<p className="text-sm">{matches.length} قناة مطابقة في الفهرس المحمّل.</p>}<div className="grid gap-2 sm:grid-cols-2">{matches.slice(0,limit).map(s=><button type="button" key={s.id} aria-pressed={selected?.id===s.id} onClick={()=>{if(selected?.id===s.id){if(ref.current?.paused)ref.current.play().catch(()=>setState('تعذر تشغيل البث.'));else ref.current?.pause();}else{setState('جاري الاتصال بالبث…');setSelected(s);}}} className="min-h-11 rounded-xl border p-3 text-right font-medium">{s.name}</button>)}</div>{matches.length>limit&&<button className="min-h-11 rounded-lg border px-3" onClick={()=>setLimit(n=>n+40)}>المزيد من الإذاعات</button>}</div>;
}
