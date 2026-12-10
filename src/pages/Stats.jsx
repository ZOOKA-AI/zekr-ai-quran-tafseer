import {Link} from 'react-router-dom';
import {useAuth} from '@/lib/AuthContext';
import {memorizationScope,readPlan,planProgress} from '@/lib/memorizationLocal';
export default function StatsPage(){
 const {user,isAuthenticated}=useAuth();
 const scope=memorizationScope(user,isAuthenticated),plan=readPlan(scope,scope==='guest'?null:user?.memorization_schedule),p=planProgress(plan);
 return <div data-testid="honest-stats" dir="rtl" className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6"><header className="rounded-2xl bg-emerald-950 p-6 text-white"><h1 className="text-2xl font-bold">تقدمي في الحفظ</h1><p className="mt-2 text-emerald-100">الأرقام من خطة الحفظ التي سجّلتها بنفسك على هذا الجهاز، وليست قياسًا آليًا للقراءة أو الحفظ.</p></header><div className="grid gap-3 sm:grid-cols-2">{[[p.days,'أيام في خطتك'],[p.completed,'أيام علّمتها كمكتملة'],[p.plannedPages,'صفحات مخططة'],[p.markedPages,'صفحات ضمن أيام علّمتها كمكتملة']].map(([value,label])=><section key={label} className="rounded-xl border p-4"><p className="text-3xl font-bold">{value}</p><p className="text-sm">{label}</p></section>)}</div>{!p.days&&<p>لم تُسجّل خطة حفظ بعد.</p>}<Link to="/memorizationplan" className="inline-block rounded-lg bg-emerald-800 px-4 py-3 text-white">إدارة خطة الحفظ</Link><p className="text-sm">لا نعرض رسومًا عشوائية أو تقدّمًا تاريخيًا غير موثوق. السجلات السابقة لم تُحذف.</p></div>;
}
