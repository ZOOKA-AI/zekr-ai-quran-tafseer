import {OfflineLibraryControls} from '@/components/quran/OfflineLibraryControls';
import {useState} from 'react';
import QuranEncPanel from '@/components/quran/QuranEncPanel';
import PartnerLibraryPanel from '@/components/quran/PartnerLibraryPanel';
import {validVerse} from '@/lib/quranEnc';

export default function Assistant(){
  const [surah,setSurah]=useState('1');
  const [ayah,setAyah]=useState('1');
  const [selection,setSelection]=useState({surah:1,ayah:1});
  const [error,setError]=useState('');
  function selectVerse(event){event.preventDefault();const s=Number(surah),a=Number(ayah);if(!validVerse(s,a)){setError('رقم السورة أو الآية غير صالح.');return;}setError('');setSelection({surah:s,ayah:a});}
  return <div dir="rtl" className="mx-auto max-w-4xl space-y-6 px-4 py-10">
    <header className="rounded-2xl bg-emerald-950 p-6 text-white">
      <h1 className="text-3xl font-bold text-amber-200">ذِكر | الباحث الموثّق</h1>
      <p className="mt-3">ابحث برقم الآية أو الحديث أو المادة واسترجع النصوص المنشورة من مصادرها الأصلية مجانًا، دون إعادة صياغة أو توليد نصوص دينية.</p>
      <p className="mt-2 text-sm">للفتوى أو المسائل الشخصية يُرجع إلى جهة علمية مختصة. هذه الصفحة لا تستخدم نموذجًا توليديًا.</p>
    </header>
    <form onSubmit={selectVerse} className="space-y-3 rounded-xl border bg-white p-4 text-gray-900">
      <h2 className="font-bold text-emerald-900">ترجمة المعاني والتفسير حسب الآية</h2>
      <div className="grid grid-cols-2 gap-3">
        <label>رقم السورة<input type="number" min="1" max="114" required className="block w-full rounded border p-2" value={surah} onChange={e=>setSurah(e.target.value)}/></label>
        <label>رقم الآية<input type="number" min="1" max="286" required className="block w-full rounded border p-2" value={ayah} onChange={e=>setAyah(e.target.value)}/></label>
      </div>
      {error&&<p role="alert" className="text-red-700">{error}</p>}
      <button type="submit" className="rounded bg-emerald-700 px-4 py-2 text-white">اختيار الآية</button>
    </form>
    <QuranEncPanel key={selection.surah+':'+selection.ayah} surah={selection.surah} ayah={selection.ayah}/>
    <PartnerLibraryPanel/>
    <OfflineLibraryControls/>
  </div>;
}
