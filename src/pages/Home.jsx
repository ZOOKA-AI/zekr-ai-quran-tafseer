import {useMemo,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {BookOpen,Headphones,Play,Film,Library,Clock,Heart,Users,Search,ArrowLeft} from 'lucide-react';
import {ALL_SURAHS} from '../components/quran/QuranData';
import {loadRecitations} from '@/lib/recitationCatalog';
import {loadPartnerMedia,loadMediaFiles,quranTrack} from '@/lib/listeningMedia';
import {useListening} from '@/components/listening/ListeningProvider';
import {createPageUrl} from '@/utils';
const shelves=[{title:'قصار السور',sub:'جلسة استماع قصيرة',numbers:[112,113,114,108,109]},{title:'ورد المساء',sub:'اختيارات للاستماع وليست وردًا تعبديًا مأثورًا',numbers:[67,55,36]},{title:'من بداية المصحف',sub:'استماع متسلسل حسب السور',numbers:[1,2,3,4,5,6]}];
const fastLinks=[['Quran','المصحف',BookOpen],['Tafsir','التفسير',BookOpen],['PrayerTimes','الصلاة',Clock],['Adhkar','الأذكار',Heart],['Kids','الأطفال',Users],['OrphansService','خدمة الأيتام',Heart],['MemorizationPlan','خطة الحفظ',BookOpen],['Radio','الإذاعات',Headphones],['Stats','الإحصائيات',Library],['Duaa','الأدعية',Heart]];
function Shelf({title,children}){return <section className="space-y-3"><h2 className="text-lg font-bold text-emerald-950 dark:text-emerald-100">{title}</h2><div className="flex snap-x gap-3 overflow-x-auto pb-2">{children}</div></section>}
const tile='flex w-40 shrink-0 snap-start flex-col rounded-2xl border border-emerald-200 bg-white p-3 text-right text-emerald-950 dark:border-emerald-800 dark:bg-slate-900 dark:text-white sm:w-52';
function MediaShelf({type,enabled}){
 const player=useListening(),[selected,setSelected]=useState(null),[video,setVideo]=useState(null);
 const list=useQuery({queryKey:['partner-media',type],queryFn:()=>loadPartnerMedia(type),enabled,staleTime:300000,retry:false});
 const details=useQuery({queryKey:['partner-media-files',selected?.id,type],queryFn:()=>loadMediaFiles(selected),enabled:!!selected,staleTime:300000,retry:false});
 const files=details.data||[];
 return <section className="space-y-3"><Shelf title={type==='audios'?'دروس ومواد صوتية من IslamHouse':'مرئيات إسلامية من IslamHouse'}>
 {!enabled&&<p className="text-sm">اختر تحميل المكتبة من المصدر.</p>}{list.isFetching&&<p role="status">جاري تحميل الفهرس…</p>}{list.isError&&<button onClick={()=>list.refetch()} className="underline">تعذر الاتصال — إعادة المحاولة</button>}
 {(list.data||[]).map(c=><button key={c.id} onClick={()=>{setSelected(c);setVideo(null);}} className={tile}><div className="mb-3 grid aspect-video place-items-center rounded-xl bg-emerald-100 text-emerald-800">{type==='audios'?<Headphones/>:<Film/>}</div><span className="font-semibold text-sm leading-relaxed">{c.title}</span><span className="mt-auto pt-2 text-xs text-emerald-700 dark:text-emerald-300">IslamHouse.com</span></button>)}
 </Shelf>{selected&&<div data-testid={type==="audios"?"partner-audio-detail":"partner-video-detail"} className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 text-gray-900 dark:bg-slate-900 dark:text-white"><h3 className="font-bold">{selected.title}</h3><a href={selected.url} target="_blank" rel="noopener noreferrer" className="block text-sm underline">المادة الأصلية كاملة — IslamHouse.com</a>
 {details.isFetching&&<p role="status">جاري جلب الملفات الأصلية…</p>}{details.isError&&<p role="alert">تعذر جلب الملفات؛ يمكنك فتح المصدر الأصلي.</p>}
 {details.isSuccess&&!files.length&&<p>لا يوجد تسجيل مباشر مدعوم؛ افتح المادة الأصلية.</p>}
 {files.map((f,i)=><button key={f.id} className="ml-2 rounded-lg border border-emerald-200 px-3 py-2 text-sm" onClick={()=>{if(f.kind==='audio'){player.start(files,i);}else{player.stop();setVideo(f);}}}>{f.subtitle} — تشغيل</button>)}
 {video&&<div><video key={video.id} src={video.url} controls playsInline preload="none" className="w-full rounded-lg bg-black" onPlay={player.stop}/><a href={video.source} className="text-xs underline">المصدر الأصلي</a></div>}
 </div>}</section>
}
export default function HomePage(){
 const player=useListening(),[name,setName]=useState(''),[selected,setSelected]=useState(''),[partner,setPartner]=useState(false);
 const catalog=useQuery({queryKey:['verified-recitation-catalog'],queryFn:()=>loadRecitations(),staleTime:3600000,retry:false});
 const choices=useMemo(()=>{const all=catalog.data||[];return all.filter(x=>x.edition==='حفص عن عاصم - مرتل');},[catalog.data]);
 const choice=choices.find(x=>x.id===selected)||choices.find(x=>x.reciter.includes('العفاسي'))||choices[0];
 const filtered=choices.filter(c=>c.reciter.includes(name.trim()));
 function playlist(numbers){if(!choice)return;const tracks=numbers.filter(n=>choice.surahs.includes(n)).map(n=>quranTrack(choice,ALL_SURAHS.find(s=>s.number===n)));if(tracks.length)player.start(tracks);}
 return <div data-testid="zekr-listening-home" className="mx-auto max-w-7xl space-y-7 px-3 py-5 sm:px-6" dir="rtl">
 <header className="rounded-3xl bg-emerald-950 p-6 text-white sm:p-9"><p className="text-sm text-amber-200">ذِكر | استماع ومعرفة</p><h1 className="mt-2 text-3xl font-bold sm:text-5xl">رفيقك مع القرآن والسنة</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-100">اختر تلاوة أو مادة من المصدر الأصلي. لا إعلانات داخلية ولا توليد للنصوص الإسلامية.</p><div className="mt-5 flex flex-wrap gap-2"><button disabled={!choice} onClick={()=>playlist([1])} className="flex items-center gap-2 rounded-xl bg-amber-200 px-4 py-3 font-bold text-emerald-950 disabled:opacity-60"><Play className="h-4 w-4"/>ابدأ بسورة الفاتحة</button><Link to={createPageUrl('Quran')} className="rounded-xl border border-emerald-400 px-4 py-3">اقرأ القرآن</Link></div></header>
 <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{fastLinks.map(([path,title,Icon])=><Link key={path} to={createPageUrl(path)} className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white p-3 text-sm font-semibold text-emerald-950 dark:bg-slate-900 dark:text-emerald-100"><Icon className="h-5 w-5 shrink-0 text-emerald-700"/>{title}</Link>)}</div>
 {catalog.isFetching&&<p role="status">جاري تحميل فهرس القراء…</p>}{catalog.isError&&<button onClick={()=>catalog.refetch()} className="underline">إعادة تحميل فهرس القراء</button>}
 {choice&&<><section className="space-y-2"><h2 className="font-bold text-lg">اختر القارئ لقوائمك</h2><label className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white p-2 text-gray-900"><Search className="h-4 w-4"/><input aria-label="البحث عن قارئ" value={name} onChange={e=>setName(e.target.value)} placeholder="اسم القارئ" className="w-full bg-transparent p-1 outline-none"/></label><select aria-label="قارئ القائمة" className="w-full rounded-xl border border-emerald-200 bg-white p-3 text-gray-900" value={choice.id} onChange={e=>setSelected(e.target.value)}>{!filtered.some(x=>x.id===choice.id)&&<option value={choice.id}>{choice.reciter}</option>}{filtered.map(c=><option key={c.id} value={c.id}>{c.reciter}</option>)}</select></section>
 <Shelf title="قوائم التلاوة">{shelves.map((s,i)=><button key={s.title} className={tile} onClick={()=>playlist(s.numbers)}><div className={'mb-3 grid aspect-square place-items-center rounded-xl '+['bg-emerald-900 text-amber-200','bg-amber-100 text-emerald-900','bg-emerald-100 text-emerald-900'][i]}><BookOpen className="h-10 w-10"/><Play className="h-5 w-5"/></div><strong>{s.title}</strong><span className="mt-1 text-xs text-gray-600 dark:text-gray-300">{s.sub}</span><span className="mt-auto pt-2 text-xs">{choice.reciter}</span></button>)}</Shelf>
 <Shelf title="استمع لسورة">{[1,5,18,36,55,67,112,113,114].filter(n=>choice.surahs.includes(n)).map(n=><button className={tile} key={n} onClick={()=>playlist([n])}><div className="mb-2 grid aspect-video place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Play/></div><strong>سورة {ALL_SURAHS.find(s=>s.number===n).name}</strong><span className="text-xs">{choice.reciter}</span></button>)}</Shelf><p className="text-xs text-gray-600 dark:text-gray-300">مصدر التسجيلات القرآنية: <a href="https://www.mp3quran.net/ar" className="underline">MP3Quran.net</a> (مصدر مستقل). لا نغيّر التسجيلات أو نخلط القراء.</p></>}
 <section className="rounded-2xl bg-emerald-50 p-4 text-emerald-950 dark:bg-emerald-900 dark:text-white"><h2 className="font-bold">مكتبة الشريك المسموعة والمرئية</h2><p className="mt-1 text-sm">يُسترجع العنوان الأصلي، وتُعرض الملفات المتاحة كما نُشرت، مع رابط المادة الكاملة. لا تُحمّل الوسائط حتى تختار تشغيلها.</p>{!partner&&<button onClick={()=>setPartner(true)} className="mt-3 rounded-xl bg-emerald-800 px-4 py-2 text-white">تحميل فهرس IslamHouse</button>}</section>
 <MediaShelf type="audios" enabled={partner}/><MediaShelf type="videos" enabled={partner}/>
 <section className="rounded-2xl border border-emerald-200 bg-white p-4 text-emerald-950 dark:bg-slate-900 dark:text-white"><h2 className="font-bold">الأحاديث والترجمات والمكتبة المحفوظة</h2><Link to={createPageUrl('Assistant')} className="mt-2 inline-flex items-center gap-2 underline">الباحث الموثق <ArrowLeft className="h-4 w-4"/></Link></section>
 </div>;
}
