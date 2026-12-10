import {Link} from 'react-router-dom';
import {useAuth} from '@/lib/AuthContext';
import {memorizationScope,readPlan,planProgress} from '@/lib/memorizationLocal';
export default function AchievementsPage(){
 const {user,isAuthenticated}=useAuth();const scope=memorizationScope(user,isAuthenticated);
 const count=planProgress(readPlan(scope,scope==='guest'?null:user?.memorization_schedule)).completed;
 return <div data-testid="honest-milestones" dir="rtl" className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6"><header className="rounded-2xl bg-emerald-950 p-6 text-white"><h1 className="text-2xl font-bold">محطات في رحلة الحفظ</h1><p className="mt-2 text-emerald-100">محطات تنظيمية بحسب الأيام التي سجلتها كمكتملة، وليست تقييمًا للعبادة أو شهادة حفظ.</p></header>{[1,7,30].map(n=><section key={n} className="space-y-2 rounded-xl border p-4"><h2 className="font-semibold">إكمال {n} من أيام الخطة</h2><progress className="w-full accent-emerald-700" value={Math.min(count,n)} max={n}/><p className="text-sm">{Math.min(count,n)} / {n} — {count>=n?'مسجّل كمكتمل':'متبقٍ'}</p></section>)}<Link to="/memorizationplan" className="inline-block rounded-lg bg-emerald-800 px-4 py-3 text-white">متابعة خطة الحفظ</Link></div>;
}
