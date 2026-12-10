import {useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {ExternalLink,Video} from 'lucide-react';
import {loadLiveTv,LIVE_CHANNELS} from '@/lib/radioCatalog';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';

export default function OfficialLivePanel(){
 const list=useQuery({queryKey:['mp3quran-live-tv'],queryFn:()=>loadLiveTv(),retry:false,staleTime:60000});
 const video=useRef(null),[active,setActive]=useState(null),[state,setState]=useState('');
 function stop(){const v=video.current;if(v){v.pause();v.removeAttribute('src');v.load();}setActive(null);setState('');}
 function open(channel){
  const v=video.current;if(!v||!channel)return;
  if(!v.canPlayType('application/vnd.apple.mpegurl')&&!v.canPlayType('application/x-mpegURL')){setState('هذا المتصفح لا يدعم البث HLS المدمج. افتح البث لدى المصدر الرسمي.');return;}
  v.pause();v.src=channel.url;setActive(channel);setState('جاري الاتصال بالبث الحي…');
  v.play().catch(e=>{if(e.name!=='AbortError')setState('تعذر بدء البث. جرّب التشغيل أو افتح المصدر.');});
 }
 useEffect(()=>{
  const v=video.current;
  const unsubscribe=onAudioEvent(({action,except,source})=>{if((action==='requestStopOthers'&&except!=='zekr-live-tv')||(action==='notifyStart'&&source!=='zekr-live-tv')){if(v?.hasAttribute('src'))stop();}});
  return()=>{unsubscribe();if(v){v.pause();v.removeAttribute('src');v.load();}};
 },[]);
 return <section data-testid="official-live-tv" className="space-y-3 rounded-2xl border border-emerald-300 bg-white p-4 text-emerald-950">
  <div><h2 className="flex items-center gap-2 text-xl font-bold"><Video className="h-5 w-5 text-emerald-700"/>البث المباشر من الحرمين</h2><p className="mt-1 text-sm">القناتان المرئيتان من فهرس البث الحي لدى MP3Quran؛ توفر البث يعتمد على المصدر والمتصفح.</p></div>
  <div hidden={!active} className="space-y-2">
   <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{active?.name}</h3><button className="min-h-11 rounded-lg border px-3" type="button" onClick={stop}>إغلاق المشاهدة</button></div>
   <video ref={video} data-testid="official-live-tv-player" controls playsInline preload="none" className="aspect-video w-full rounded-lg bg-black" onPlaying={()=>{setState('البث يعمل');sendAudioEvent('requestStopOthers',{except:'zekr-live-tv'});sendAudioEvent('notifyStart',{source:'zekr-live-tv'});}} onWaiting={()=>{if(!video.current?.paused)setState('جاري تحميل البث…');}} onPause={()=>sendAudioEvent('notifyStop',{source:'zekr-live-tv'})} onError={()=>{if(video.current?.hasAttribute('src'))setState('تعذر تحميل البث. افتح المصدر الرسمي.');}}/>
  </div>
  {state&&<p role="status" className="text-sm">{state}</p>}
  {list.isFetching&&<p role="status">جاري التحقق من روابط القنوات…</p>}
  {list.isError&&<p role="alert" className="text-sm">تعذر جلب فهرس البث الحي. روابط الجهات الناشرة متاحة أدناه.</p>}
  <div className="grid gap-3 sm:grid-cols-2">{LIVE_CHANNELS.map(channel=>{
   const verified=list.data?.find(x=>x.id===channel.id);
   return <article key={channel.id} className="space-y-2 rounded-xl border p-3"><p className="font-bold">{channel.name}</p><p className="text-sm">{channel.channel}</p>
    {verified&&<button type="button" onClick={()=>open(verified)} className="min-h-11 rounded-lg bg-emerald-800 px-3 text-white">تشغيل البث الحي هنا (HLS)</button>}
    <div className="flex flex-wrap gap-3 text-sm"><a className="underline" href={channel.source} target="_blank" rel="noopener noreferrer">المشاهدة لدى MP3Quran</a><a className="inline-flex items-center gap-1 underline" href={channel.official} target="_blank" rel="noopener noreferrer">القناة الرسمية <ExternalLink className="h-3 w-3"/></a></div>
   </article>;
  })}</div>
 </section>;
}
