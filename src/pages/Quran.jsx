import {useState} from 'react';
import {Link} from 'react-router-dom';
import {createPageUrl} from '@/utils';
import {BookOpen,BookMarked,Search,Headphones,Clock,Heart,Users,Share2,Copy,Library,Radio,Award} from 'lucide-react';
import {toast} from 'sonner';
import SurahCard from '../components/quran/SurahCard';
import {ALL_SURAHS} from '../components/quran/QuranData';

const sections=[
 ['Quran','القرآن الكريم',BookOpen,'قراءة السور'],
 ['Tafsir','التفسير الموثق',BookOpen,'التفسير وترجمات المعاني'],
 ['Assistant','الأحاديث',BookMarked,'HadeethEnc'],
 ['Assistant','المكتبة الإسلامية',Library,'IslamHouse'],
 ['Adhkar','الأذكار والأدعية',Heart,'الذكر اليومي'],
 ['PrayerTimes','مواقيت الصلاة',Clock,'حسب الموقع'],
 ['Tilawa','التلاوات',Headphones,'الاستماع إلى القراء'],
 ['Kids','ركن الأطفال',Users,'التعلم والقراءة'],
 ['MemorizationPlan','خطة الحفظ',BookMarked,'متابعة الحفظ'],
 ['Radio','الإذاعات',Radio,'الإذاعات القرآنية'],
];
const official='https://quran.zekr.by.zooka-ai.com';
export default function QuranPage(){
 const [searchQuery,setSearchQuery]=useState('');
 const q=searchQuery.trim();
 const filtered=ALL_SURAHS.filter(s=>s.name.includes(q)||s.transliteration.toLowerCase().includes(q.toLowerCase())||String(s.number).includes(q));
 async function copy(){try{await navigator.clipboard.writeText(official);toast.success('تم نسخ الرابط');}catch{toast.error('تعذر النسخ');}}
 async function share(){try{if(navigator.share)await navigator.share({title:'ذِكر | ZEKR AI',text:'رفيقك مع القرآن والسنة',url:official});else await copy();}catch(e){if(e?.name!=='AbortError')toast.error('تعذرت المشاركة');}}
 return <div data-testid="zekr-quran-home" className="mx-auto max-w-7xl space-y-5 px-3 py-4 sm:px-6 sm:py-8" dir="rtl">
   <section className="relative overflow-hidden rounded-2xl border border-emerald-800 bg-emerald-950 p-5 text-center text-white sm:p-9">
     <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full border border-amber-200/20"/>
     <div aria-hidden="true" className="pointer-events-none absolute -left-8 -top-8 h-48 w-48 rounded-full border border-amber-200/20"/>
     <div className="relative">
       <p className="font-arabic text-xl text-amber-200 sm:text-2xl">بسم الله الرحمن الرحيم</p>
       <h1 className="mt-2 text-3xl font-bold sm:text-5xl">القرآن الكريم</h1>
       <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-emerald-100 sm:text-base">ذِكر — رفيقك مع القرآن والسنة. اقرأ، واستمع، وارجع إلى المصادر الإسلامية الموثقة مجانًا.</p>
       <div className="mt-5 flex flex-wrap justify-center gap-2">
         <a href="#surahs" className="rounded-lg bg-amber-200 px-4 py-3 text-sm font-bold text-emerald-950">ابدأ القراءة</a>
         <Link to={createPageUrl('Assistant')} className="rounded-lg border border-emerald-400 px-4 py-3 text-sm font-semibold text-white">الباحث الموثق</Link>
       </div>
     </div>
   </section>
   <section aria-label="أقسام ذِكر" className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
    {sections.map(([path,title,Icon,description])=>{const card=<><Icon className="mb-2 h-6 w-6 text-emerald-700 dark:text-emerald-300"/><h2 className="text-sm font-bold leading-relaxed sm:text-base">{title}</h2><p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-gray-300">{description}</p></>;const cls="min-w-0 rounded-xl border border-emerald-200 bg-white p-3 text-emerald-950 transition-colors hover:border-emerald-500 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-100 sm:p-4";return path==='Quran'?<a key={title} href="#surahs" className={cls}>{card}</a>:<Link key={title} to={createPageUrl(path)} className={cls}>{card}</Link>;})}
   </section>
   <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center text-emerald-950 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-100">
     <h2 className="font-bold">المصادر الإسلامية الموثقة</h2><p className="mt-2 text-xs" dir="ltr">QuranEnc · HadeethEnc · IslamHouse</p><Link to={createPageUrl('Assistant')} className="mt-2 inline-block text-sm underline">فتح الباحث الموثق</Link>
   </section>
   <section id="surahs" className="scroll-mt-4 space-y-4">
     <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold text-emerald-950 dark:text-white sm:text-2xl">سور القرآن الكريم</h2><span className="text-sm text-gray-600 dark:text-gray-300">114 سورة · 30 جزءًا · 6,236 آية</span></div>
     <div className="relative"><Search aria-hidden="true" className="absolute right-3 top-3 h-5 w-5 text-emerald-700"/><input aria-label="ابحث عن سورة بالاسم أو الرقم" placeholder="ابحث عن سورة بالاسم أو الرقم..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} className="w-full rounded-xl border border-emerald-200 bg-white py-3 pl-3 pr-10 text-gray-900 dark:border-emerald-800 dark:bg-slate-900 dark:text-white"/></div>
     <div className="flex flex-wrap gap-2 text-sm"><Link className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-900" to={createPageUrl('Bookmarks')}>المفضلة</Link><Link className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-900" to={createPageUrl('Reciters')}>المقرئون</Link><Link className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-900" to={createPageUrl('Achievements')}><Award className="ml-1 inline h-4 w-4"/>الإنجازات</Link><Link className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-900" to={createPageUrl('Assistant')}>البحث في المصادر</Link></div>
     <div data-testid="surah-list" className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">{filtered.map(s=><SurahCard key={s.number} surah={s}/>)}</div>
     {!filtered.length&&<p role="status" className="rounded-xl bg-white p-5 text-center text-gray-700">لم يتم العثور على سورة مطابقة.</p>}
   </section>
   <section className="rounded-xl border border-emerald-200 bg-white p-4 text-emerald-950 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-100">
     <h2 className="font-bold">القراءة دون اتصال</h2><p className="mt-2 text-sm">يمكن تنزيل النصوص الموثقة المتاحة للقراءة دون اتصال، أما الاسترجاع الجديد فيحتاج إلى الإنترنت. مواد IslamHouse الكاملة تُفتح في المصدر الأصلي.</p><Link className="mt-3 inline-block underline" to={createPageUrl('Assistant')}>إعداد المكتبة دون اتصال</Link>
   </section>
   <section className="rounded-xl border border-emerald-200 bg-white p-5 text-center text-emerald-950 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-100">
     <h2 className="font-bold">صدقة جارية</h2><p className="mt-2 text-sm">على روح المرحومة جزبية عبد الرحيم هارون علي. اللهم اغفر لها وارحمها وعافها واعف عنها.</p><p className="mt-2 text-sm">محتوى الشركاء متاح مجانًا. شارك رابط ذِكر مع من تحب.</p>
     <div className="mt-4 flex flex-wrap justify-center gap-2"><button onClick={share} className="rounded-lg bg-emerald-800 px-4 py-3 text-sm text-white"><Share2 className="ml-1 inline h-4 w-4"/>مشاركة التطبيق</button><button onClick={copy} className="rounded-lg border border-emerald-300 px-4 py-3 text-sm"><Copy className="ml-1 inline h-4 w-4"/>نسخ الرابط</button></div>
   </section>
 </div>;
}
