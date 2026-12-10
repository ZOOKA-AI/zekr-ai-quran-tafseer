import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {Play,Pause,SkipBack,SkipForward,X} from 'lucide-react';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';
import {queueIndex} from '@/lib/listeningMedia';
import MediaArtwork from './MediaArtwork';
const Context=createContext(null);
const format=n=>Number.isFinite(n)&&n>=0?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
export function ListeningProvider({children}){
 const audio=useRef(null),state=useRef({queue:[],index:-1}),[queue,setQueue]=useState([]),[index,setIndex]=useState(-1),[playing,setPlaying]=useState(false),[elapsed,setElapsed]=useState(0),[duration,setDuration]=useState(0),[error,setError]=useState(''),[autoNext,setAutoNext]=useState(false);
 const automatic=useRef(false);
 const track=queue[index];
 function stop(){audio.current?.pause();setPlaying(false);}
 function start(items,i=0){
  const item=items[i],a=audio.current;if(!a||!item||item.kind!=='audio')return;
  // Public source URLs are constructed by the validated catalog, never from arbitrary user input.
  if(!/^https:\/\/(?:[a-z0-9-]+\.)*mp3quran\.net\/|^https:\/\/d[0-9]+\.islamhouse\.com\//i.test(item.url))return;
  stop();state.current={queue:items,index:i};setQueue(items);setIndex(i);setElapsed(0);setDuration(0);setError('');
  a.src=item.url;a.play().catch(e=>{if(e.name!=='AbortError')setError('تعذر التشغيل من المصدر. أعد المحاولة.');});
 }
 function move(delta){const s=state.current,i=queueIndex(s.index,s.queue.length,delta);if(i!==-1)start(s.queue,i);}
 function toggle(){const a=audio.current;if(!a||!state.current.queue.length)return;if(a.paused){setError('');a.play().catch(()=>setError('تعذر التشغيل من المصدر.'));}else a.pause();}
 function close(){stop();audio.current?.removeAttribute('src');audio.current?.load();state.current={queue:[],index:-1};setQueue([]);setIndex(-1);setError('');}
 useEffect(()=>onAudioEvent(({action,except,source})=>{if((action==='requestStopOthers'&&except!=='zekr-listening')||(action==='notifyStart'&&source!=='zekr-listening'))audio.current?.pause();}),[]);
 useEffect(()=>{if(!track||!('mediaSession' in navigator)||typeof MediaMetadata==='undefined')return;try{navigator.mediaSession.metadata=new MediaMetadata({title:track.title,artist:track.subtitle,album:'ذِكر'});for(const [name,fn] of [['play',()=>audio.current?.play().catch(()=>{})],['pause',()=>audio.current?.pause()],['previoustrack',()=>move(-1)],['nexttrack',()=>move(1)]])navigator.mediaSession.setActionHandler(name,fn);}catch{}return()=>{try{for(const n of ['play','pause','previoustrack','nexttrack'])navigator.mediaSession.setActionHandler(n,null);navigator.mediaSession.metadata=null;}catch{}};},[track]);
 return <Context.Provider value={{start,stop,track,playing}}>
 {children}
 <audio data-testid="persistent-audio" ref={audio} preload="none" onTimeUpdate={e=>setElapsed(e.currentTarget.currentTime)} onDurationChange={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)} onPlaying={()=>{setPlaying(true);setError('');sendAudioEvent('requestStopOthers',{except:'zekr-listening'});sendAudioEvent('notifyStart',{source:'zekr-listening'});}} onPause={()=>{setPlaying(false);sendAudioEvent('notifyStop',{source:'zekr-listening'});}} onEnded={()=>{setPlaying(false);if(automatic.current)move(1);}} onError={()=>{if(state.current.queue.length){setPlaying(false);setError('تعذر تحميل التسجيل الأصلي.');}}}/>
 {track&&<><div aria-hidden="true" className="h-36 sm:h-28"/><section data-testid="persistent-mini-player" dir="rtl" className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-30 border-t border-emerald-700 bg-emerald-950 px-3 py-2 text-white shadow-lg lg:bottom-0"><div className="mx-auto max-w-5xl space-y-1"><div className="flex items-center gap-2"><MediaArtwork title={track.title} cover={track.cover} kind={track.provider==='MP3Quran.net'?'quran':'audio'} tone={track.surah??0} compact/><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{track.title}</p><p className="truncate text-xs text-emerald-200">{track.subtitle}</p></div><button aria-label="السابق" disabled={index<=0} onClick={()=>move(-1)} className="p-2 disabled:opacity-30"><SkipBack className="h-4 w-4"/></button><button aria-label={playing?'إيقاف مؤقت':'تشغيل'} onClick={toggle} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-200 text-emerald-950">{playing?<Pause className="h-5 w-5"/>:<Play className="h-5 w-5"/>}</button><button aria-label="التالي" disabled={index>=queue.length-1} onClick={()=>move(1)} className="p-2 disabled:opacity-30"><SkipForward className="h-4 w-4"/></button><button aria-label="إغلاق المشغل" onClick={close} className="p-2"><X className="h-4 w-4"/></button></div>
 <div className="flex items-center gap-2" dir="ltr"><span className="text-[11px]">{format(elapsed)}</span><input aria-label="تقدم التلاوة" type="range" min="0" max={duration||1} value={Math.min(elapsed,duration||1)} step=".1" disabled={!duration} onChange={e=>{if(audio.current)audio.current.currentTime=Number(e.target.value);}} className="min-w-0 flex-1 accent-amber-200"/><span className="text-[11px]">{format(duration)}</span></div>
 <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]"><a href={track.source} target="_blank" rel="noopener noreferrer" className="underline">{track.provider}</a><label className="flex items-center gap-1"><input type="checkbox" checked={autoNext} onChange={e=>{automatic.current=e.target.checked;setAutoNext(e.target.checked);}}/> تشغيل التالي تلقائيًا</label><span>{index+1}/{queue.length}</span></div>{error&&<p role="alert" className="text-xs text-amber-200">{error}</p>}</div></section></>}
 </Context.Provider>;
}
export function useListening(){const v=useContext(Context);if(!v)throw Error('missing-listening-provider');return v;}
