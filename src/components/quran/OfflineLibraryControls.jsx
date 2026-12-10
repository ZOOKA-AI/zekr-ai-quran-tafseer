import {useState,useEffect} from 'react';
import {toast} from 'sonner';
import {quranEnc,attributedText} from '@/lib/quranEnc';
import {hadeethEnc,hadithText} from '@/lib/hadeethEnc';
import {islamHouse,islamHouseText} from '@/lib/islamHouse';
import {listSnapshots,saveSnapshot} from '@/lib/offlineStore';
import {getTafsir,tafsirSnapshot} from '@/lib/localTafsir';

const changed='zekr-offline-library-change';
function notify(){window.dispatchEvent(new Event(changed));}
function snapshot(kind,item){
 const a=kind==='quran'?{key:item.key,surah:item.surah,ayah:item.ayah}:{id:item.id,language:item.language};
 const id=kind==='quran'?'quran:'+a.key+':'+a.surah+':'+a.ayah:kind+':'+a.language+':'+a.id;
 return {id,kind,source:item.source,title:kind==='hadith'?item.record.title:item.title,url:item.url,version:item.version||null,
 text:kind==='quran'?attributedText(item):kind==='hadith'?hadithText(item):islamHouseText(item),ref:a,savedAt:new Date().toISOString()};
}
async function enableReader(){
 if(!('serviceWorker' in navigator))throw Error('unsupported');
 const reg=await navigator.serviceWorker.register('/offline-library-sw.js',{scope:'/'});
 if(!reg.active){
 await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('not-ready')),15000))]);
 }
 const cache=await caches.open('zekr-offline-reader-v2');
 if(!await cache.match('/offline-library.html')||!await cache.match('/offline-library.js')||!await cache.match('/offline-store.js'))throw Error('not-cached');
}
function SavePublicSnapshot({makeSnapshot}){
 const [busy,setBusy]=useState(false);
 async function save(){
 if(busy)return;setBusy(true);
 try{saveSnapshot(makeSnapshot());notify();try{await enableReader();toast.success('تم الحفظ والمكتبة جاهزة دون اتصال');}catch{toast.info('تم حفظ النص؛ تفعيل القارئ دون اتصال يحتاج إعادة المحاولة');}}
 catch{toast.error('تعذر الحفظ؛ قد يكون التخزين ممتلئًا أو غير متاح');}
 finally{setBusy(false);}
 }
 return <button type="button" disabled={busy} className="underline" onClick={save}>{busy?'جاري الحفظ…':'حفظ في مكتبتي دون اتصال'}</button>;
}
export function SavePartnerSnapshot({kind,item}){return <SavePublicSnapshot makeSnapshot={()=>snapshot(kind,item)}/>;}
export function SaveTafsirSnapshot({slug,surah,ayah,data}){return <SavePublicSnapshot makeSnapshot={()=>tafsirSnapshot(slug,surah,ayah,data)}/>;}
export function OfflineLibraryControls(){
 const [items,setItems]=useState([]),[busy,setBusy]=useState(''),[ready,setReady]=useState(false);
 function reload(){try{setItems(listSnapshots());}catch{toast.error('تعذر قراءة المكتبة المحلية');}}
 useEffect(()=>{reload();window.addEventListener(changed,reload);return()=>window.removeEventListener(changed,reload)},[]);
 async function prepare(){setBusy('prepare');try{await enableReader();setReady(true);toast.success('المكتبة جاهزة دون اتصال');}catch{toast.error('تعذر تفعيل المكتبة دون اتصال');}finally{setBusy('');}}
 async function refresh(v){
 setBusy(v.id);
 try{const a=v.ref;if(v.kind==='tafsir'){saveSnapshot(tafsirSnapshot(a.slug,a.surah,a.ayah,await getTafsir(a.slug,a.surah,a.ayah)));}else{const fresh=v.kind==='quran'?await quranEnc.verse(a.key,a.surah,a.ayah):v.kind==='hadith'?await hadeethEnc.hadith(a.language,a.id):await islamHouse.item(a.id,a.language);saveSnapshot(snapshot(v.kind,fresh));}reload();toast.success('تم التحقق من المصدر وتحديث النسخة المحفوظة');}
 catch{toast.error('تعذر تحديث المصدر؛ بقيت النسخة السابقة محفوظة');}
 finally{setBusy('');}
 }
 return <section className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 text-gray-900" dir="rtl">
 <h2 className="font-bold text-emerald-900">مكتبتي دون اتصال</h2><p className="text-sm">النصوص التي تحفظها متاحة محليًا على هذا المتصفح فقط. ليست نسخة كاملة من التطبيق. روابط IslamHouse تحتاج اتصالًا لفتح المادة الأصلية. حد الحفظ 100 مادة أو 2 ميغابايت.</p>
 <div className="flex flex-wrap gap-3"><button disabled={!!busy} onClick={prepare} className="rounded bg-emerald-800 px-3 py-2 text-sm text-white">{ready?'إعادة التحقق من التفعيل':'تفعيل المكتبة دون اتصال'}</button><a className="self-center underline" href="/offline-library.html">فتح المكتبة المحفوظة ({items.length})</a></div>
 {items.map(v=><div key={v.id} className="space-y-1 rounded border p-3"><p className="font-semibold">{v.title}</p><p className="text-xs" dir="auto">{v.source}{v.version?' · '+v.version:''}</p><p className="text-xs">حُفظ: {new Date(v.savedAt).toLocaleString('ar')}</p><button type="button" disabled={!!busy} onClick={()=>refresh(v)} className="text-sm underline">التحقق من المصدر وتحديث النسخة</button></div>)}
 </section>;
}
