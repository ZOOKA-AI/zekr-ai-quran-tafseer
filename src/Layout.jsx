import {ListeningProvider} from '@/components/listening/ListeningProvider';
import {RadioProvider} from '@/pages/Radio';
import './mediaExperience.css';
import React from 'react';
import {Link} from 'react-router-dom';
import {createPageUrl} from '@/utils';
import {BookOpen,BookMarked,Home,User,Clock,MessageSquare,Mic,Sparkles,Volume2,Users,Book,Scroll,Star,Menu,X,Heart,Bell,Film,Sun,Moon} from 'lucide-react';
import {PrayerProvider,PrayerQuickCard} from '@/components/prayer/PrayerProvider';
import OfflineIndicator from '@/components/offline/OfflineIndicator';
import ThemeToggle from '@/components/ui/theme-toggle';
import SystemStatus from '@/components/system/SystemStatus';
import {Toaster} from 'sonner';
import {useAuth} from '@/lib/AuthContext';
import {prefetchPage} from '@/lib/lazyPages';

export default function Layout({children,currentPageName}){
 const {user,isAuthenticated}=useAuth();
 const isAdmin=isAuthenticated&&user?.role==='admin';
 const [menuOpen,setMenuOpen]=React.useState(false);
 const menuButton=React.useRef(null);
 const mediaRoute=['Home','Videos'].includes(currentPageName);
 const [mediaMode,setMediaMode]=React.useState(()=>{try{return localStorage.getItem('zekr:media-theme')==='light'?'light':'dark'}catch{return 'dark'}});
 function toggleMediaMode(){const next=mediaMode==='dark'?'light':'dark';setMediaMode(next);try{localStorage.setItem('zekr:media-theme',next)}catch{}}

 React.useEffect(()=>{setMenuOpen(false);},[currentPageName]);
 React.useEffect(()=>{if(!menuOpen)return;const key=e=>{if(e.key==='Escape'){setMenuOpen(false);menuButton.current?.focus();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[menuOpen]);
  const navItems = [
    { name: 'الرئيسية', path: 'Home', icon: Home },
    { name: 'القرآن', path: 'Quran', icon: BookOpen },
    { name: 'المرئيات', path: 'Videos', icon: Film },
    { name: 'المسلم الجديد', path: 'NewMuslim', icon: BookOpen },
    { name: 'التفسير', path: 'Tafsir', icon: BookOpen },
    { name: 'قصص الأنبياء', path: 'Prophets', icon: Book },
    { name: 'السيرة', path: 'Seerah', icon: Scroll },
    { name: 'فضائل القرآن', path: 'QuranVirtues', icon: Star },
    { name: 'الأطفال', path: 'Kids', icon: Users },
    { name: 'قائمة التنفيذ', path: 'ImplementationChecklist', icon: BookMarked },
    { name: 'مخطط المشروع', path: 'ProjectChart', icon: Clock },
    { name: 'الإحصائيات', path: 'Stats', icon: Clock },
    { name: 'خطة الحفظ', path: 'MemorizationPlan', icon: BookOpen },
    { name: 'الإنجازات', path: 'Achievements', icon: Sparkles },
    { name: 'الراديو', path: 'Radio', icon: Volume2 },
    { name: 'التلاوة', path: 'Tilawa', icon: Volume2 },
    { name: 'المقرئين', path: 'Reciters', icon: Mic },
    { name: 'الأدعية', path: 'Duaa', icon: Sparkles },
    { name: 'الأذكار', path: 'Adhkar', icon: BookOpen },
    { name: 'الخطوط', path: 'Calligraphy', icon: Sparkles },
    { name: 'الباحث الموثق', path: 'Assistant', icon: MessageSquare },
    { name: 'مواقيت الصلاة', path: 'PrayerTimes', icon: Clock },
    { name: 'حسابي', path: 'Profile', icon: User },
    { name: 'المفضلة', path: 'Bookmarks', icon: BookMarked },
    { name: 'خدمة الأيتام', path: 'OrphansService', icon: Heart },
    { name: 'وردي والتذكيرات', path: 'Notifications', icon: Bell },
  ];


 const publicItems=navItems.filter(i=>!['ImplementationChecklist','ProjectChart'].includes(i.path));
 const displayNavItems=isAdmin?[...publicItems,...navItems.filter(i=>['ImplementationChecklist','ProjectChart'].includes(i.path)),{name:'لوحة الإدارة',path:'AdminDashboard',icon:User}]:publicItems;
 const primary=publicItems.filter(i=>['Home','Quran','Videos','Tafsir','Assistant'].includes(i.path));
 const mobile=publicItems.filter(i=>['Home','Quran','Videos','Assistant','Profile'].includes(i.path));
 const navLink=(item,compact=false)=>{const Icon=item.icon;const active=currentPageName===item.path;return <Link key={item.path} to={createPageUrl(item.path)} aria-current={active?'page':undefined} onPointerEnter={()=>prefetchPage(item.path)} onFocus={()=>prefetchPage(item.path)} onClick={()=>setMenuOpen(false)} className={'flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500 '+(compact?'flex-1 flex-col justify-center gap-1 text-[11px]':'text-sm')+' '+(active?'bg-emerald-100 text-emerald-950 dark:bg-emerald-800 dark:text-white':'text-emerald-950 hover:bg-emerald-50 dark:text-emerald-100 dark:hover:bg-emerald-900')}><Icon className="h-4 w-4 shrink-0"/><span>{compact&&item.path==='Assistant'?'الباحث':item.name}</span></Link>;};
 return <PrayerProvider><ListeningProvider><div className={"min-h-screen min-w-0 "+(mediaRoute?"zekr-media-shell":"bg-[#f5f8f5] text-gray-900 dark:bg-slate-950 dark:text-white")} data-media-mode={mediaRoute?mediaMode:undefined} dir="rtl">
   <Toaster position="top-center" richColors visibleToasts={2}/>
   <style>{`@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700;800&display=swap'); body{font-family:Cairo,system-ui,sans-serif}.font-arabic{font-family:Amiri,serif;line-height:2}.font-urdu{font-family:'Noto Nastaliq Urdu',serif}`}</style>
   <a href="#main-content" className="sr-only focus:not-sr-only focus:block focus:p-2">انتقل إلى المحتوى</a>
   <header data-testid="zekr-header" className="border-b border-emerald-200 bg-emerald-950 text-white">
     <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
       <Link to={createPageUrl('Quran')} className="flex min-w-0 items-center gap-2 text-white">
         <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-200/50 bg-emerald-800 text-amber-100"><BookOpen className="h-6 w-6"/></span>
         <span className="whitespace-nowrap text-lg font-bold">ذِكر <span className="text-xs font-medium text-amber-200" dir="ltr">ZEKR AI</span></span>
       </Link>
       <nav aria-label="التنقل الرئيسي" className="hidden gap-1 rounded-xl bg-white p-1 lg:flex dark:bg-slate-900">{primary.map(i=>navLink(i))}</nav>
       <div className="zekr-header-tools flex items-center gap-1 rounded-lg bg-white/95 text-emerald-900"><SystemStatus/>{mediaRoute?<button type="button" className="grid h-11 w-10 place-items-center rounded-lg" aria-label={mediaMode==='dark'?'تفعيل الوضع الفاتح':'تفعيل الوضع الداكن'} onClick={toggleMediaMode}>{mediaMode==='dark'?<Sun className="h-5 w-5"/>:<Moon className="h-5 w-5"/>}</button>:<ThemeToggle/>}<button ref={menuButton} type="button" aria-label={menuOpen?'إغلاق القائمة':'فتح القائمة'} aria-expanded={menuOpen} aria-controls="zekr-menu" onClick={()=>setMenuOpen(v=>!v)} className="grid h-11 w-11 place-items-center rounded-lg text-emerald-900 hover:bg-emerald-100">{menuOpen?<X/>:<Menu/>}</button></div>
     </div>
     {menuOpen&&<nav id="zekr-menu" aria-label="جميع الأقسام" className="mx-auto grid max-w-7xl grid-cols-2 gap-1 rounded-b-xl bg-white px-3 py-3 sm:grid-cols-3 lg:grid-cols-5 dark:bg-slate-900">{displayNavItems.map(i=>navLink(i))}</nav>}
   </header>
   <RadioProvider>
   <OfflineIndicator/>
   {['Home','Quran'].includes(currentPageName)&&<div data-zm-prayer={mediaRoute?true:undefined} className="mx-auto max-w-7xl px-3 pt-3"><PrayerQuickCard/></div>}
   <main id="main-content" className="min-w-0">{children}</main>
      {/* Official project identity and source credits */}
      <footer dir="rtl" className="mt-16 bg-emerald-950 text-emerald-50 border-t border-emerald-800">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <div className="mb-8 border-b border-emerald-800 pb-8 text-center">
            <p className="font-arabic text-3xl text-amber-200">﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾</p>
            <p className="mt-2 text-sm text-emerald-200">المزمل، الآية ٤</p>
            <p className="mt-3 text-emerald-100">اللهم اجعلنا من أهل القرآن وخاصته</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-amber-200">ذِكر | Zekr AI</h2>
              <p className="leading-relaxed text-emerald-100">مشروع إسلامي مفتوح المصدر من ZOOKA AI، لخدمة القرآن الكريم والتلاوات والتفسير والمعرفة الإسلامية. محتوى الشركاء متاح للمستخدمين مجانًا.</p>
              <p className="text-sm text-emerald-200">صدقة جارية — جزبية عبد الرحيم هارون علي</p>
              <a className="block break-all underline hover:text-amber-200" href="https://quran.zekr.by.zooka-ai.com" dir="ltr">quran.zekr.by.zooka-ai.com</a>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-amber-200">التعاون ومصادر المحتوى</h2>
              <p className="text-sm leading-relaxed text-emerald-100">شراكة استخدام المحتوى مع IslamHouse وفق تأكيد كتابي بتاريخ ٧ ديسمبر ٢٠٢٦ وشروط المصادر؛ لا تعني اعتمادًا شرعيًا شاملًا للتطبيق.</p>
              <ul className="space-y-2">
                <li><a className="underline hover:text-amber-200" href="https://quranenc.com/">QuranEnc.com</a> — ترجمات المعاني والتفسير</li>
                <li><a className="underline hover:text-amber-200" href="https://hadeethenc.com/">HadeethEnc.com</a> — الأحاديث وشروحها</li>
                <li><a className="underline hover:text-amber-200" href="https://islamhouse.com/">IslamHouse.com</a> — المكتبة الإسلامية</li>
              </ul>
              <p className="text-xs leading-relaxed text-emerald-200">يلتزم المشروع بنقل نصوص الشركاء كما نُشرت، مع التوثيق بجوار كل مادة وعدم إعادة صياغتها بالذكاء الاصطناعي.</p>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-amber-200">التطوير والتواصل</h2>
              <p className="text-emerald-100">ZOOKA AI — الإمارات العربية المتحدة</p>
              <a className="block break-all underline hover:text-amber-200" href="mailto:info@zooka-ai.com" dir="ltr">info@zooka-ai.com</a>
              <a className="block underline hover:text-amber-200" href="https://zooka-ai.com/">الموقع الرسمي لـ ZOOKA AI</a>
              <a className="block underline hover:text-amber-200" href="https://github.com/ZOOKA-AI/zekr-ai-quran-tafseer">المستودع الرسمي على GitHub</a>
              <a className="block underline hover:text-amber-200" href="https://github.com/ZOOKA-AI/zekr-ai-quran-tafseer/blob/main/LICENSE">رخصة الكود MIT</a>
              <p className="text-xs leading-relaxed text-emerald-200">للإبلاغ عن أخطاء التطبيق تواصل معنا. ولأخطاء مواد الشركاء تواصل مباشرة مع <a href="mailto:admin@islamhouse.com" className="underline">admin@islamhouse.com</a>. حقوق المواد الأصلية محفوظة لأصحابها وفق شروطهم.</p>
            </section>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-800 pt-5 text-xs text-emerald-200">
            <span dir="ltr">© {new Date().getFullYear()} ZOOKA AI · Zekr AI</span>
            <span>المصدر أولًا • أمانة النص • معرفة متاحة للجميع</span>
          </div>
        </div>
      </footer>
   <nav aria-label="التنقل السريع" className="sticky bottom-0 z-20 flex gap-1 border-t border-emerald-200 bg-white px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:hidden dark:bg-slate-900 dark:border-emerald-800">{mobile.map(i=>navLink(i,true))}</nav>
   </RadioProvider>
 </div></ListeningProvider></PrayerProvider>;
}
