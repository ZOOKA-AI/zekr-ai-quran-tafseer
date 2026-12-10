import {useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {Headphones,BookOpen} from 'lucide-react';
import {ALL_SURAHS} from '../components/quran/QuranData';
import {loadRecitations,recitationURL} from '@/lib/recitationCatalog';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';
import {createPageUrl} from '@/utils';

export default function TilawaPage(){
 const catalog=useQuery({queryKey:['verified-recitation-catalog'],queryFn:()=>loadRecitations(),staleTime:3600000,retry:false});
 const choices=catalog.data||[];
 const [selected,setSelected]=useState(''),[surah,setSurah]=useState(1),[playing,setPlaying]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 const audioRef=useRef(null);
 const choice=choices.find(x=>x.id===selected);
 useEffect(()=>{
  if(choices.length&&!choices.some(x=>x.id===selected)){
   const first=choices.find(x=>x.reciter.includes('الحصري')&&x.edition==='حفص عن عاصم - مرتل'&&x.surahs.includes(1))||choices[0];
   setSelected(first.id);setSurah(first.surahs.includes(1)?1:first.surahs[0]);
  }
 },[choices,selected]);
 const url=choice?.surahs.includes(surah)?recitationURL(choice,surah):'';
 function stop(){audioRef.current?.pause();setPlaying(false);sendAudioEvent('notifyStop',{source:'tilawa'});}
 function choose(id){stop();setError('');setLoading(false);const next=choices.find(x=>x.id===id);if(!next)return;setSelected(id);setSurah(n=>next.surahs.includes(n)?n:next.surahs[0]);}
 useEffect(()=>{const audio=audioRef.current;return()=>{audio?.pause();sendAudioEvent('notifyStop',{source:'tilawa'});};},[url]);
 useEffect(()=>onAudioEvent(({action,except,source})=>{if((action==='requestStopOthers'&&except!=='tilawa')||(action==='notifyStart'&&source==='adhan'))audioRef.current?.pause();}),[]);
 async function play(){
 const a=audioRef.current;if(!a||!url)return;setError('');
 if(!a.paused){a.pause();return;}
 setLoading(true);
 try{await a.play();}catch(e){if(e?.name!=='AbortError')setError('تعذر بدء التشغيل. تحقق من الاتصال أو افتح التسجيل الأصلي.');setLoading(false);}
 }
 return <div data-testid="verified-recitation" className="mx-auto max-w-4xl space-y-5 px-3 py-5 sm:px-6 sm:py-8" dir="rtl">
 <header className="rounded-2xl bg-emerald-950 p-5 text-center text-white sm:p-8"><Headphones className="mx-auto h-8 w-8 text-amber-200"/><p className="mt-3 font-arabic text-xl text-amber-200">﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾</p><h1 className="mt-2 text-2xl font-bold sm:text-4xl">التلاوات القرآنية</h1><p className="mt-2 text-sm text-emerald-100">اختر القارئ والرواية والسورة من التسجيلات المتاحة في فهرس المصدر.</p></header>
 <section className="space-y-4 rounded-2xl border border-emerald-200 bg-white p-4 text-gray-900 sm:p-6 dark:bg-slate-900 dark:text-white">
 {catalog.isPending&&<p role="status">جاري تحميل فهرس التلاوات…</p>}
 {catalog.isError&&<div role="alert"><p>تعذر تحميل فهرس القراء من المصدر.</p><button className="mt-2 underline" onClick={()=>catalog.refetch()}>إعادة المحاولة</button></div>}
 {choices.length>0&&<><label className="block font-semibold">القارئ والرواية<select aria-label="القارئ والرواية" value={selected} onChange={e=>choose(e.target.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-emerald-200 bg-white p-3 text-gray-900 dark:bg-slate-800 dark:text-white"><option value="" disabled>اختر التسجيل</option>{choices.map(x=><option key={x.id} value={x.id}>{x.reciter} — {x.edition}</option>)}</select></label>
 <label className="block font-semibold">السورة<select aria-label="السورة" value={surah} onChange={e=>{stop();setError('');setLoading(false);setSurah(Number(e.target.value));}} className="mt-2 block w-full rounded-xl border border-emerald-200 bg-white p-3 text-gray-900 dark:bg-slate-800 dark:text-white">{ALL_SURAHS.filter(s=>choice?.surahs.includes(s.number)).map(s=><option key={s.number} value={s.number}>{s.number}. {s.name} — {s.verses_count} آية</option>)}</select></label></>}
 {url&&<><div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-950 dark:bg-emerald-900 dark:text-white"><p className="font-bold">{choice.reciter}</p><p>{choice.edition} · {choice.surahs.length} سورة متاحة</p></div>
 <audio key={url} ref={audioRef} src={url} controls preload="none" className="w-full" onPlay={()=>{setPlaying(true);setLoading(false);setError('');sendAudioEvent('requestStopOthers',{except:'tilawa'});sendAudioEvent('notifyStart',{source:'tilawa'});}} onPlaying={()=>setLoading(false)} onPause={()=>{setPlaying(false);setLoading(false);sendAudioEvent('notifyStop',{source:'tilawa'});}} onEnded={()=>{setPlaying(false);setLoading(false);sendAudioEvent('notifyStop',{source:'tilawa'});}} onError={()=>{setPlaying(false);setLoading(false);setError('تعذر تحميل هذا التسجيل من المصدر. يمكنك إعادة المحاولة أو اختيار تسجيل آخر.');}} />
 <button type="button" onClick={play} className="w-full rounded-xl bg-emerald-800 px-4 py-3 font-semibold text-white">{playing?'إيقاف مؤقت':loading?'جاري التحميل…':'تشغيل التلاوة'}</button>
 {error&&<p role="alert" className="rounded-lg bg-amber-50 p-3 text-amber-900">{error}</p>}
 <a href={url} target="_blank" rel="noopener noreferrer" className="block text-sm underline">فتح التسجيل الأصلي مباشرة</a>
 </>}
 <p className="text-sm text-gray-600 dark:text-gray-300">مصدر التلاوات: <a href="https://www.mp3quran.net/ar" target="_blank" rel="noopener noreferrer" className="underline">MP3Quran.net</a> — مصدر مستقل عن مكتبة الشركاء. الاستماع يتطلب اتصالًا بالإنترنت.</p>
 </section>
 <Link to={createPageUrl('Assistant')} className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white p-4 font-semibold text-emerald-900 dark:bg-slate-900 dark:text-emerald-100"><BookOpen className="h-5 w-5"/>الباحث الموثق للقراءة والتفسير</Link>
 </div>;
}
