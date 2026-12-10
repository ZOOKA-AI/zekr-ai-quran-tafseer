import {Link} from 'react-router-dom';
import {createPageUrl} from '@/utils';
export default function VoiceAssistant(){
 return <section className="rounded-xl border border-emerald-200 bg-white p-4 text-emerald-950" dir="rtl"><p>استرجع النصوص من مصادرها الأصلية عبر الباحث الموثق.</p><Link className="underline" to={createPageUrl('Assistant')}>فتح الباحث الموثق</Link></section>;
}
