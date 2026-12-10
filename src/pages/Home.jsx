import {useMemo,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {BookOpen,Headphones,Play,Film,Library,Clock,Heart,Users,Search,ArrowLeft} from 'lucide-react';
import {ALL_SURAHS} from '../components/quran/QuranData';
import {loadRecitations} from '@/lib/recitationCatalog';
import {quranTrack} from '@/lib/listeningMedia';
import MediaShelf from '@/components/listening/MediaShelf';
import MediaArtwork from '@/components/listening/MediaArtwork';
import {useListening} from '@/components/listening/ListeningProvider';
import {createPageUrl} from '@/utils';
const shelves=[{title:'قصار السور',sub:'جلسة استماع قصيرة',numbers:[112,113,114,108,109]},{title:'ورد المساء',sub:'اختيارات للاستماع وليست وردًا تعبديًا مأثورًا',numbers:[67,55,36]},{title:'من بداية المصحف',sub:'استماع متسلسل حسب السور',numbers:[1,2,3,4,5,6]}];
const fastLinks=[['Quran','المصحف',BookOpen],['Videos','المرئيات',Film],['Tilawa','التلاوات',Headphones],['Radio','الإذاعات',Headphones],['PrayerTimes','الصلاة',Clock],['NewMuslim','المسلم الجديد',BookOpen],['Tafsir','التفسير',BookOpen],['MemorizationPlan','خطة الحفظ',BookOpen],['Adhkar','الأذكار',Heart],['Kids','الأطفال',Users],['OrphansService','خدمة الأيتام',Heart],['Duaa','الأدعية',Heart]];
const preferred=['المنشاوي','عبد الباسط','الحصري','العفاسي','محمود علي البنا','ماهر المعيقلي'];
function Shelf({title,children}){return <section className="zekr-media-section"><div className="zekr-media-section-title"><h2>{title}</h2></div><ul className="zekr-media-rail">{children}</ul></section>}
function TrackCard({title,subtitle,description,tone,onClick}){return <li><button type="button" className="zekr-media-card" onClick={onClick}><div className="zekr-media-card-cover"><MediaArtwork title={title} kind="quran" tone={tone}/><span className="zekr-media-playmark"><Play className="h-4 w-4 fill-current"/></span></div><strong className="zekr-media-card-title">{title}</strong><span className="zekr-media-card-author">{subtitle}</span>{description&&<span className="zekr-media-card-meta">{description}</span>}</button></li>}
export default function HomePage(){
 const player=useListening(),[name,setName]=useState(''),[selected,setSelected]=useState(''),[partner,setPartner]=useState(false);
 const catalog=useQuery({queryKey:['verified-recitation-catalog'],queryFn:()=>loadRecitations(),staleTime:3600000,retry:false});
 const choices=useMemo(()=>{const all=catalog.data||[];return all.filter(x=>x.edition==='حفص عن عاصم - مرتل');},[catalog.data]);
 const choice=choices.find(x=>x.id===selected)||choices.find(x=>x.reciter.includes('العفاسي'))||choices[0];
 const filtered=choices.filter(c=>c.reciter.includes(name.trim()));
 const reciters=useMemo(()=>{const featured=preferred.map(n=>choices.find(c=>c.reciter.includes(n))).filter(Boolean);return [...new Map([...featured,...choices].map(c=>[c.id,c])).values()].slice(0,8)},[choices]);
 function playlist(numbers){if(!choice)return;const tracks=numbers.filter(n=>choice.surahs.includes(n)).map(n=>quranTrack(choice,ALL_SURAHS.find(s=>s.number===n)));if(tracks.length)player.start(tracks);}
 return <div data-testid="zekr-listening-home" className="zekr-media-page" dir="rtl">
 <header className="zekr-media-hero"><p className="zekr-media-kicker">ذِكر · استماع ومعرفة</p><div><h1>مع القرآن، كل يوم</h1><p className="zekr-media-muted mt-2">تلاوات ومرئيات ومعرفة إسلامية من المصادر الأصلية.</p></div><div className="zekr-media-hero-actions"><button disabled={!choice} onClick={()=>playlist([1])} className="zekr-media-button zekr-media-primary"><Play className="h-4 w-4"/> ابدأ بسورة الفاتحة</button><Link to={createPageUrl('Quran')} className="zekr-media-button">اقرأ القرآن</Link><Link to="/videos" className="zekr-media-button"><Film className="h-4 w-4"/> شاهد المرئيات</Link></div></header>
 <nav aria-label="أقسام ذِكر" className="zekr-media-pills"><Link to="/videos" className="zekr-media-pill">المرئيات</Link><Link to="/tilawa" className="zekr-media-pill">التلاوات</Link><Link to="/radio" className="zekr-media-pill">الإذاعات</Link><Link to="/assistant" className="zekr-media-pill">المصادر الموثقة</Link></nav>
 <div className="zekr-media-quick">{fastLinks.slice(0,8).map(([path,title,Icon])=><Link key={path} to={createPageUrl(path)}><Icon className="h-5 w-5"/>{title}</Link>)}</div>
 {catalog.isFetching&&<p role="status" className="zekr-media-muted">جاري تحميل فهرس القراء…</p>}{catalog.isError&&<button onClick={()=>catalog.refetch()} className="zekr-media-button">إعادة تحميل فهرس القراء</button>}
 {choice&&<>
 <Shelf title="اختر قارئك">{reciters.map((c,i)=><li key={c.id}><button type="button" className="zekr-media-reciter" aria-pressed={choice.id===c.id} onClick={()=>setSelected(c.id)}><MediaArtwork title={c.reciter} kind="quran" tone={i}/><span>{c.reciter}</span></button></li>)}</Shelf>
 <section className="zekr-media-section"><label className="zekr-media-search"><Search className="h-4 w-4"/><input aria-label="البحث عن قارئ" value={name} onChange={e=>setName(e.target.value)} placeholder="البحث عن قارئ"/></label><select aria-label="قارئ القائمة" className="zekr-media-picker" value={choice.id} onChange={e=>setSelected(e.target.value)}>{!filtered.some(x=>x.id===choice.id)&&<option value={choice.id}>{choice.reciter}</option>}{filtered.map(c=><option key={c.id} value={c.id}>{c.reciter}</option>)}</select></section>
 <Shelf title="قوائم التلاوة">{shelves.map((s,i)=><TrackCard key={s.title} title={s.title} subtitle={choice.reciter} description={s.sub} tone={i} onClick={()=>playlist(s.numbers)}/>)}</Shelf>
 <Shelf title="استمع لسورة">{[1,5,18,36,55,67,112,113,114].filter(n=>choice.surahs.includes(n)).map(n=><TrackCard key={n} title={'سورة '+ALL_SURAHS.find(s=>s.number===n).name} subtitle={choice.reciter} tone={n} onClick={()=>playlist([n])}/>)}</Shelf>
 <p className="zekr-media-muted">التسجيلات: <a href="https://www.mp3quran.net/ar" className="zekr-media-textlink">MP3Quran.net</a> — أسماء القراء والروايات من الفهرس، دون صور شخصية غير موثقة.</p></>}
 <section className="space-y-3"><div className="zekr-media-topline"><h2>المكتبة المرئية</h2><Link to="/videos" className="zekr-media-textlink">عرض الكل</Link></div><MediaShelf type="videos" enabled/></section>
 <section className="zekr-media-panel"><h2>المكتبة المسموعة</h2><p className="zekr-media-muted">العناوين والمواد الأصلية من IslamHouse. التحميل عند اختيار التشغيل فقط.</p>{!partner&&<button onClick={()=>setPartner(true)} className="zekr-media-button">تحميل فهرس IslamHouse</button>}</section>
 <MediaShelf type="audios" enabled={partner}/>
 <div className="zekr-media-quick">{fastLinks.slice(8).map(([path,title,Icon])=><Link key={path} to={createPageUrl(path)}><Icon className="h-5 w-5"/>{title}</Link>)}</div>
 <section className="zekr-media-panel"><h2>المكتبة الموثقة</h2><Link to="/assistant" className="zekr-media-textlink inline-flex items-center gap-2">الباحث الموثق <ArrowLeft className="h-4 w-4"/></Link></section>
 </div>;
}
