import {useState,useEffect} from 'react';
import {Link} from 'react-router-dom';
import {Bell,CheckCircle2,BookOpen} from 'lucide-react';
import {usePrayer} from '@/components/prayer/PrayerProvider';
import ReminderSettings from '@/components/prayer/ReminderSettings';
import {HABITS,HABIT_IDS,localDay,readDaily,toggleDaily} from '@/lib/dailyWorship';
export default function NotificationsPage(){
 const {calendar,now}=usePrayer();
 const day=localDay(now,calendar?.zone||Intl.DateTimeFormat().resolvedOptions().timeZone);
 const [record,setRecord]=useState(()=>({day,items:readDaily('habits',day,HABIT_IDS)}));
 const [error,setError]=useState('');
 const items=record.day===day?record.items:readDaily('habits',day,HABIT_IDS);
 const isFriday=new Date(day+'T12:00:00Z').getUTCDay()===5;
 useEffect(()=>{const reload=()=>setRecord({day,items:readDaily('habits',day,HABIT_IDS)});reload();window.addEventListener('storage',reload);return()=>window.removeEventListener('storage',reload);},[day]);
 function toggle(id){try{setRecord({day,items:toggleDaily('habits',day,id,HABIT_IDS)});setError('');}catch{setError('تعذر الحفظ على هذا الجهاز؛ لم يُسجل التغيير.');}}
 return <div data-testid="worship-center" className="mx-auto max-w-4xl space-y-5 px-3 py-5 sm:px-6" dir="rtl">
  <header className="rounded-2xl bg-emerald-950 p-6 text-white">
   <Bell className="h-8 w-8 text-amber-200"/><h1 className="mt-3 text-2xl font-bold sm:text-3xl">وردك اليومي والتذكيرات</h1>
   <p className="mt-2 text-sm text-emerald-100">نظّم أوقاتك مع الصلاة والقرآن والذكر، واختر ما ترغب أن يذكّرك به ذِكر.</p>
   <nav className="mt-4 flex flex-wrap gap-3 text-sm text-amber-200"><a href="#daily-habits" className="underline">متابعة اليوم</a><a href="#reminder-preferences" className="underline">الإشعارات</a><Link to="/PrayerTimes" className="underline">مواقيت الصلاة والأذان</Link></nav>
  </header>
  <section id="daily-habits" className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 text-gray-900 dark:bg-slate-900 dark:text-white dark:border-emerald-900" data-testid="daily-habits">
   <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-bold"><CheckCircle2 className="h-5 w-5 text-emerald-700"/> سجل العبادات الشخصي</h2><time dateTime={day} dir="ltr" className="text-sm">{day}</time></div>
   <p className="text-sm">تسجيل اختياري يدوي على هذا الجهاز فقط، دون إرسال للسحابة أو احتساب أجر أو تقييم ديني. لكل يوم سجل مستقل.</p>
   <div className="grid gap-2 sm:grid-cols-2">{HABITS.filter(([id])=>id!=='friday'||isFriday).map(([id,label])=><label key={id} className="flex min-h-11 items-center gap-3 rounded-lg border border-emerald-100 px-3 py-2 dark:border-emerald-900"><input type="checkbox" data-testid={'habit-'+id} checked={items.includes(id)} onChange={()=>toggle(id)}/>{label}</label>)}</div>
   {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
   <div className="flex flex-wrap gap-4 text-sm"><Link to="/Quran" className="underline"><BookOpen className="inline h-4 w-4 ml-1"/>المصحف</Link><Link to="/Adhkar" className="underline">الأذكار</Link><Link to="/MemorizationPlan" className="underline">خطة الحفظ</Link><Link to="/Duaa" className="underline">الأدعية</Link></div>
  </section>
  <div id="reminder-preferences"><ReminderSettings/></div>
 </div>;
}
