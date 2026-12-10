// Private, device-local, manual records. Never infer or score a person's worship.
export const HABITS=[
 ['Fajr','صلاة الفجر'],['Dhuhr','صلاة الظهر'],['Asr','صلاة العصر'],['Maghrib','صلاة المغرب'],['Isha','صلاة العشاء'],
 ['morning','أذكار الصباح'],['evening','أذكار المساء'],['reading','ورد القرآن'],['memorization','الحفظ والمراجعة'],
 ['dua','الدعاء'],['istighfar','الاستغفار'],['salawat','الصلاة على النبي ﷺ'],['bedtime','أذكار النوم'],['friday','قراءة سورة الكهف']
];
export const HABIT_IDS=HABITS.map(([id])=>id);
export function localDay(now=Date.now(),zone=Intl.DateTimeFormat().resolvedOptions().timeZone){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day;
}
function key(kind,day){if(!['habits','adhkar'].includes(kind)||!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error('invalid-day-record');return 'zekr-daily-v1:'+kind+':'+day;}
export function readDaily(kind,day,allowed,storage=localStorage){
 try{const value=JSON.parse(storage.getItem(key(kind,day))||'[]');return Array.isArray(value)?[...new Set(value.filter(x=>allowed.includes(x)))]:[];}catch{return [];}
}
export function toggleDaily(kind,day,id,allowed,storage=localStorage){
 if(!allowed.includes(id))throw Error('unknown-daily-item');
 const current=new Set(readDaily(kind,day,allowed,storage));
 current.has(id)?current.delete(id):current.add(id);
 const result=[...current];storage.setItem(key(kind,day),JSON.stringify(result));return result;
}
