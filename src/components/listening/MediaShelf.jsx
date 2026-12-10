import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {useInfiniteQuery,useQuery,useQueryClient} from '@tanstack/react-query';
import {Film,Headphones,Play,Search,Heart,ChevronLeft,X} from 'lucide-react';
import MediaArtwork from './MediaArtwork';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';
import {loadPartnerMedia,loadPartnerVideoPage,loadMediaDetails,partnerCatalogUrl,loadPartnerVideoItem} from '@/lib/listeningMedia';
import {findVideos,mergeVideoPages,videoShelves} from '@/lib/videoDiscovery';
import {useListening} from '@/components/listening/ListeningProvider';
import {readVideoLocal,writeVideoLocal,toggleFavorite,saveVideoPosition,savedPosition} from '@/lib/videoLocal';

function releaseVideo(prior){if(!prior)return;try{if(prior.hasAttribute('src')){prior.pause();prior.removeAttribute('src');prior.load();}}catch{}}
function useCallbackVideo(ref){return useCallback(el=>{const prior=ref.current;if(prior&&prior!==el)releaseVideo(prior);ref.current=el;},[ref]);}

const topicButtons=[['all','الكل'],['quran','قرآن وتفسير'],['prayer','العبادات'],['seerah','السيرة'],['lessons','دروس وتذكير']];
const toneFor=c=>Number(c.id)%6;
export default function MediaShelf({type,enabled,discovery=false}){
 const player=useListening(),[selected,setSelected]=useState(null),[video,setVideo]=useState(null),[videoError,setVideoError]=useState(false);
 const isVideo=type==='videos';
 const browse=discovery&&isVideo;
 const [query,setQuery]=useState(''),[topic,setTopic]=useState('all'),[showLibrary,setShowLibrary]=useState(false);
 const [saved,setSaved]=useState(()=>readVideoLocal()),[saveMessage,setSaveMessage]=useState(''),[openingFavorite,setOpeningFavorite]=useState(false),[largeText,setLargeText]=useState(false);
 const queryClient=useQueryClient(),resumeAt=useRef(0);
 function persist(value,message){if(!writeVideoLocal(value)){setSaveMessage('تعذر الحفظ على الجهاز.');return;}setSaved(value);setSaveMessage(message);}
 function remember(){const next=saveVideoPosition(saved,selected,video,videoRef.current?.currentTime);if(!next){setSaveMessage('شغّل المقطع أولًا لحفظ موضع صالح.');return;}persist(next,'تم حفظ موضع المشاهدة على هذا الجهاز.');}

 const detailRef=useRef(null),videoRef=useRef(null);
 function stopVideo(){const el=videoRef.current;if(el){try{el.pause()}catch{}}}
 const bindVideo=useCallbackVideo(videoRef);
 // Suspense hides the old route before its replacement is ready. Release video
 // resources at layout-effect cleanup, not only when the DOM ref detaches.
 useLayoutEffect(()=>()=>releaseVideo(videoRef.current),[]);
 useEffect(()=>{const cleanup=()=>releaseVideo(videoRef.current);window.addEventListener('pagehide',cleanup);return()=>window.removeEventListener('pagehide',cleanup);},[]);
 useEffect(()=>onAudioEvent(({action,except,source})=>{if((action==='requestStopOthers'&&except!=='zekr-video')||(action==='notifyStart'&&source!=='zekr-video'))stopVideo();}),[]);
 function startVideo(){player.stop();sendAudioEvent('requestStopOthers',{except:'zekr-video'});sendAudioEvent('notifyStart',{source:'zekr-video'});}
 useEffect(()=>{if(selected)detailRef.current?.scrollIntoView({block:'start',behavior:'auto'});},[selected]);
 useEffect(()=>{if(video)videoRef.current?.scrollIntoView({block:'nearest',behavior:'auto'});},[video]);
 const list=useQuery({queryKey:['partner-media',type],queryFn:()=>loadPartnerMedia(type),enabled:enabled&&!browse,staleTime:300000,retry:false});
 const pages=useInfiniteQuery({queryKey:['partner-video-discovery'],initialPageParam:1,queryFn:({pageParam,signal})=>loadPartnerVideoPage(pageParam,fetch,signal),getNextPageParam:last=>last.nextPage,enabled:enabled&&browse,staleTime:300000,retry:false});
 const details=useQuery({queryKey:['partner-media-files',selected?.id,type],queryFn:()=>loadMediaDetails(selected),enabled:!!selected,staleTime:300000,retry:false});
 const files=details.data?.files||[];
 const info=details.data||selected;
 const items=useMemo(()=>browse?mergeVideoPages(pages.data?.pages):(list.data||[]),[browse,pages.data,list.data]);
 const matches=useMemo(()=>browse?findVideos(items,query):items,[browse,items,query]);
 const categorized=useMemo(()=>videoShelves(matches),[matches]);
 const shelves=browse?(topic==='all'?(query.trim()?[{key:'all',title:'نتائج البحث',items:matches}]:categorized):categorized.filter(row=>row.key===topic)):[{key:'all',title:null,items:matches}];
 const featured=browse&&topic==='all'&&!query.trim()?items.find(c=>c.description&&c.cover)||items[0]:null;

 const feed=browse?pages:list;
 const total=pages.data?.pages[0]?.total;
 const pick=(c)=>{releaseVideo(videoRef.current);resumeAt.current=0;setSelected(c);setVideo(null);setVideoError(false);setSaveMessage('');};
 function closeDetail(){releaseVideo(videoRef.current);setVideo(null);setSelected(null);setVideoError(false);}
 function openLibrary(){setShowLibrary(v=>!v);}
 async function openFavorite(c){setOpeningFavorite(true);setSaveMessage('');try{const result=await loadPartnerVideoItem(c.id);queryClient.setQueryData(['partner-media-files',c.id,type],result.details);pick(result.card);}catch{setSaveMessage('تعذر جلب المادة المحفوظة من الناشر.');}finally{setOpeningFavorite(false);}}
 function chooseFile(f,i,resume=false){if(f.kind==='audio'){player.start(files,i);return;}player.stop();setVideoError(false);const time=resume?savedPosition(saved,selected,f):0;resumeAt.current=time;if(video?.url===f.url&&videoRef.current){const el=videoRef.current;try{el.currentTime=time;resumeAt.current=0;el.play().catch(()=>setVideoError(true));}catch{setVideoError(true);}return;}setVideo(f);}
 function applyResume(e){const el=e.currentTarget,time=resumeAt.current;resumeAt.current=0;if(time>0&&Number.isFinite(el.duration)&&time<el.duration){try{el.currentTime=time;}catch{setSaveMessage('تعذر استئناف الموضع؛ يمكنك التقديم يدويًا.');}}}

 const queue=shelves.find(row=>row.items.some(c=>c.id===selected?.id))?.items??[];
 const currentIndex=queue.findIndex(c=>c.id===selected?.id);
 const next=browse&&currentIndex>=0?queue[currentIndex+1]:null;
 const previous=browse&&currentIndex>0?queue[currentIndex-1]:null;
 return <section data-testid={isVideo?'partner-video-library':'partner-audio-library'} className="zekr-media-shelf" dir="rtl">
 <div className="zekr-media-topline"><h2>{isVideo?'مرئيات إسلامية من IslamHouse':'دروس ومواد صوتية من IslamHouse'}</h2>{!browse&&isVideo&&<a href="/videos" className="zekr-media-textlink">عرض المكتبة</a>}</div>
 {!enabled&&<p className="zekr-media-muted">اختر تحميل المكتبة من المصدر.</p>}
 {feed.isPending&&enabled&&feed.isFetching&&<p role="status" className="zekr-media-muted">جاري تحميل الفهرس…</p>}
 {feed.isError&&!pages.isFetchNextPageError&&<div role="alert" className="zekr-media-panel"><p>تعذر الاتصال بفهرس المصدر.</p><div className="flex flex-wrap gap-2"><button onClick={()=>feed.refetch()} className="zekr-media-button">إعادة المحاولة</button><a href={partnerCatalogUrl(type)} target="_blank" rel="noopener noreferrer" className="zekr-media-button">فتح فهرس المصدر</a></div></div>}
 {enabled&&feed.isSuccess&&!items.length&&<p>لا توجد مواد في الفهرس الحالي. <a href={partnerCatalogUrl(type)} className="zekr-media-textlink" target="_blank" rel="noopener noreferrer">تصفح المصدر الأصلي</a></p>}
 {browse&&<><div className="space-y-2"><label htmlFor="zekr-video-search" className="sr-only">ابحث في المرئيات المحمّلة</label><div className="zekr-media-search"><Search className="h-5 w-5 shrink-0"/><input id="zekr-video-search" type="search" value={query} maxLength={120} onChange={e=>setQuery(e.target.value)} placeholder="ابحث عن مادة أو مُعدّ"/></div><div className="zekr-media-pills" aria-label="تصنيفات المرئيات">{topicButtons.map(([id,label])=><button type="button" key={id} className="zekr-media-pill" aria-pressed={topic===id} onClick={()=>setTopic(id)}>{label}</button>)}<button type="button" className="zekr-media-pill flex items-center gap-2" aria-pressed={showLibrary} onClick={openLibrary}><Heart className="h-4 w-4"/> مكتبتي{saved.favorites.length?' · '+saved.favorites.length:''}</button></div><p className="zekr-media-muted" aria-live="polite">{query.trim()?matches.length+' نتيجة من '+items.length:items.length+' مادة محمّلة'+(total?' من '+total+' في فهرس المصدر':'')}</p></div>
 <section className="zekr-media-library"><div className="zekr-media-topline"><h3 className="font-semibold text-sm">مكتبتي على هذا الجهاز</h3><span className="zekr-media-muted">محفوظات محلية</span></div>
 {showLibrary&&<><p className="zekr-media-muted">احفظ ما تختاره والموضع على جهازك. لا نرسل سجل المشاهدة إلى الخادم.</p>{!saved.favorites.length&&<p className="zekr-media-muted">لم تحفظ مواد بعد.</p>}</>}
 {saved.favorites.length>0&&<ul>{saved.favorites.map(c=><li key={c.id}><button type="button" disabled={openingFavorite} onClick={()=>openFavorite(c)} className="min-w-0 flex-1 rounded-lg text-right text-sm font-semibold">{c.title}</button><button type="button" aria-label={'إزالة '+c.title+' من المفضلة'} onClick={()=>persist(toggleFavorite(saved,c),'تمت الإزالة.')} className="zekr-media-textlink px-2">إزالة</button></li>)}</ul>}
 {(saved.favorites.length>0||saved.positions.length>0)&&<button type="button" onClick={()=>persist({favorites:[],positions:[]},'تم مسح المحفوظات من هذا الجهاز.')} className="zekr-media-textlink text-right min-h-11">مسح المحفوظات المحلية</button>}{!selected&&saveMessage&&<p role="status" className="zekr-media-muted">{saveMessage}</p>}</section></>}
 {featured&&!selected&&<article className="zekr-media-feature"><div className="min-w-0 space-y-2"><small>من الفهرس الآن</small><h3>{featured.title}</h3>{featured.preparedBy?.length>0&&<p>{featured.preparedBy.join(' · ')}</p>}{featured.description&&<p>{featured.description}</p>}<button type="button" className="zekr-media-button zekr-media-primary" onClick={()=>pick(featured)}><Play className="h-4 w-4"/> عرض المادة</button></div><MediaArtwork title={featured.title} cover={featured.cover} tone={toneFor(featured)}/></article>}
 {selected&&<div ref={detailRef} data-testid={isVideo?'partner-video-detail':'partner-audio-detail'} className="zekr-media-panel"><div className="zekr-media-topline"><span className="zekr-media-kicker">المادة المختارة</span><button type="button" aria-label="إغلاق المادة" onClick={closeDetail} className="zekr-media-button"><X className="h-4 w-4"/> إغلاق</button></div><div className="flex items-center gap-3"><MediaArtwork title={selected.title} cover={selected.cover} tone={toneFor(selected)} compact/><h3>{selected.title}</h3></div>{browse&&<button type="button" aria-pressed={saved.favorites.some(c=>c.id===selected.id)} onClick={()=>persist(toggleFavorite(saved,selected),"تم تحديث المفضلة على هذا الجهاز.")} className="zekr-media-button">{saved.favorites.some(c=>c.id===selected.id)?"إزالة من المفضلة":"حفظ في المفضلة"}</button>}{isVideo&&<div data-testid="publisher-video-metadata" className={"zekr-media-description "+(largeText?"text-lg":"text-sm")}><div className="zekr-media-topline zekr-detail-tools"><p className="font-semibold">تعريف المادة من الناشر</p><label className="zekr-media-text-toggle"><input type="checkbox" checked={largeText} onChange={e=>setLargeText(e.target.checked)}/> نص أكبر</label></div>{info?.description?<p data-testid="publisher-original-description" className="whitespace-pre-wrap break-words">{info.description}</p>:<p>{info?.hasFormattedDescription?'وصف الناشر المنسّق متاح في الصفحة الأصلية.':'لم يوفّر الناشر وصفًا نصيًا لهذه المادة.'}</p>}{info?.preparedBy?.length>0&&<p>الإعداد والمشاركة كما وردت لدى الناشر: {info.preparedBy.join('، ')}</p>}{info?.attachmentCount!==null&&info?.attachmentCount!==undefined&&<p>عدد ملفات المادة: {info.attachmentCount}</p>}<p className="text-xs">المصدر: IslamHouse.com — لا تُولّد الأوصاف بالذكاء الاصطناعي.</p></div>}<a href={selected.url} target="_blank" rel="noopener noreferrer" className="block text-sm underline">المادة الأصلية كاملة — IslamHouse.com</a>
  {browse&&(previous||next)&&<div className="flex gap-2">{previous&&<button type="button" onClick={()=>pick(previous)} className="zekr-media-button">المادة السابقة</button>}{next&&<button type="button" onClick={()=>pick(next)} className="zekr-media-button">المادة التالية</button>}</div>}
 {saveMessage&&<p role="status" className="zekr-media-muted">{saveMessage}</p>}{details.isFetching&&<p role="status">جاري جلب الملفات الأصلية…</p>}
 {details.isError&&<div role="alert"><p>تعذر جلب الملفات؛ يمكنك فتح المصدر الأصلي.</p><button onClick={()=>details.refetch()} className="underline">إعادة المحاولة</button></div>}
 {details.isSuccess&&!files.length&&<p>لا يوجد تسجيل مباشر مدعوم؛ افتح المادة الأصلية.</p>}
 <div className="zekr-media-details-list">{files.map((f,i)=><div key={f.id} className="zekr-media-file"><button type="button" className="zekr-media-button zekr-media-primary" onClick={()=>chooseFile(f,i)}>{f.subtitle}{f.duration?' · '+f.duration:''} — تشغيل</button>{browse&&savedPosition(saved,selected,f)>0&&<button type="button" onClick={()=>chooseFile(f,i,true)} className="zekr-media-button">استئناف الموضع المحفوظ</button>}</div>)}</div>
 {video&&<div className="space-y-2"><video ref={bindVideo} key={video.id} data-testid="partner-video-player" aria-label={selected.title} src={video.url} controls autoPlay playsInline preload="metadata" className="aspect-video w-full rounded-lg bg-black" onPlay={startVideo} onPause={()=>sendAudioEvent('notifyStop',{source:'zekr-video'})} onLoadedMetadata={applyResume} onError={()=>setVideoError(true)}/>
 {browse&&<button type="button" onClick={remember} className="zekr-media-button">حفظ موضع المشاهدة على الجهاز</button>}{video.description&&<p className="whitespace-pre-wrap break-words text-sm">{video.description}</p>}{videoError&&<p role="alert">تعذر تشغيل الفيديو داخل المتصفح. افتح الملف الأصلي أو المادة من المصدر.</p>}
 <div className="flex flex-wrap gap-3 text-sm"><a href={video.url} target="_blank" rel="noopener noreferrer" className="underline">فتح ملف الفيديو الأصلي</a><a href={video.source} target="_blank" rel="noopener noreferrer" className="underline">المصدر الأصلي</a></div></div>}
 </div>}

 {browse&&items.length>0&&!shelves.some(row=>row.items.length>0)&&<p className="zekr-media-muted">لا توجد نتائج في هذا القسم من المواد المحمّلة. يمكنك تحميل المزيد أو تغيير التصنيف.</p>}
 {shelves.filter(row=>row.items.length>0).map(row=><section key={row.key} className="zekr-media-section">
 {row.title&&<div className="zekr-media-section-title"><h3>{row.title}</h3><span>{row.items.length} مادة</span></div>}
 <ul aria-label={row.title||undefined} className={'zekr-media-rail'+(browse&&(query.trim()||topic!=='all')?' zekr-media-grid':'')}>
 {row.items.map(c=><li key={c.id}><button type="button" aria-pressed={selected?.id===c.id} onClick={()=>pick(c)} className="zekr-media-card">
 <div className="zekr-media-card-cover"><MediaArtwork key={c.id} title={c.title} cover={c.cover} kind={isVideo?'video':'audio'} tone={toneFor(c)}/><span className="zekr-media-playmark" aria-hidden="true"><Play className="h-4 w-4 fill-current"/></span></div>
 <span className="zekr-media-card-title">{c.title}</span>
 {browse&&<span className="zekr-media-card-author">{c.preparedBy?.length?c.preparedBy.join(' · '):c.description||'تعريف المادة لدى الناشر'}</span>}
 <span className="zekr-media-card-meta">IslamHouse{browse&&c.attachmentCount!==null?' · '+c.attachmentCount+' ملف':''}</span>
 </button></li>)}</ul></section>)}
 {browse&&(pages.hasNextPage||pages.isFetchNextPageError)&&<div className="space-y-2">{pages.isFetchNextPageError&&<p role="alert">تعذر تحميل الصفحة التالية. المواد السابقة ما زالت متاحة.</p>}<button type="button" disabled={pages.isFetching} onClick={()=>pages.fetchNextPage({cancelRefetch:false})} className="zekr-media-button w-full">{pages.isFetchingNextPage?'جاري التحميل…':pages.isFetchNextPageError?'إعادة محاولة تحميل المزيد':'تحميل المزيد من المرئيات'}<ChevronLeft className="h-4 w-4"/></button></div>}
 </section>
}
