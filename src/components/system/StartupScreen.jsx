import {BookOpen,RefreshCw} from 'lucide-react';

export default function StartupScreen({error,redirecting=false,onRetry}){
 const denied=error==='access_denied';
 return <div dir="rtl" data-testid="zekr-startup" className="min-h-screen bg-[#f5f8f5] text-emerald-950">
  <header className="border-b border-emerald-800 bg-emerald-950 px-4 py-4 text-white">
   <div className="mx-auto flex max-w-4xl items-center gap-3"><BookOpen aria-hidden="true" className="h-7 w-7 text-amber-200"/><strong className="text-xl">ذِكر <span dir="ltr" className="text-xs text-amber-200">ZEKR AI</span></strong></div>
  </header>
  <main className="mx-auto max-w-xl space-y-4 px-4 py-8">
   <section className="rounded-2xl bg-emerald-950 p-6 text-center text-white">
    <p className="text-lg text-amber-200">بسم الله الرحمن الرحيم</p>
    <h1 className="mt-3 text-2xl font-bold">ذِكر — القرآن الكريم والسنة</h1>
   </section>
   <section role={error?'alert':'status'} aria-live="polite" className="space-y-3 rounded-xl border border-emerald-200 bg-white p-5 text-center">
    {!error&&!redirecting&&<span aria-hidden="true" className="mx-auto block h-8 w-8 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-700 motion-reduce:animate-none"/>}
    <p data-testid={error?'startup-error':'startup-status'} className="font-semibold">{denied?'لا تتوفر صلاحية الوصول.':error==='timeout'?'تأخر الاتصال بخدمة التحقق.':error?'تعذر التحقق من الاتصال بالخدمة.':redirecting?'جاري فتح تسجيل الدخول…':'جاري التحقق وتجهيز المصحف…'}</p>
    {error&&!denied&&<p className="text-sm text-gray-600">أعد المحاولة عند توفر الاتصال. لم تُحذف بياناتك ولم تُعتبر الجلسة موثقة.</p>}
    {(error||redirecting)&&onRetry&&<button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm text-white" onClick={()=>void onRetry()}><RefreshCw className="h-4 w-4"/>{redirecting?'فتح تسجيل الدخول':'إعادة المحاولة'}</button>}
   </section>
   <section className="rounded-xl border border-emerald-200 bg-white p-4 text-sm">
    <p className="font-semibold">يمكنك الرجوع إلى المصادر مباشرةً</p>
    <nav className="mt-3 flex flex-wrap gap-3" aria-label="المصادر العامة">
      <a className="underline" href="https://quranenc.com/ar/home">QuranEnc</a>
      <a className="underline" href="https://hadeethenc.com/ar/home">HadeethEnc</a>
      <a className="underline" href="https://islamhouse.com/ar/">IslamHouse</a>
    </nav>
   </section>
  </main>
 </div>;
}
