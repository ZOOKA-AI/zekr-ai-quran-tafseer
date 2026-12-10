import {Heart,ShieldCheck} from 'lucide-react';

export default function OrphansServicePage(){
 return <main data-testid="orphans-public-info" dir="rtl" className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6">
 <header className="rounded-2xl bg-emerald-950 p-6 text-white"><Heart className="mb-3 h-9 w-9 text-amber-200"/><h1 className="text-2xl font-bold">خدمة الأيتام</h1><p className="mt-3 text-emerald-100">نسعى إلى إرشاد الأسر والمتطوعين إلى الجهات الرسمية المختصة، مع صون كرامة الأطفال وخصوصيتهم.</p></header>
 <section className="space-y-3 rounded-xl border p-4"><h2 className="flex items-center gap-2 font-bold"><ShieldCheck className="h-5 w-5"/> حماية البيانات والأموال</h2><p>هذه الصفحة إرشادية. لا تستقبل تبرعات أو بيانات أطفال أو حسابات بنكية. أوقفنا نماذج التسجيل والتحويل القديمة في الواجهة حتى يُعتمد مسار آمن وقانوني وتُختبر صلاحياته.</p><p>للتعرف على الجهات والإجراءات الرسمية في دولة الإمارات، ارجع إلى المنصة الحكومية.</p><a href="https://u.ae/ar/information-and-services/charity-and-humanitarian-work/faqs-about-charity-and-humanitarian-work" target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white">دليل الجهات الرسمية — حكومة الإمارات</a></section>
 <section className="space-y-2 rounded-xl border p-4"><h2 className="font-bold">استفسارات عامة عن المشروع</h2><p>لا ترسل أسماء الأطفال أو صورهم أو وثائقهم أو أرقام الحسابات عبر البريد.</p><a href="mailto:info@zooka-ai.com" className="underline">info@zooka-ai.com</a></section>
 </main>;
}
