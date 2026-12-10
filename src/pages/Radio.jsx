import {useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Radio as RadioIcon,Play,Pause} from 'lucide-react';
import {loadRadios} from '@/lib/radioCatalog';
import OfficialRadioDirectory from '@/components/listening/OfficialRadioDirectory';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';
const provider='https://www.mp3quran.net/ar/radios';
export default function RadioPage(){
 const list=useQuery({queryKey:['mp3quran-official-radios'],queryFn:()=>loadRadios(),retry:false,staleTime:3600000});
 const [query,setQuery]=useState(''),[selected,setSelected]=useState(null),[state,setState]=useState(''),[playing,setPlaying]=useState(false),[limit,setLimit]=useState(40);
 const ref=useRef(null),sequence=useRef(0),timer=useRef(null);
 function clearTimer(){if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}}
 function pause(){sequence.current++;clearTimer();ref.current?.pause();setPlaying(false);}
 function start(station,{restart=false}={}){
  const audio=ref.current;if(!audio||!station)return;
  const id=++sequence.current;clearTimer();setSelected(station);setPlaying(false);setState('جاري الاتصال بالبث…');
  if(restart||audio.getAttribute('src')!==station.url||audio.error){audio.pause();audio.src=station.url;audio.load();}
  // The actual play() call stays in the user's click handler.
  audio.play().catch(e=>{if(sequence.current===id&&e.name!=='AbortError'){clearTimer();setPlaying(false);setState('تعذر بدء البث. أعد المحاولة أو افتح المصدر.');}});
  timer.current=setTimeout(()=>{if(sequence.current===id&&audio.readyState<3){pause();setState('تأخر اتصال البث. أعد المحاولة أو افتح المصدر.');}},25000);
 }
 useEffect(()=>{const unsubscribe=onAudioEvent(({action,except,source})=>{if((action==='requestStopOthers'&&except!=='zekr-radio')||(action==='notifyStart'&&source!=='zekr-radio'))pause();});return()=>{unsubscribe();sequence.current++;clearTimer();const a=ref.current;if(a){a.pause();a.removeAttribute('src');a.load();}};},[]);
 const matches=(list.data??[]).filter(x=>x.name.includes(query.trim()));
 return <div data-testid="verified-radio" dir="rtl" className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6"><header className="rounded-2xl bg-emerald-950 p-6 text-white"><RadioIcon className="mb-2 h-8 w-8 text-amber-200"/><h1 className="text-2xl font-bold">راديو ذِكر</h1><p className="mt-2 text-emerald-100">إذاعات الدول على الهواء، وابتهالات وتواشيح مسجّلة، وتلاوات مستمرة. اختر ما تحب من غير تشغيل تلقائي.</p><a href={provider} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-amber-200 underline">فهرس قنوات التلاوة من MP3Quran</a><nav aria-label="أقسام الراديو" className="mt-4 flex flex-wrap gap-3 text-sm text-amber-200"><a className="underline" href="#live-radio">بث الدول المباشر</a><a className="underline" href="#ibtihalat">ابتهالات وتواشيح</a><a className="underline" href="#reciter-radio">قنوات التلاوة</a></nav></header>
 <OfficialRadioDirectory />
 <section id="reciter-radio" aria-labelledby="reciter-radio-title" className="scroll-mt-24 space-y-4"><header><h2 id="reciter-radio-title" className="text-xl font-bold">قنوات التلاوة المستمرة</h2><p className="text-sm">قنوات من فهرس MP3Quran، منفصلة عن بث إذاعات الدول.</p></header>
 {list.isFetching&&<p role="status">جاري تحميل القنوات…</p>}{list.isError&&<div role="alert">تعذر جلب الإذاعات. <button className="min-h-11 underline" onClick={()=>list.refetch()}>إعادة المحاولة</button> أو <a href={provider} className="underline">افتح المصدر</a>.</div>}
 <section hidden={!selected} className="space-y-2 rounded-xl border p-3"><h2 className="font-semibold">{selected?.name}</h2><audio ref={ref} data-testid="official-radio-player" controls preload="none" crossOrigin="anonymous" className="w-full" onPlaying={()=>{clearTimer();setPlaying(true);setState('البث يعمل');sendAudioEvent('requestStopOthers',{except:'zekr-radio'});sendAudioEvent('notifyStart',{source:'zekr-radio'});}} onPause={()=>{setPlaying(false);sendAudioEvent('notifyStop',{source:'zekr-radio'});}} onWaiting={()=>setState('جاري تحميل البث…')} onError={()=>{clearTimer();setPlaying(false);setState('تعذر تشغيل البث. افتح المصدر أو أعد المحاولة.');}}/>
 <p role="status">{state}</p><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>playing?pause():start(selected)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-3">{playing?<Pause className="h-4 w-4"/>:<Play className="h-4 w-4"/>}{playing?'إيقاف البث مؤقتًا':'تشغيل البث'}</button><button type="button" onClick={()=>start(selected,{restart:true})} className="min-h-11 rounded-lg border px-3">إعادة محاولة البث</button></div><div className="flex flex-wrap gap-4 text-sm"><a className="underline" href={provider}>المصدر: MP3Quran.net</a>{selected&&<a data-testid="official-radio-source" className="underline" href={selected.url} target="_blank" rel="noopener noreferrer">افتح بث المحطة الأصلي</a>}</div></section>
 <label className="block text-sm">ابحث عن إذاعة<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(40);}} className="mt-1 min-h-11 w-full rounded-lg border bg-transparent px-3"/></label>
 {list.isSuccess&&<p className="text-sm">{matches.length} قناة مطابقة في الفهرس المحمّل.</p>}<div className="grid gap-2 sm:grid-cols-2">{matches.slice(0,limit).map(s=><button type="button" key={s.id} aria-pressed={selected?.id===s.id} onClick={()=>{if(selected?.id===s.id&&playing){pause();setState('متوقف مؤقتًا');}else start(s);}} className="min-h-11 rounded-xl border p-3 text-right font-medium">{s.name}</button>)}</div>{matches.length>limit&&<button className="min-h-11 rounded-lg border px-3" onClick={()=>setLimit(n=>n+40)}>المزيد من الإذاعات</button>}</section></div>;
}
