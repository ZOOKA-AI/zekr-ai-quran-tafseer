import {Link} from 'react-router-dom';
import {createPageUrl} from '@/utils';
export default function AdvancedVoiceBot(){return <section dir="rtl" className="rounded-xl border border-emerald-200 bg-white p-4 text-emerald-950"><h2 className="font-bold">الباحث الموثق</h2><p className="mt-2 text-sm">هذا المسار التوليدي غير متاح حاليًا. استرجع النصوص الدينية حرفيًا من مصادرها الأصلية.</p><Link className="mt-2 inline-block underline" to={createPageUrl('Assistant')}>فتح الباحث الموثق</Link></section>;}
