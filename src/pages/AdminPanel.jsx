import {Link} from 'react-router-dom';
import {createPageUrl} from '@/utils';
export default function AdminPanel(){return <section dir="rtl" className="mx-auto max-w-3xl space-y-3 p-6"><h1 className="text-2xl font-bold">أدوات الإدارة</h1><p>تم إيقاف أدوات التوليد القديمة منعًا لإعادة صياغة المحتوى الديني. تبقى الإدارة والبيانات السابقة دون حذف.</p><Link className="underline" to={createPageUrl('AdminDashboard')}>لوحة الإدارة</Link></section>;}
