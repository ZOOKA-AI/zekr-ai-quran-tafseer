import {Film} from 'lucide-react';
import MediaShelf from '@/components/listening/MediaShelf';

export default function Videos(){
 return <div data-testid="zekr-videos-page" dir="rtl" className="mx-auto max-w-7xl space-y-5 px-3 py-5 sm:px-6">
 <header className="rounded-2xl bg-emerald-950 p-5 text-white"><Film className="mb-2 h-8 w-8 text-amber-200"/><h1 className="text-2xl font-bold sm:text-3xl">المكتبة المرئية</h1><p className="mt-2 text-sm leading-relaxed text-emerald-100">شاهد المواد الإسلامية الأصلية من IslamHouse.com. اختر مادة ثم ملف التشغيل؛ لا يبدأ تحميل تسجيل الفيديو إلا باختيارك.</p></header>
 <MediaShelf type="videos" enabled grid/>
 </div>
}
