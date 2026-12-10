// All prayer times are offset-bearing timestamps returned by AlAdhan; no guessed fallback clock.
export const PRAYERS={Fajr:'الفجر',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'};
export const ADHAN_SOURCE='https://islamhouse.com/ar/audios/808260/';
export const ADHANS=[
 {id:'suraihi-fajr',name:'الحرم المدني - عبد المجيد السريحي - أذان الفجر',url:'https://d1.islamhouse.com/data/ar/ih_sounds/chain/Athan/ar_020_Athan.mp3',fajr:true},
 {id:'afasy',name:'مشاري راشد العفاسي',url:'https://d1.islamhouse.com/data/ar/ih_sounds/chain/Athan/ar_038_Athan.mp3',fajr:false},
 {id:'husary',name:'محمود خليل الحصري',url:'https://d1.islamhouse.com/data/ar/ih_sounds/chain/Athan/ar_035_Athan.mp3',fajr:false},
 {id:'afasy-fajr',name:'مشاري راشد العفاسي - أذان الفجر 1',url:'https://d1.islamhouse.com/data/ar/ih_sounds/chain/Athan/ar_039_Athan.mp3',fajr:true}
];
export const DEFAULTS={enabled:false,deviceNotifications:false,prayers:true,sound:false,volume:.7,fajrVoice:'suraihi-fajr',voice:'afasy',morning:true,evening:true,bedtime:true,bedtimeHour:'22:00',dua:true,duaHour:'',reading:true,readingHour:'',friday:true,afterPrayer:true,memorization:false,memorizationHour:'20:30',istighfar:false,istighfarHour:'12:30',salawat:false,salawatHour:'17:00',method:'auto'};
export const PRAYER_SETTINGS_KEY='zekr-prayer-settings-v1';
const KEY=PRAYER_SETTINGS_KEY,CACHE='zekr-prayer-calendar-v1';
export const validClockTime=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
export function readSettings(storage=localStorage){
 try{const v=JSON.parse(storage.getItem(KEY)||'{}'),s={...DEFAULTS};for(const k of ['enabled','deviceNotifications','prayers','sound','morning','evening','bedtime','dua','reading','friday','afterPrayer','memorization','istighfar','salawat'])if(typeof v[k]==='boolean')s[k]=v[k];if(typeof v.volume==='number'&&v.volume>=0&&v.volume<=1)s.volume=v.volume;if(ADHANS.some(a=>a.fajr&&a.id===v.fajrVoice))s.fajrVoice=v.fajrVoice;if(ADHANS.some(a=>!a.fajr&&a.id===v.voice))s.voice=v.voice;for(const k of ['bedtimeHour','duaHour','readingHour','memorizationHour','istighfarHour','salawatHour'])if(validClockTime(v[k])||(['duaHour','readingHour'].includes(k)&&v[k]===''))s[k]=v[k];if(['auto','1','2','3','4','5','8','16','18','19','21','23'].includes(v.method))s.method=v.method;return s;}catch{return {...DEFAULTS};}
}
export function saveSettings(s,storage=localStorage){storage.setItem(KEY,JSON.stringify(s));}
export function dateKey(ms,zone){const p=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(ms);const v=k=>p.find(x=>x.type===k)?.value;return v('year')+'-'+v('month')+'-'+v('day');}
export function parseDay(d){
 const zone=d?.meta?.timezone;if(typeof zone!=='string')throw Error('invalid timezone');
 const day=d?.date?.gregorian?.date?.split('-').reverse().join('-');if(!/^\d{4}-\d{2}-\d{2}$/.test(day||''))throw Error('invalid date');
 const events=Object.keys(PRAYERS).map(key=>{const raw=d.timings?.[key];if(typeof raw!=='string'||!/T\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/.test(raw))throw Error('invalid time');const at=Date.parse(raw);if(!Number.isFinite(at)||dateKey(at,zone)!==day)throw Error('date mismatch');return {key,at,raw};});
 if(events.some((e,i)=>i>0&&e.at<=events[i-1].at))throw Error('invalid ordering');
 const sunrise=d.timings?.Sunrise;return {day,zone,method:d.meta?.method?.name||'AlAdhan',events,sunrise:typeof sunrise==='string'&&Number.isFinite(Date.parse(sunrise))&&dateKey(Date.parse(sunrise),zone)===day?sunrise:null};
}
export async function fetchCalendar(location,method='auto',fetcher=fetch,now=Date.now()){
 const q=new URLSearchParams({iso8601:'true'});let path='timingsByCity';
 if(location.kind==='city'){if(!location.city?.trim()||location.city.length>100||!/^[A-Za-z]{2}$/.test(location.country))throw Error('invalid city');q.set('city',location.city.trim());q.set('country',location.country.toUpperCase());}
 else{if(!Number.isFinite(location.lat)||!Number.isFinite(location.lon)||Math.abs(location.lat)>90||Math.abs(location.lon)>180)throw Error('invalid location');path='timings';q.set('latitude',String(location.lat));q.set('longitude',String(location.lon));}
 if(method!=='auto')q.set('method',method);
 const dates=[-1,0,1,2].map(n=>new Date(now+n*86400000).toISOString().slice(0,10));
 const days=await Promise.all(dates.map(async day=>{const r=await fetcher('https://api.aladhan.com/v1/'+path+'/'+day.split('-').reverse().join('-')+'?'+q,{signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}});if(!r.ok)throw Error('unavailable');const j=await r.json();if(j.code!==200)throw Error('unavailable');const p=parseDay(j.data);if(p.day!==day)throw Error('date mismatch');return p;}));
 if(days.some(d=>d.zone!==days[0].zone))throw Error('timezone mismatch');
 return {days,zone:days[0].zone,savedAt:now,method,location:location.kind==='city'?{kind:'city',city:location.city,country:location.country}:{kind:'coordinates',lat:Math.round(location.lat*100)/100,lon:Math.round(location.lon*100)/100}};
}
export function getCachedCalendar(storage=localStorage){try{const c=JSON.parse(storage.getItem(CACHE)||'null');if(!c||!Array.isArray(c.days)||!c.days.length||c.days.length>4||!Number.isFinite(c.savedAt))return null;for(const d of c.days){if(d.zone!==c.zone||!Array.isArray(d.events)||d.events.length!==5||d.events.some((e,i)=>e.key!==Object.keys(PRAYERS)[i]||!Number.isFinite(e.at)||dateKey(e.at,d.zone)!==d.day))return null;}return c;}catch{return null;}}
export function cacheCalendar(c,storage=localStorage){storage.setItem(CACHE,JSON.stringify(c));}
export function clockText(ms,zone){return new Intl.DateTimeFormat('ar-AE',{timeZone:zone,hour:'2-digit',minute:'2-digit',hour12:false}).format(ms);}
// Convert a chosen wall clock in the calendar's IANA zone, rejecting nonexistent local times.
export function wallClock(day,time,zone){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!validClockTime(time))return NaN;
 try{const target=Date.parse(day+'T'+time+':00Z');let at=target;
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const localAsUTC=ms=>{const p=Object.fromEntries(fmt.formatToParts(ms).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return Date.parse(p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute+':'+p.second+'Z');};
 for(let i=0;i<4;i++){const diff=target-localAsUTC(at);if(diff===0)return at;at+=diff;}
 return NaN;}catch{return NaN;}
}
export function calendarUsable(c,s,now){
 try{return !!c&&c.method===s.method&&Number.isFinite(c.savedAt)&&now>=c.savedAt-60000&&now-c.savedAt<=48*3600000&&c.days.some(d=>d.day===dateKey(now,c.zone));}catch{return false;}
}
export function nextPrayer(c,now){return c?.days.flatMap(d=>d.events).filter(e=>e.at>now).sort((a,b)=>a.at-b.at)[0]||null;}
export function reminderEvents(c,s){
 if(!c)return [];
 const events=[];
 for(const d of c.days){
 const add=(key,at,title,route,kind='reminder')=>{if(Number.isFinite(at))events.push({id:d.day+':'+key,key,at,title,route,kind});};
 const p=Object.fromEntries(d.events.map(e=>[e.key,e.at]));
 for(const e of d.events){if(s.prayers!==false)add(e.key,e.at,'حان وقت صلاة '+PRAYERS[e.key],'/PrayerTimes','prayer');if(s.afterPrayer)add('after-'+e.key,e.at+10*60000,'تذكير بأذكار بعد الصلاة','/Adhkar');}
 if(s.morning)add('morning',p.Fajr+15*60000,'تذكير بأذكار الصباح','/Adhkar');
 if(s.evening)add('evening',p.Asr+15*60000,'تذكير بأذكار المساء','/Adhkar');
 if(s.dua)add('dua',s.duaHour?wallClock(d.day,s.duaHour,d.zone):p.Dhuhr+30*60000,'وقت اختياري للدعاء','/Duaa');
 if(s.reading)add('reading',s.readingHour?wallClock(d.day,s.readingHour,d.zone):p.Isha+20*60000,'تذكير بقراءة القرآن','/Quran');
 if(s.memorization)add('memorization',wallClock(d.day,s.memorizationHour,d.zone),'تذكير بورد الحفظ','/MemorizationPlan');
 if(s.istighfar)add('istighfar',wallClock(d.day,s.istighfarHour,d.zone),'تذكير اختياري بالاستغفار','/Notifications');
 if(s.salawat)add('salawat',wallClock(d.day,s.salawatHour,d.zone),'تذكير اختياري بالصلاة على النبي ﷺ','/Notifications');
 if(s.friday&&new Date(d.day+'T12:00:00Z').getUTCDay()===5)add('friday',p.Fajr+90*60000,'تذكير بسورة الكهف يوم الجمعة','/SurahView?surah=18');
 if(s.bedtime)add('bedtime',wallClock(d.day,s.bedtimeHour,d.zone),'تذكير بأذكار النوم','/Adhkar');
 }
 return events.sort((a,b)=>a.at-b.at);
}
export function dueEvents(events,now,seen){return events.filter(e=>e.at<=now&&now-e.at<60000&&!seen.has(e.id));}
export function selectedAdhan(settings,prayer){return ADHANS.find(a=>a.id===(prayer==='Fajr'?settings.fajrVoice:settings.voice)&&a.fajr===(prayer==='Fajr'))||null;}
