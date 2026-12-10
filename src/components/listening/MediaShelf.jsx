import {useEffect,useMemo,useRef,useState} from 'react';
import {useInfiniteQuery,useQuery,useQueryClient} from '@tanstack/react-query';
import {Film,Headphones,Play} from 'lucide-react';
import {loadPartnerMedia,loadPartnerVideoPage,loadMediaDetails,partnerCatalogUrl,loadPartnerVideoItem} from '@/lib/listeningMedia';
import {findVideos,mergeVideoPages,videoShelves} from '@/lib/videoDiscovery';
import {useListening} from '@/components/listening/ListeningProvider';
import {readVideoLocal,writeVideoLocal,toggleFavorite,saveVideoPosition,savedPosition} from '@/lib/videoLocal';

export default function MediaShelf({type,enabled,discovery=false}){
 const player=useListening(),[selected,setSelected]=useState(null),[video,setVideo]=useState(null),[videoError,setVideoError]=useState(false);
 const isVideo=type==='videos';
 const browse=discovery&&isVideo;
 const [query,setQuery]=useState('');
 const [saved,setSaved]=useState(()=>readVideoLocal()),[saveMessage,setSaveMessage]=useState(''),[openingFavorite,setOpeningFavorite]=useState(false),[largeText,setLargeText]=useState(false);
 const queryClient=useQueryClient(),resumeAt=useRef(0);
 function persist(value,message){if(!writeVideoLocal(value)){setSaveMessage('تعذر الحفظ على الجهاز.');return;}setSaved(value);setSaveMessage(message);}
 function remember(){const next=saveVideoPosition(saved,selected,video,videoRef.current?.currentTime);if(!next){setSaveMessage('شغّل المقطع أولًا لحفظ موضع صالح.');return;}persist(next,'تم حفظ موضع المشاهدة على هذا الجهاز.');}

 const detailRef=useRef(null),videoRef=useRef(null);
 useEffect(()=>{if(selected)detailRef.current?.scrollIntoView({block:'start',behavior:'auto'});},[selected]);
 useEffect(()=>{if(video)videoRef.current?.scrollIntoView({block:'nearest',behavior:'auto'});},[video]);
 const list=useQuery({queryKey:['partner-media',type],queryFn:()=>loadPartnerMedia(type),enabled:enabled&&!browse,staleTime:300000,retry:false});
 const pages=useInfiniteQuery({queryKey:['partner-video-discovery'],initialPageParam:1,queryFn:({pageParam,signal})=>loadPartnerVideoPage(pageParam,fetch,signal),getNextPageParam:last=>last.nextPage,enabled:enabled&&browse,staleTime:300000,retry:false});
 const details=useQuery({queryKey:['partner-media-files',selected?.id,type],queryFn:()=>loadMediaDetails(selected),enabled:!!selected,staleTime:300000,retry:false});
 const files=details.data?.files||[];
 const info=details.data||selected;
 const items=useMemo(()=>browse?mergeVideoPages(pages.data?.pages):(list.data||[]),[browse,pages.data,list.data]);
 const matches=useMemo(()=>browse?findVideos(items,query):items,[browse,items,query]);
 const shelves=browse&&!query.trim()?videoShelves(matches):[{key:'all',title:browse?'نتائج البحث':null,items:matches}];
 const feed=browse?pages:list;
 const total=pages.data?.pages[0]?.total;
 const pick=(c)=>{resumeAt.current=0;setSelected(c);setVideo(null);setVideoError(false);setSaveMessage('');};
 async function openFavorite(c){setOpeningFavorite(true);setSaveMessage('');try{const result=await loadPartnerVideoItem(c.id);queryClient.setQueryData(['partner-media-files',c.id,type],result.details);pick(result.card);}catch{setSaveMessage('تعذر جلب المادة المحفوظة من الناشر.');}finally{setOpeningFavorite(false);}}
 function chooseFile(f,i,resume=false){if(f.kind==='audio'){player.start(files,i);return;}player.stop();setVideoError(false);const time=resume?savedPosition(saved,selected,f):0;resumeAt.current=time;if(video?.url===f.url&&videoRef.current){const el=videoRef.current;try{el.currentTime=time;resumeAt.current=0;el.play().catch(()=>setVideoError(true));}catch{setVideoError(true);}return;}setVideo(f);}
 function applyResume(e){const el=e.currentTarget,time=resumeAt.current;resumeAt.current=0;if(time>0&&Number.isFinite(el.duration)&&time<el.duration){try{el.currentTime=time;}catch{setSaveMessage('تعذر استئناف الموضع؛ يمكنك التقديم يدويًا.');}}}

 const queue=shelves.find(row=>row.items.some(c=>c.id===selected?.id))?.items??[];
 const currentIndex=queue.findIndex(c=>c.id===selected?.id);
 const next=browse&&currentIndex>=0?queue[currentIndex+1]:null;
 const previous=browse&&currentIndex>0?queue[currentIndex-1]:null;
 return <section data-testid={isVideo?'partner-video-library':'partner-audio-library'} className="space-y-3" dir="rtl">
 <h2 className="text-lg font-bold text-emerald-950 dark:text-emerald-100">{isVideo?'مرئيات إسلامية من IslamHouse':'دروس ومواد صوتية من IslamHouse'}</h2>
 {!enabled&&<p className="text-sm">اختر تحميل المكتبة من المصدر.</p>}
 {feed.isPending&&enabled&&feed.isFetching&&<p role="status">جاري تحميل الفهرس…</p>}
 {feed.isError&&!pages.isFetchNextPageError&&<div role="alert" className="space-y-2"><p>تعذر الاتصال بفهرس المصدر.</p><button onClick={()=>feed.refetch()} className="rounded-lg border px-3 py-2 underline">إعادة المحاولة</button> <a href={partnerCatalogUrl(type)} target="_blank" rel="noopener noreferrer" className="underline">فتح فهرس المصدر</a></div>}
 {enabled&&feed.isSuccess&&!items.length&&<p>لا توجد مواد في الفهرس الحالي. <a href={partnerCatalogUrl(type)} className="underline" target="_blank" rel="noopener noreferrer">تصفح المصدر الأصلي</a></p>}
 {browse&&<section className="space-y-2 rounded-xl border p-3"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">مكتبتي على هذا الجهاز</h3><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={largeText} onChange={e=>setLargeText(e.target.checked)}/> نص أكبر</label></div><p className="text-xs">لا نحفظ سجل المشاهدة تلقائيًا. يمكنك حفظ المواد والموضع بنفسك، ولا تُرسل هذه القائمة إلى الخادم.</p>{saved.favorites.length>0&&<ul className="space-y-2">{saved.favorites.map(c=><li key={c.id} className="flex flex-wrap items-center gap-2"><button type="button" disabled={openingFavorite} onClick={()=>openFavorite(c)} className="min-h-11 flex-1 rounded-lg border p-2 text-right">{c.title}</button><button type="button" aria-label={'إزالة '+c.title+' من المفضلة'} onClick={()=>persist(toggleFavorite(saved,c),'تمت الإزالة.')} className="min-h-11 px-2 underline">إزالة</button></li>)}</ul>}{(saved.favorites.length>0||saved.positions.length>0)&&<button type="button" onClick={()=>persist({favorites:[],positions:[]},'تم مسح المحفوظات من هذا الجهاز.')} className="min-h-11 text-sm underline">مسح المحفوظات المحلية</button>}{saveMessage&&<p role="status" className="text-sm">{saveMessage}</p>}</section>}
 {browse&&items.length>0&&<div className="rounded-2xl border border-emerald-200 p-3">
 <label htmlFor="zekr-video-search" className="block text-sm font-semibold">ابحث في المرئيات المحمّلة</label>
 <input id="zekr-video-search" type="search" value={query} maxLength={120} onChange={e=>setQuery(e.target.value)} placeholder="اسم الموضوع أو المقطع أو المُعدّ" className="mt-2 min-h-11 w-full rounded-lg border bg-transparent px-3"/>
 <p className="mt-2 text-sm text-emerald-800 dark:text-emerald-200" aria-live="polite">{query.trim()?matches.length+' نتيجة من '+items.length:items.length+' مادة محمّلة'+(total?' من '+total+' في فهرس المصدر':'')}</p>
 </div>}
 {browse&&query.trim()&&!matches.length&&items.length>0&&<p>لا توجد نتائج في المواد المحمّلة. يمكنك تحميل المزيد أو تصفح المصدر.</p>}
 {shelves.filter(row=>row.items.length>0).map(row=><div key={row.key} className="space-y-2">
 {row.title&&<h3 className="text-base font-bold">{row.title}</h3>}
 <ul aria-label={row.title||undefined} className={browse&&query.trim()?'grid grid-cols-2 gap-3 md:grid-cols-4':'flex snap-x gap-3 overflow-x-auto pb-2'}>
 {row.items.map(c=><li key={c.id} className={'min-w-0 '+(browse&&query.trim()?'':'w-44 shrink-0 snap-start sm:w-56')}><button type="button" aria-pressed={selected?.id===c.id} onClick={()=>pick(c)} className={'flex h-full w-full min-w-0 flex-col rounded-2xl border bg-white p-3 text-right text-emerald-950 dark:bg-slate-900 dark:text-white '+(selected?.id===c.id?'border-emerald-700 ring-2 ring-emerald-400':'border-emerald-200 dark:border-emerald-800')}>
 <div className="relative mb-3 grid aspect-video place-items-center rounded-xl bg-emerald-100 text-emerald-800">{isVideo?<Film className="h-9 w-9"/>:<Headphones className="h-9 w-9"/>}{browse&&c.cover&&<img src={c.cover} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full rounded-xl object-cover" onError={(e)=>{e.currentTarget.hidden=true;}}/>}<span className="absolute bottom-2 left-2 grid h-8 w-8 place-items-center rounded-full bg-emerald-800 text-white"><Play className="h-4 w-4"/></span></div>
 <span className="font-semibold text-sm leading-relaxed">{c.title}</span>{browse&&<><span className={"mt-2 line-clamp-3 leading-relaxed text-gray-600 dark:text-gray-300 "+(largeText?"text-base":"text-xs")}>{c.description||(c.hasFormattedDescription?'الوصف الأصلي متاح لدى الناشر':'لم يوفّر الناشر وصفًا نصيًا في الفهرس')}</span>{c.preparedBy.length>0&&<span className="mt-1 line-clamp-2 text-xs">{c.preparedBy.join(' · ')}</span>}</>}<span className="mt-auto pt-2 text-xs text-emerald-700 dark:text-emerald-300">IslamHouse.com{browse&&c.attachmentCount!==null?' · '+c.attachmentCount+' ملف':''}</span></button></li>)}
 </ul></div>)}
 {browse&&(pages.hasNextPage||pages.isFetchNextPageError)&&<div className="space-y-2">{pages.isFetchNextPageError&&<p role="alert">تعذر تحميل الصفحة التالية. المواد السابقة ما زالت متاحة.</p>}<button type="button" disabled={pages.isFetching} onClick={()=>pages.fetchNextPage({cancelRefetch:false})} className="min-h-11 rounded-lg border px-4 py-2 disabled:opacity-60">{pages.isFetchingNextPage?'جاري التحميل…':pages.isFetchNextPageError?'إعادة محاولة تحميل المزيد':'تحميل المزيد من المرئيات'}</button></div>}
 {selected&&<div ref={detailRef} data-testid={isVideo?'partner-video-detail':'partner-audio-detail'} className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 text-gray-900 dark:bg-slate-900 dark:text-white"><h3 className="font-bold">{selected.title}</h3>{browse&&<button type="button" aria-pressed={saved.favorites.some(c=>c.id===selected.id)} onClick={()=>persist(toggleFavorite(saved,selected),"تم تحديث المفضلة على هذا الجهاز.")} className="min-h-11 rounded-lg border px-3">{saved.favorites.some(c=>c.id===selected.id)?"إزالة من المفضلة":"حفظ في المفضلة"}</button>}{isVideo&&<div data-testid="publisher-video-metadata" className={"space-y-2 rounded-lg bg-emerald-50 p-3 leading-relaxed dark:bg-emerald-950 "+(largeText?"text-lg":"text-sm")}><p className="font-semibold">تعريف المادة من الناشر</p>{info?.description?<p data-testid="publisher-original-description" className="whitespace-pre-wrap break-words">{info.description}</p>:<p>{info?.hasFormattedDescription?'وصف الناشر المنسّق متاح في الصفحة الأصلية.':'لم يوفّر الناشر وصفًا نصيًا لهذه المادة.'}</p>}{info?.preparedBy?.length>0&&<p>الإعداد والمشاركة كما وردت لدى الناشر: {info.preparedBy.join('، ')}</p>}{info?.attachmentCount!==null&&info?.attachmentCount!==undefined&&<p>عدد ملفات المادة: {info.attachmentCount}</p>}<p className="text-xs">المصدر: IslamHouse.com — لا تُولّد الأوصاف بالذكاء الاصطناعي.</p></div>}<a href={selected.url} target="_blank" rel="noopener noreferrer" className="block text-sm underline">المادة الأصلية كاملة — IslamHouse.com</a>
  {browse&&(previous||next)&&<div className="flex gap-2">{previous&&<button type="button" onClick={()=>pick(previous)} className="min-h-11 rounded-lg border px-3">المادة السابقة</button>}{next&&<button type="button" onClick={()=>pick(next)} className="min-h-11 rounded-lg border px-3">المادة التالية</button>}</div>}
 {details.isFetching&&<p role="status">جاري جلب الملفات الأصلية…</p>}
 {details.isError&&<div role="alert"><p>تعذر جلب الملفات؛ يمكنك فتح المصدر الأصلي.</p><button onClick={()=>details.refetch()} className="underline">إعادة المحاولة</button></div>}
 {details.isSuccess&&!files.length&&<p>لا يوجد تسجيل مباشر مدعوم؛ افتح المادة الأصلية.</p>}
 {files.map((f,i)=><div key={f.id} className="flex flex-wrap items-center gap-2"><button type="button" className="min-h-11 rounded-lg border border-emerald-200 px-3 py-2 text-sm" onClick={()=>chooseFile(f,i)}>{f.subtitle}{f.duration?' · '+f.duration:''} — تشغيل</button>{browse&&savedPosition(saved,selected,f)>0&&<button type="button" onClick={()=>chooseFile(f,i,true)} className="min-h-11 rounded-lg border px-3 py-2 text-sm">استئناف الموضع المحفوظ</button>}</div>)}
 {video&&<div className="space-y-2"><video ref={videoRef} key={video.id} data-testid="partner-video-player" aria-label={selected.title} src={video.url} controls autoPlay playsInline preload="metadata" className="aspect-video w-full rounded-lg bg-black" onPlay={player.stop} onLoadedMetadata={applyResume} onError={()=>setVideoError(true)}/>
 {browse&&<button type="button" onClick={remember} className="min-h-11 rounded-lg border px-3">حفظ موضع المشاهدة على الجهاز</button>}{video.description&&<p className="whitespace-pre-wrap break-words text-sm">{video.description}</p>}{videoError&&<p role="alert">تعذر تشغيل الفيديو داخل المتصفح. افتح الملف الأصلي أو المادة من المصدر.</p>}
 <div className="flex flex-wrap gap-3 text-sm"><a href={video.url} target="_blank" rel="noopener noreferrer" className="underline">فتح ملف الفيديو الأصلي</a><a href={video.source} target="_blank" rel="noopener noreferrer" className="underline">المصدر الأصلي</a></div></div>}
 </div>}
 </section>
}
