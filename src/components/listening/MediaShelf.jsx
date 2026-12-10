import {useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Film,Headphones,Play} from 'lucide-react';
import {loadPartnerMedia,loadMediaFiles} from '@/lib/listeningMedia';
import {useListening} from '@/components/listening/ListeningProvider';

export default function MediaShelf({type,enabled,grid=false}){
 const player=useListening(),[selected,setSelected]=useState(null),[video,setVideo]=useState(null),[videoError,setVideoError]=useState(false);
 const isVideo=type==='videos';
 const detailRef=useRef(null),videoRef=useRef(null);
 useEffect(()=>{if(selected)detailRef.current?.scrollIntoView({block:'start',behavior:'auto'});},[selected]);
 useEffect(()=>{if(video)videoRef.current?.scrollIntoView({block:'nearest',behavior:'auto'});},[video]);
 const list=useQuery({queryKey:['partner-media',type],queryFn:()=>loadPartnerMedia(type),enabled,staleTime:300000,retry:false});
 const details=useQuery({queryKey:['partner-media-files',selected?.id,type],queryFn:()=>loadMediaFiles(selected),enabled:!!selected,staleTime:300000,retry:false});
 const files=details.data||[];
 const items=list.data||[];
 return <section data-testid={isVideo?'partner-video-library':'partner-audio-library'} className="space-y-3" dir="rtl">
 <h2 className="text-lg font-bold text-emerald-950 dark:text-emerald-100">{isVideo?'مرئيات إسلامية من IslamHouse':'دروس ومواد صوتية من IslamHouse'}</h2>
 {!enabled&&<p className="text-sm">اختر تحميل المكتبة من المصدر.</p>}
 {list.isFetching&&<p role="status">جاري تحميل الفهرس…</p>}
 {list.isError&&<div role="alert" className="space-y-2"><p>تعذر الاتصال بفهرس المصدر.</p><button onClick={()=>list.refetch()} className="rounded-lg border px-3 py-2 underline">إعادة المحاولة</button> <a href={'https://islamhouse.com/ar/'+type+'/'} target="_blank" rel="noopener noreferrer" className="underline">فتح فهرس المصدر</a></div>}
 {enabled&&list.isSuccess&&!items.length&&<p>لا توجد مواد في الفهرس الحالي. <a href={'https://islamhouse.com/ar/'+type+'/'} className="underline" target="_blank" rel="noopener noreferrer">تصفح المصدر الأصلي</a></p>}
 <div className={grid?'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3':'flex snap-x gap-3 overflow-x-auto pb-2'}>
 {items.map(c=><button type="button" key={c.id} aria-pressed={selected?.id===c.id} onClick={()=>{setSelected(c);setVideo(null);setVideoError(false);}} className={'flex min-w-0 flex-col rounded-2xl border bg-white p-3 text-right text-emerald-950 dark:bg-slate-900 dark:text-white '+(grid?'w-full':'w-40 shrink-0 snap-start sm:w-52')+' '+(selected?.id===c.id?'border-emerald-700 ring-2 ring-emerald-400':'border-emerald-200 dark:border-emerald-800')}>
 <div className="relative mb-3 grid aspect-video place-items-center rounded-xl bg-emerald-100 text-emerald-800">{isVideo?<Film className="h-9 w-9"/>:<Headphones className="h-9 w-9"/>}<span className="absolute bottom-2 left-2 grid h-8 w-8 place-items-center rounded-full bg-emerald-800 text-white"><Play className="h-4 w-4"/></span></div>
 <span className="font-semibold text-sm leading-relaxed">{c.title}</span><span className="mt-auto pt-2 text-xs text-emerald-700 dark:text-emerald-300">IslamHouse.com</span></button>)}
 </div>
 {selected&&<div ref={detailRef} data-testid={isVideo?'partner-video-detail':'partner-audio-detail'} className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 text-gray-900 dark:bg-slate-900 dark:text-white"><h3 className="font-bold">{selected.title}</h3><a href={selected.url} target="_blank" rel="noopener noreferrer" className="block text-sm underline">المادة الأصلية كاملة — IslamHouse.com</a>
 {details.isFetching&&<p role="status">جاري جلب الملفات الأصلية…</p>}
 {details.isError&&<div role="alert"><p>تعذر جلب الملفات؛ يمكنك فتح المصدر الأصلي.</p><button onClick={()=>details.refetch()} className="underline">إعادة المحاولة</button></div>}
 {details.isSuccess&&!files.length&&<p>لا يوجد تسجيل مباشر مدعوم؛ افتح المادة الأصلية.</p>}
 {files.map((f,i)=><button type="button" key={f.id} className="ml-2 min-h-11 rounded-lg border border-emerald-200 px-3 py-2 text-sm" onClick={()=>{if(f.kind==='audio'){player.start(files,i);}else{player.stop();setVideoError(false);setVideo(f);}}}>{f.subtitle} — تشغيل</button>)}
 {video&&<div className="space-y-2"><video ref={videoRef} key={video.id} data-testid="partner-video-player" aria-label={selected.title} src={video.url} controls autoPlay playsInline preload="metadata" className="aspect-video w-full rounded-lg bg-black" onPlay={player.stop} onError={()=>setVideoError(true)}/>
 {videoError&&<p role="alert">تعذر تشغيل الفيديو داخل المتصفح. افتح الملف الأصلي أو المادة من المصدر.</p>}
 <div className="flex flex-wrap gap-3 text-sm"><a href={video.url} target="_blank" rel="noopener noreferrer" className="underline">فتح ملف الفيديو الأصلي</a><a href={video.source} target="_blank" rel="noopener noreferrer" className="underline">المصدر الأصلي</a></div></div>}
 </div>}
 </section>
}
