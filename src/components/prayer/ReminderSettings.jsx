import {Link} from 'react-router-dom';
import {Bell,Clock} from 'lucide-react';
import {usePrayer} from '@/components/prayer/PrayerProvider';
import {reminderEvents,clockText,dateKey} from '@/lib/prayerClock';
const card='rounded-2xl border border-emerald-200 bg-white p-4 text-gray-900 dark:bg-slate-900 dark:text-white dark:border-emerald-900';
const toggle='flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-emerald-100 px-3 py-2 dark:border-emerald-900';
const button='inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';
const choices=[['prayers','الصلوات الخمس'],['morning','أذكار الصباح (بعد الفجر)'],['evening','أذكار المساء (بعد العصر)'],['afterPrayer','أذكار بعد الصلاة'],['dua','الدعاء'],['reading','ورد القرآن'],['memorization','الحفظ والمراجعة'],['istighfar','الاستغفار'],['salawat','الصلاة على النبي ﷺ'],['friday','سورة الكهف يوم الجمعة'],['bedtime','أذكار النوم']];
const times=[['dua','duaHour','وقت الدعاء الاختياري',true],['reading','readingHour','وقت الورد الاختياري',true],['memorization','memorizationHour','وقت الحفظ',false],['istighfar','istighfarHour','وقت الاستغفار',false],['salawat','salawatHour','وقت الصلاة على النبي ﷺ',false],['bedtime','bedtimeHour','وقت النوم',false]];
export default function ReminderSettings(){
 const {settings:s,update,calendar,now,status,notifications,testNotification,permission,scheduleAvailable}=usePrayer();
 const events=scheduleAvailable?reminderEvents(calendar,s).filter(e=>e.at>now).slice(0,12):[];
 const state=permission==='granted'?'مسموح':permission==='denied'?'مرفوض من المتصفح':permission==='unsupported'?'غير مدعوم':'لم يُطلب بعد';
 return <div data-testid="reminder-settings" className="space-y-4" dir="rtl">
  <section className={card}>
   <h2 className="flex items-center gap-2 font-bold"><Bell className="h-5 w-5 text-emerald-700"/> إعدادات التذكير</h2>
   <p className="mt-2 text-sm">اختياراتك محفوظة على هذا الجهاز. تعمل التنبيهات عند فتح التطبيق وظهور صفحته؛ التنبيهات المجدولة عند إغلاق التطبيق أو قفل الشاشة غير مضمونة وغير مفعّلة كخدمة خلفية.</p>
   <label className={toggle+' mt-3'}><input data-testid="reminders-enabled" type="checkbox" checked={s.enabled} onChange={e=>update({enabled:e.target.checked})}/>تفعيل التذكيرات داخل التطبيق</label>
   <p className="mt-2 text-xs">إذن إشعارات الجهاز: {state}</p>
   <div className="mt-3 flex flex-wrap gap-2">
    <button type="button" className={button} onClick={notifications}>السماح بإشعارات الجهاز</button>
    <button type="button" className="min-h-11 rounded-lg border px-3 text-sm disabled:opacity-50" disabled={!s.deviceNotifications||permission!=='granted'} onClick={testNotification}>إشعار تجريبي</button>
   </div>
   <label className={toggle+' mt-3'}><input type="checkbox" checked={s.deviceNotifications&&permission==='granted'} onChange={e=>e.target.checked?void notifications():update({deviceNotifications:false})}/>عرض إشعارات الجهاز عند حلول الموعد</label>
   {status&&<p role="status" className="mt-3 text-sm">{status}</p>}
   <div className="mt-4 grid gap-2 sm:grid-cols-2">{choices.map(([key,label])=><label className={toggle} key={key}><input type="checkbox" checked={!!s[key]} onChange={e=>update({[key]:e.target.checked})}/>{label}</label>)}</div>
   <div className="mt-4 grid gap-3 sm:grid-cols-2">{times.filter(([key])=>s[key]).map(([key,field,label,auto])=><div key={key}><label className="block text-sm">{label}<input aria-label={label} type="time" className="mt-1 block min-h-11 w-full rounded-lg border bg-transparent px-3" value={s[field]} onChange={e=>{if(e.target.value||auto)update({[field]:e.target.value});}}/></label>{auto&&<button type="button" className="mt-1 text-xs underline" onClick={()=>update({[field]:''})}>استخدام الوقت المقترح المرتبط بالصلاة</button>}</div>)}</div>
   <p className="mt-4 text-xs">الأوقات الاختيارية للتذكير ليست مواقيت شرعية حصرية. مواقيت الصلاة تأتي من المصدر حسب الموقع وطريقة الحساب؛ راجع مسجدك والجهة المحلية.</p>
  </section>
  <section className={card}>
   <h2 className="flex items-center gap-2 font-bold"><Clock className="h-5 w-5"/> التذكيرات القادمة</h2>
   {!s.enabled?<p className="mt-2 text-sm">التذكيرات متوقفة. فعّلها من الإعدادات أعلاه.</p>:!scheduleAvailable?<p className="mt-2 text-sm">لا توجد مواقيت صالحة حاليًا. <Link className="underline" to="/PrayerTimes">اضبط الموقع وحدّث المواقيت</Link>.</p>:events.length?<div className="mt-3 divide-y divide-emerald-100 dark:divide-emerald-900">{events.map(e=><div className="flex items-center justify-between gap-3 py-3" key={e.id}><Link to={e.route} className="min-w-0 flex-1 text-sm font-medium hover:underline">{e.title}</Link><span dir="ltr" className="shrink-0 text-xs">{dateKey(e.at,calendar.zone)} · {clockText(e.at,calendar.zone)}</span></div>)}</div>:<p className="mt-2 text-sm">لا توجد مواعيد قادمة في الجدول الحالي.</p>}
  </section>
 </div>;
}
