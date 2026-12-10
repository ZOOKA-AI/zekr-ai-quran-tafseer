import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {toast} from 'sonner';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';
import {readSettings,saveSettings,getCachedCalendar,cacheCalendar,fetchCalendar,reminderEvents,dueEvents,selectedAdhan,ADHAN_SOURCE,ADHANS,nextPrayer,dateKey,clockText,calendarUsable,PRAYER_SETTINGS_KEY} from '@/lib/prayerClock';
const C=createContext(null);
export function PrayerProvider({children}){
 const [settings,setSettings]=useState(()=>readSettings()),[calendar,setCalendar]=useState(()=>getCachedCalendar()),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[audioLabel,setAudioLabel]=useState(''),[playing,setPlaying]=useState(false),[ready,setReady]=useState(false),[now,setNow]=useState(Date.now());
 const audio=useRef(null),request=useRef(0),inflight=useRef(false),scheduleValid=useRef(true),seen=useRef(new Set()),armed=useRef(false),settingsRef=useRef(settings),calendarRef=useRef(calendar);
 settingsRef.current=settings;calendarRef.current=calendar;
 const [scheduleRevision,setScheduleRevision]=useState(0),[permission,setPermission]=useState(()=>typeof Notification==='undefined'?'unsupported':Notification.permission);
 const scheduleAvailable=scheduleValid.current&&!inflight.current&&calendarUsable(calendar,settings,now);
 function setScheduleValid(v){scheduleValid.current=v;setScheduleRevision(n=>n+1);}
 function update(p){const n={...settingsRef.current,...p};try{saveSettings(n);settingsRef.current=n;setSettings(n);return true;}catch{setStatus('تعذر حفظ الإعدادات على هذا الجهاز.');return false;}}
 function stop(){audio.current?.pause();setPlaying(false);}
 async function play(prayer='Fajr'){
  const a=audio.current,item=selectedAdhan(settingsRef.current,prayer);if(!a||!item)return;
  a.pause();a.src=item.url;a.volume=settingsRef.current.volume;setAudioLabel(item.name);
  try{await a.play();armed.current=true;setReady(true);return true;}catch{setStatus('المتصفح منع التشغيل أو تعذر الاتصال. اضغط معاينة الأذان.');return false;}
 }
 async function refresh(location=calendarRef.current?.location,method=settingsRef.current.method){
  if(!location)return false;const seq=++request.current;inflight.current=true;setScheduleValid(false);setBusy(true);setStatus('جارٍ تحديث مواقيت الصلاة…');
  try{const c=await fetchCalendar(location,method);if(seq!==request.current)return false;calendarRef.current=c;setCalendar(c);setScheduleValid(true);try{cacheCalendar(c);}catch{}setStatus('تم تحديث المواقيت من المصدر');return true;}catch{if(seq===request.current)setStatus('تعذر التحديث. تم تعليق التذكيرات حتى التحقق من المواقيت مجددًا.');return false;}finally{if(seq===request.current){inflight.current=false;setBusy(false);}}
 }
 async function locate(){
  if(!navigator.geolocation){setStatus('حدد المدينة يدويًا');return false;}
  setBusy(true);
  return new Promise(resolve=>navigator.geolocation.getCurrentPosition(async p=>resolve(await refresh({kind:'coordinates',lat:p.coords.latitude,lon:p.coords.longitude})),()=>{setBusy(false);setStatus('الموقع غير متاح. حدد المدينة يدويًا.');resolve(false);},{timeout:10000,maximumAge:60000,enableHighAccuracy:false}));
 }
 async function systemRegistration(){
  if(!('serviceWorker' in navigator))return null;
  const r=await navigator.serviceWorker.register('/offline-library-sw.js',{scope:'/'});
  if(r.active)return r;
  let timeout;try{return await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('worker-not-ready')),12000);})]);}finally{clearTimeout(timeout);}
 }
 async function notifications(){
  if(!('Notification' in window)){setPermission('unsupported');setStatus('هذا المتصفح لا يدعم إشعارات النظام. يمكنك استخدام التذكيرات داخل التطبيق.');return false;}
  try{
   const p=await Notification.requestPermission();setPermission(p);
   if(p!=='granted'){setStatus('لم تُمنح صلاحية إشعارات الجهاز. راجع إعدادات المتصفح.');return false;}
   await systemRegistration();
   if(!update({deviceNotifications:true}))return false;
   setStatus('تم السماح بإشعارات الجهاز أثناء فتح التطبيق. فعّل التذكيرات العامة لتلقيها في مواعيدها.');return true;
  }catch{setStatus('تعذر تهيئة إشعارات الجهاز؛ تظل التذكيرات داخل التطبيق متاحة.');return false;}
 }
 async function testNotification(){
  if(!settingsRef.current.deviceNotifications||typeof Notification==='undefined'||Notification.permission!=='granted'){setStatus('فعّل إذن إشعارات الجهاز أولًا.');return false;}
  try{const r=await systemRegistration();if(r?.active)await r.showNotification('ذِكر — إشعار تجريبي',{body:'هذا اختبار لإعدادات الإشعارات، وليس موعد عبادة.',tag:'zekr-test-notification',data:{route:'/Notifications'}});else new Notification('ذِكر — إشعار تجريبي',{body:'اختبار الإشعارات'});
  setStatus('تم طلب عرض إشعار تجريبي من نظام الجهاز.');return true;}catch{setStatus('تعذر عرض إشعار الجهاز. راجع إذن المتصفح.');return false;}
 }
 useEffect(()=>{const sync=e=>{if(e.key===PRAYER_SETTINGS_KEY){const n=readSettings();settingsRef.current=n;setSettings(n);}};const visible=()=>setPermission(typeof Notification==='undefined'?'unsupported':Notification.permission);window.addEventListener('storage',sync);document.addEventListener('visibilitychange',visible);return()=>{window.removeEventListener('storage',sync);document.removeEventListener('visibilitychange',visible);};},[]);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 useEffect(()=>{if(calendar?.location){const day=dateKey(Date.now(),calendar.zone);if(Date.now()-calendar.savedAt>6*3600000||!calendar.days.some(d=>d.day===day))void refresh();}else if(navigator.permissions&&navigator.geolocation){navigator.permissions.query({name:'geolocation'}).then(p=>{if(p.state==='granted')void locate();}).catch(()=>{});}},[]);
 useEffect(()=>{if(calendar?.location&&!inflight.current&&now-calendar.savedAt>6*3600000&&now%60000<1000)void refresh();},[now,calendar]);
 useEffect(()=>{if(audio.current)audio.current.volume=settings.volume;},[settings.volume]);
 useEffect(()=>onAudioEvent(({action,except})=>{if(action==='requestStopOthers'&&except!=='adhan')stop();}),[]);
 useEffect(()=>{
  if(!settings.enabled||!scheduleAvailable||document.visibilityState!=='visible')return;
  const events=dueEvents(reminderEvents(calendar,settings),now,seen.current);
  for(const e of events){seen.current.add(e.id);
   const deliver=async()=>{const current=settingsRef.current,stamp=Date.now();if(!current.enabled||!scheduleValid.current||inflight.current||document.visibilityState!=='visible'||!calendarUsable(calendarRef.current,current,stamp)||stamp<e.at||stamp-e.at>=60000||!reminderEvents(calendarRef.current,current).some(x=>x.id===e.id&&x.at===e.at))return;const key='zekr-reminder-delivered:'+e.id;try{if(localStorage.getItem(key))return;localStorage.setItem(key,String(now));}catch{}
    toast.info(e.title,{id:e.id,duration:7000,action:{label:'فتح',onClick:()=>{window.location.href=e.route;}}});
    if(settingsRef.current.deviceNotifications&&'Notification' in window&&Notification.permission==='granted'){try{const reg=await navigator.serviceWorker?.getRegistration('/');if(reg?.active)await reg.showNotification(e.title,{body:'ذِكر — تذكير حسب إعداداتك',tag:e.id,data:{route:e.route}});else new Notification(e.title,{tag:e.id});}catch{}}
    if(e.kind==='prayer'&&settingsRef.current.enabled&&settingsRef.current.sound&&armed.current&&document.visibilityState==='visible'&&!inflight.current)void play(e.key);
   };
   if(navigator.locks)void navigator.locks.request('zekr-prayer-'+e.id,deliver);else void deliver();
  }
 },[now,calendar,settings,scheduleRevision,scheduleAvailable]);
 const next=scheduleAvailable?nextPrayer(calendar,now):null;
 return <C.Provider value={{settings,update,calendar,now,next,status,busy,refresh,locate,notifications,testNotification,permission,scheduleAvailable,play,stop,playing,ready,audioLabel}}>
 {children}<audio ref={audio} preload="none" data-testid="adhan-audio" onPlaying={()=>{setPlaying(true);sendAudioEvent('requestStopOthers',{except:'adhan'});sendAudioEvent('notifyStart',{source:'adhan'});}} onPause={()=>{setPlaying(false);sendAudioEvent('notifyStop',{source:'adhan'});}} onEnded={()=>{setPlaying(false);sendAudioEvent('notifyStop',{source:'adhan'});}} onError={()=>{setPlaying(false);setStatus('تعذر تحميل تسجيل الأذان من المصدر.');}}/>
 {playing&&<div role="status" className="fixed bottom-36 inset-x-3 z-40 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-xl bg-emerald-950 p-3 text-white shadow-lg"><div className="min-w-0"><p className="text-xs">{audioLabel}</p><a href={ADHAN_SOURCE} target="_blank" rel="noopener noreferrer" className="text-xs underline">IslamHouse.com</a></div><button onClick={stop} className="rounded-lg bg-amber-200 px-3 py-2 text-emerald-950">إيقاف الأذان</button></div>}
 </C.Provider>;
}
export function usePrayer(){const c=useContext(C);if(!c)throw Error('missing prayer provider');return c;}
export function PrayerQuickCard(){const {next,calendar,now}=usePrayer();return <Link to="/PrayerTimes" className="block rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950"><strong>{next?'الصلاة القادمة: '+({Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'}[next.key])+' · '+clockText(next.at,calendar.zone):'ضبط مواقيت الصلاة والأذان'}</strong>{next&&<span className="mr-2">متبقي {Math.max(0,Math.ceil((next.at-now)/60000))} دقيقة</span>}</Link>;}
