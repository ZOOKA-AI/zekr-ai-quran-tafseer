import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Radio as RadioIcon,Play,Pause,X} from 'lucide-react';
import {Link} from 'react-router-dom';
import {loadRadios} from '@/lib/radioCatalog';
import OfficialRadioDirectory from '@/components/listening/OfficialRadioDirectory';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';

const provider='https://www.mp3quran.net/ar/radios';
const RadioContext=createContext(null);
// This is the same Radiojar station ID used by the original Zekr release.
// The public stream URL does not need the old session-specific query string.
const cairoStation={id:'legacy-cairo-quran',name:'إذاعة القرآن الكريم - مصر',url:'https://n0a.radiojar.com/8s5u5tpdtwzuv',publisher:'إذاعة القرآن الكريم من القاهرة',source:'https://misrquran.gov.eg/home'};
// Put the classic streams first only when they are still in the provider's public catalog.
const classicPaths=['/radio/tarateel','/radio/tafseer','/radio/nidaaislam'];
function classicPriority(station){const i=classicPaths.indexOf(new URL(station.url).pathname.replace(/\/$/,''));return i<0?classicPaths.length:i;}

// This provider and its one audio element live in the app shell, not the route.
export function RadioProvider({children}){
 const [selected,setSelected]=useState(null),[state,setState]=useState(''),[playing,setPlaying]=useState(false);
 const ref=useRef(null),sequence=useRef(0),timer=useRef(null);
 function clearTimer(){if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}}
 function pause(){
  sequence.current++;clearTimer();
  const audio=ref.current;if(audio){audio.pause();audio.removeAttribute('src');audio.load();}
  setPlaying(false);setState('متوقف مؤقتًا');
 }
 function close(){pause();setSelected(null);setState('');}
 function start(station,{restart=false}={}){
  const audio=ref.current;if(!audio||!station)return;
  const id=++sequence.current;clearTimer();setSelected(station);setPlaying(false);setState('جاري الاتصال بالبث…');
  if(restart||audio.getAttribute('src')!==station.url||audio.error){audio.pause();audio.src=station.url;audio.load();}
  audio.play().catch(e=>{if(sequence.current===id&&e.name!=='AbortError'){clearTimer();setPlaying(false);setState('تعذر بدء البث. أعد المحاولة أو افتح المصدر.');}});
  timer.current=setTimeout(()=>{if(sequence.current===id&&audio.readyState<3){pause();setState('تأخر اتصال البث. أعد المحاولة أو افتح المصدر.');}},25000);
 }
 useEffect(()=>{
  const unsubscribe=onAudioEvent(({action,except,source})=>{
   if((action==='requestStopOthers'&&except!=='zekr-radio')||(action==='notifyStart'&&source!=='zekr-radio')){
    if(ref.current?.hasAttribute('src'))pause();
   }
  });
  const audio=ref.current;
  return()=>{unsubscribe();sequence.current++;clearTimer();if(audio){audio.pause();audio.removeAttribute('src');audio.load();}};
 },[]);
 return <RadioContext.Provider value={{selected,playing,start,pause}}>
  <section hidden={!selected} data-testid="persistent-radio-bar" dir="rtl" className="sticky top-0 z-20 space-y-2 border-b border-emerald-700 bg-emerald-950 p-3 text-white shadow-md">
   <div className="mx-auto max-w-5xl space-y-2">
    <div className="flex items-center gap-2">
     <RadioIcon aria-hidden="true" className="h-5 w-5 shrink-0 text-amber-200"/>
     <div className="min-w-0 flex-1"><p className="text-xs text-emerald-200">إذاعة صوتية من {selected?.publisher ?? 'MP3Quran'}</p><h2 className="truncate font-semibold">{selected?.name}</h2></div>
     <button type="button" aria-label="إغلاق الإذاعة" onClick={close} className="grid h-11 w-11 place-items-center rounded-lg border border-emerald-700"><X className="h-5 w-5"/></button>
    </div>
    <audio ref={ref} data-testid="official-radio-player" controls preload="none" crossOrigin="anonymous" className="w-full" onPlaying={()=>{clearTimer();setPlaying(true);setState('البث يعمل');sendAudioEvent('requestStopOthers',{except:'zekr-radio'});sendAudioEvent('notifyStart',{source:'zekr-radio'});}} onPause={()=>{setPlaying(false);setState(s=>s==='البث يعمل'?'متوقف مؤقتًا':s);sendAudioEvent('notifyStop',{source:'zekr-radio'});}} onWaiting={()=>{if(ref.current&&!ref.current.paused&&ref.current.hasAttribute('src'))setState('جاري تحميل البث…');}} onEnded={()=>{clearTimer();setPlaying(false);setState('انقطع البث. أعد المحاولة من المصدر.');}} onError={()=>{clearTimer();setPlaying(false);if(ref.current?.hasAttribute('src'))setState('تعذر تشغيل البث. افتح المصدر أو أعد المحاولة.');}}/>
    <p role="status" className="text-xs">{state}</p>
    <div className="flex flex-wrap items-center gap-2">
     <button type="button" onClick={()=>playing?pause():start(selected)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-200 px-3 text-emerald-950">{playing?<Pause className="h-4 w-4"/>:<Play className="h-4 w-4"/>}{playing?'إيقاف البث مؤقتًا':'تشغيل البث'}</button>
     <button type="button" onClick={()=>start(selected,{restart:true})} className="min-h-11 rounded-lg border border-emerald-700 px-3">إعادة محاولة البث</button>
     <a className="text-xs underline" href={selected?.source ?? provider} target="_blank" rel="noopener noreferrer">المصدر: {selected?.publisher ?? 'MP3Quran.net'}</a>
     {selected&&<a data-testid="official-radio-source" className="text-xs underline" href={selected.url} target="_blank" rel="noopener noreferrer">افتح بث المحطة الأصلي</a>}
    </div>
   </div>
  </section>
  {children}
 </RadioContext.Provider>;
}
function useRadio(){const r=useContext(RadioContext);if(!r)throw Error('missing-radio-provider');return r;}

export default function RadioPage(){
 const list=useQuery({queryKey:['mp3quran-official-radios'],queryFn:()=>loadRadios(),retry:false,staleTime:3600000});
 const [query,setQuery]=useState(''),[limit,setLimit]=useState(40);
 const {selected,playing,start,pause}=useRadio();
 const matches=(list.data??[]).filter(x=>x.name.includes(query.trim())).sort((a,b)=>classicPriority(a)-classicPriority(b));
 return <div data-testid="verified-radio" dir="rtl" className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
  <header className="rounded-2xl bg-emerald-950 p-6 text-white"><RadioIcon className="mb-2 h-8 w-8 text-amber-200"/><h1 className="text-2xl font-bold">راديو ذِكر</h1><p className="mt-2 text-emerald-100">اختَر محطة لتسمعها مباشرة داخل ذِكر. روابط إذاعات الدول والتسجيلات موجودة أسفل المشغّل. لا تشغيل تلقائي.</p><nav aria-label="أقسام الراديو" className="mt-4 flex flex-wrap gap-3 text-sm text-amber-200"><a className="underline" href="#reciter-radio">استمع داخل ذِكر</a><a className="underline" href="#live-radio">مواقع إذاعات الدول</a><a className="underline" href="#ibtihalat">ابتهالات وتواشيح</a><Link className="underline" to="/videos">البث المرئي في قسم المرئيات</Link></nav></header>
  <section aria-labelledby="cairo-radio-title" className="space-y-2 rounded-2xl border border-emerald-700 p-4">
   <h2 id="cairo-radio-title" className="font-semibold">🇪🇬 إذاعة القرآن الكريم - مصر</h2>
   <button type="button" data-testid="play-cairo-radio" aria-pressed={selected?.id===cairoStation.id&&playing} onClick={()=>{if(selected?.id===cairoStation.id&&playing)pause();else start(cairoStation);}} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-800 px-4 text-white">{selected?.id===cairoStation.id&&playing?<><Pause className="h-4 w-4"/>إيقاف إذاعة القاهرة</>:<><Play className="h-4 w-4"/>تشغيل إذاعة القاهرة</>}</button>
  </section>
  <section id="reciter-radio" aria-labelledby="reciter-radio-title" className="scroll-mt-24 space-y-3"><h2 id="reciter-radio-title" className="text-xl font-bold">قنوات التلاوة المستمرة</h2><p className="text-sm">أسماء القنوات وروابطها كما يوفّرها MP3Quran. يبقى المشغّل أثناء التنقل داخل ذِكر.</p><a href={provider} target="_blank" rel="noopener noreferrer" className="text-sm underline">فهرس الإذاعات الأصلي</a>
   {list.isFetching&&<p role="status">جاري تحميل القنوات…</p>}{list.isError&&<div role="alert">تعذر جلب الإذاعات. <button className="min-h-11 underline" onClick={()=>list.refetch()}>إعادة المحاولة</button> أو <a href={provider} className="underline">افتح المصدر</a>.</div>}
   <label className="block text-sm">ابحث عن إذاعة<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(40);}} className="mt-1 min-h-11 w-full rounded-lg border bg-transparent px-3"/></label>
   {list.isSuccess&&<p className="text-sm">{matches.length} قناة مطابقة في الفهرس المحمّل.</p>}
   <div className="grid gap-2 sm:grid-cols-2">{matches.slice(0,limit).map(s=><button type="button" key={s.id} aria-pressed={selected?.id===s.id} onClick={()=>{if(selected?.id===s.id&&playing)pause();else start(s);}} className="min-h-11 rounded-xl border p-3 text-right font-medium">{s.name}</button>)}</div>
   {matches.length>limit&&<button className="min-h-11 rounded-lg border px-3" onClick={()=>setLimit(n=>n+40)}>المزيد من الإذاعات</button>}
  </section>
  <OfficialRadioDirectory onOpenSource={pause} />
 </div>;
}
