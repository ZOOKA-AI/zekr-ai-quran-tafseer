import {Link} from 'react-router-dom';
import {createPageUrl} from '@/utils';
import {BookOpen,Headphones,Heart,Library,Scroll,BookMarked} from 'lucide-react';
const activities=[['SurahView?surah=1','قراءة سورة الفاتحة',BookOpen],['Tilawa','استمع للتلاوة',Headphones],['Prophets','قصص الأنبياء',Scroll],['Duaa','الأدعية',Heart],['MemorizationPlan','خطة الحفظ',BookMarked],['Assistant','المصادر الموثقة',Library],['NewMuslim','تعلم أساسيات الإسلام بمساعدة والديك',BookOpen]];
export default function KidsPage(){
 return <div className="mx-auto max-w-4xl space-y-5 px-4 py-6" dir="rtl"><header className="rounded-2xl bg-emerald-950 p-6 text-white"><h1 className="text-3xl font-bold">ركن الأطفال</h1><p className="mt-2 text-emerald-100">تعلّم مع ذِكر، واقرأ واستمع بمساعدة أحد الوالدين. لا تُولّد هذه الصفحة نصوصًا دينية جديدة.</p></header><div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{activities.map(([path,label,Icon])=><Link key={path} to={createPageUrl(path)} className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 font-bold text-emerald-950 dark:bg-slate-900 dark:text-emerald-100"><Icon className="h-6 w-6 text-emerald-700"/>{label}</Link>)}</div></div>;
}
