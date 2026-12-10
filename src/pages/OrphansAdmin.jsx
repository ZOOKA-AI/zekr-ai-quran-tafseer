import {Link} from 'react-router-dom';
import {useAuth} from '@/lib/AuthContext';

export default function OrphansAdminPage(){
 const {isAuthenticated,user}=useAuth();
 if(!isAuthenticated||user?.role!=='admin')return <section dir="rtl" className="mx-auto max-w-3xl space-y-3 p-6"><h1 className="text-xl font-bold">هذه الصفحة مخصصة للإدارة</h1><Link to="/orphansservice" className="underline">خدمة الأيتام</Link></section>;
 return <section data-testid="orphans-admin-paused" dir="rtl" className="mx-auto max-w-3xl space-y-3 p-6"><h1 className="text-xl font-bold">إدارة خدمة الأيتام</h1><p>أوقفت عمليات التسجيل والتحويل القديمة في هذه الواجهة لحين التحقق من الصلاحيات ومسار التحويل الحقيقي. لا تُحتسب أي مبالغ على أنها محوّلة دون إثبات من جهة دفع معتمدة.</p><p>لم تُحذف السجلات السابقة أو تُعدّل قاعدة البيانات.</p><Link to="/adminDashboard" className="underline">العودة إلى لوحة الإدارة</Link></section>;
}
