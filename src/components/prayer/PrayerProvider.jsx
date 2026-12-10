import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {toast} from 'sonner';
import {sendAudioEvent,onAudioEvent} from '@/components/system/AudioBus';
import {readSettings,saveSettings,getCachedCalendar,cacheCalendar,fetchCalendar,reminderEvents,dueEvents,selectedAdhan,ADHAN_SOURCE,ADHANS,nextPrayer,dateKey,clockText} from '@/lib/prayerClock';
const C=createContext(null);
export function PrayerProvider({children}){
 const [settings,setSettings]=useState(()=>readSettings()),[calendar,setCalendar]=useState(()=>getCachedCalendar()),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[audioLabel,setAudioLabel]=useState(''),[playing,setPlaying]=useState(false),[ready,setReady]=useState(false),[now,setNow]=useState(Date.now());
 const audio=useRef(null),request=useRef(0),inflight=useRef(false),seen=useRef(new Set()),armed=useRef(false),settingsRef=useRef(settings),calendarRef=useRef(calendar);
 settingsRef.current=settings;calendarRef.current=calendar;
 function update(p){setSettings(old=>{const n={...old,...p};try{saveSettings(n);}catch{}return n;});}
 function stop(){audio.current?.pause();setPlaying(false);}
 async function play(prayer='Fajr'){
  const a=audio.current,item=selectedAdhan(settingsRef.current,prayer);if(!a||!item)return;
  a.pause();a.src=item.url;a.volume=settingsRef.current.volume;setAudioLabel(item.name);
  try{await a.play();armed.current=true;setReady(true);return true;}catch{setStatus('المتصفح منع التشغيل أو تعذر الاتصال. اضغط معاينة الأذان.');return false;}
 }
 async function refresh(location=calendarRef.current?.location,method=settingsRef.current.method){
  if(!location)return false;const seq=++request.current;inflight.current=true;setBusy(true);setStatus('جارٍ تحديث مواقيت الصلاة…');
  try{const c=await fetchCalendar(location,method);if(seq!==request.current)return false;setCalendar(c);try{cacheCalendar(c);}catch{}setStatus('تم تحديث المواقيت من المصدر');return true;}catch{if(seq===request.current)setStatus('تعذر التحديث. لن يُستخدم موعد غير متحقق من تاريخه.');return false;}finally{if(seq===request.current){inflight.current=false;setBusy(false);}}
 }
 async function locate(){
  if(!navigator.geolocation){setStatus('حدد المدينة يدويًا');return false;}
  setBusy(true);
  return new Promise(resolve=>navigator.geolocation.getCurrentPosition(async p=>resolve(await refresh({kind:'coordinates',lat:p.coords.latitude,lon:p.coords.longitude})),()=>{setBusy(false);setStatus('الموقع غير متاح. حدد المدينة يدويًا.');resolve(false);},{timeout:10000,maximumAge:60000,enableHighAccuracy:false}));
 }
 async function notifications(){
  if(!('Notification' in window)){setStatus('هذا المتصفح لا يدعم إشعارات النظام.');return;}
  try{const permission=await Notification.requestPermission();if(permission!=='granted'){setStatus('لم تُمنح صلاحية الإشعارات.');return;}
   if('serviceWorker' in navigator){await navigator.serviceWorker.register('/offline-library-sw.js',{scope:'/'});await navigator.serviceWorker.ready;}
   update({enabled:true});setStatus('تم تفعيل التذكيرات أثناء تشغيل التطبيق.');
  }catch{setStatus('تُعرض التذكيرات داخل التطبيق عند فتحه.');update({enabled:true});}
 }
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 useEffect(()=>{if(calendar?.location){const day=dateKey(Date.now(),calendar.zone);if(Date.now()-calendar.savedAt>6*3600000||!calendar.days.some(d=>d.day===day))void refresh();}else if(navigator.permissions&&navigator.geolocation){navigator.permissions.query({name:'geolocation'}).then(p=>{if(p.state==='granted')void locate();}).catch(()=>{});}},[]);
 useEffect(()=>{if(calendar?.location&&!inflight.current&&now-calendar.savedAt>6*3600000&&now%60000<1000)void refresh();},[now,calendar]);
 useEffect(()=>{if(audio.current)audio.current.volume=settings.volume;},[settings.volume]);
 useEffect(()=>onAudioEvent(({action,except})=>{if(action==='requestStopOthers'&&except!=='adhan')stop();}),[]);
 useEffect(()=>{
  if(!settings.enabled||!calendar||calendar.method!==settings.method||inflight.current||Date.now()-calendar.savedAt>48*3600000||document.visibilityState!=='visible')return;
  const events=dueEvents(reminderEvents(calendar,settings),now,seen.current);
  for(const e of events){seen.current.add(e.id);
   const deliver=async()=>{const key='zekr-reminder-delivered:'+e.id;try{if(localStorage.getItem(key))return;localStorage.setItem(key,String(now));}catch{}
    toast.info(e.title,{id:e.id,duration:7000,action:{label:'فتح',onClick:()=>{window.location.href=e.route;}}});
    if('Notification' in window&&Notification.permission==='granted'){try{const reg=await navigator.serviceWorker?.getRegistration('/');if(reg?.active)await reg.showNotification(e.title,{body:'ذِكر — تذكير حسب إعداداتك',tag:e.id,data:{route:e.route}});else new Notification(e.title,{tag:e.id});}catch{}}
    if(e.kind==='prayer'&&settingsRef.current.enabled&&settingsRef.current.sound&&armed.current&&document.visibilityState==='visible'&&!inflight.current)void play(e.key);
   };
   if(navigator.locks)void navigator.locks.request('zekr-prayer-'+e.id,deliver);else void deliver();
  }
 },[now,calendar,settings]);
 const next=nextPrayer(calendar,now);
 return <C.Provider value={{settings,update,calendar,now,next,status,busy,refresh,locate,notifications,play,stop,playing,ready,audioLabel}}>
 {children}<audio ref={audio} preload="none" data-testid="adhan-audio" onPlaying={()=>{setPlaying(true);sendAudioEvent('requestStopOthers',{except:'adhan'});sendAudioEvent('notifyStart',{source:'adhan'});}} onPause={()=>{setPlaying(false);sendAudioEvent('notifyStop',{source:'adhan'});}} onEnded={()=>{setPlaying(false);sendAudioEvent('notifyStop',{source:'adhan'});}} onError={()=>{setPlaying(false);setStatus('تعذر تحميل تسجيل الأذان من المصدر.');}}/>
 {playing&&<div role="status" className="fixed bottom-36 inset-x-3 z-40 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-xl bg-emerald-950 p-3 text-white shadow-lg"><div className="min-w-0"><p className="text-xs">{audioLabel}</p><a href={ADHAN_SOURCE} target="_blank" rel="noopener noreferrer" className="text-xs underline">IslamHouse.com</a></div><button onClick={stop} className="rounded-lg bg-amber-200 px-3 py-2 text-emerald-950">إيقاف الأذان</button></div>}
 </C.Provider>;
}
export function usePrayer(){const c=useContext(C);if(!c)throw Error('missing prayer provider');return c;}
export function PrayerQuickCard(){const {next,calendar,now}=usePrayer();return <Link to="/PrayerTimes" className="block rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950"><strong>{next?'الصلاة القادمة: '+({Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'}[next.key])+' · '+clockText(next.at,calendar.zone):'ضبط مواقيت الصلاة والأذان'}</strong>{next&&<span className="mr-2">متبقي {Math.max(0,Math.ceil((next.at-now)/60000))} دقيقة</span>}</Link>;}
