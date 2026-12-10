import { useState } from 'react';
import { Headphones, Radio, ExternalLink } from 'lucide-react';
import { RADIO_COUNTRIES, RECORDED_PROGRAMMES, nationalRadioFor } from '@/lib/nationalRadio';

export default function OfficialRadioDirectory({onOpenSource}) {
  const [country,setCountry]=useState('all');
  const stations=nationalRadioFor(country);
  return <>
    <section id="live-radio" data-testid="national-live-radio" aria-labelledby="live-radio-title" className="scroll-mt-24 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 sm:p-6">
      <div className="flex items-center gap-2"><Radio aria-hidden="true" className="size-5"/><h2 id="live-radio-title" className="text-xl font-bold">إذاعات القرآن الرسمية المباشرة</h2></div>
      <p className="mt-2 text-sm">راديو صوتي من محطات الدول. الاستماع يفتح على موقع الجهة الناشرة أو في منصتها، وليس بثًا معادًا داخل ذِكر.</p>
      <div role="group" aria-label="اختيار الدولة" className="my-4 flex flex-wrap gap-2">
        {RADIO_COUNTRIES.map(c=><button key={c.id} type="button" aria-pressed={c.id===country} onClick={()=>setCountry(c.id)} className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${c.id===country?'border-emerald-950 bg-emerald-950 text-white':'border-emerald-200 bg-white text-emerald-950'}`}>{c.label}</button>)}
      </div>
      <ul aria-label="محطات رسمية" className="grid gap-3 md:grid-cols-3">
        {stations.map(s=><li key={s.id} className="flex flex-col gap-2 rounded-xl border border-emerald-200 bg-white p-4">
          <span className="text-xs font-semibold text-emerald-800">{s.label} · {s.method==='app'?'عبر منصة الناشر':'راديو مباشر عند الناشر'}</span>
          <h3 className="font-bold">{s.name}</h3><p className="text-sm text-emerald-800">{s.publisher}</p><p className="text-sm">{s.note}</p>
          <a data-testid={s.id} href={s.url} onClick={onOpenSource} target="_blank" rel="noopener noreferrer" aria-label={`${s.method==='web'?'افتح البث الرسمي':'طريقة الاستماع الرسمية'}: ${s.name}، يفتح في تبويب جديد`} className="mt-auto flex min-h-11 items-center gap-2 pt-2 text-sm font-semibold underline">
            {s.method==='web'?'افتح البث الرسمي':'طريقة الاستماع الرسمية'}<ExternalLink aria-hidden="true" className="size-4"/>
          </a>
        </li>)}
      </ul>
    </section>
    <section id="ibtihalat" data-testid="recorded-ibtihalat" aria-labelledby="ibtihalat-title" className="scroll-mt-24 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 sm:p-6">
      <div className="flex items-center gap-2"><Headphones aria-hidden="true" className="size-5"/><h2 id="ibtihalat-title" className="text-xl font-bold">ابتهالات وتواشيح</h2></div>
      <p className="mt-2 text-sm">تسجيلات من أرشيف إذاعة القرآن الكريم من القاهرة، وليست بثًا مباشرًا.</p>
      <ul aria-label="تسجيلات الابتهالات والتواشيح" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RECORDED_PROGRAMMES.map(a=><li key={a.id} className="rounded-xl border border-amber-200 bg-white p-4">
          <p className="text-xs font-semibold text-amber-800">{a.type}</p><h3 className="mt-1 font-bold">{a.title}</h3><p className="text-sm">{a.subtitle}</p>
          <a data-testid={a.id} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline" href={a.url} onClick={onOpenSource} target="_blank" rel="noopener noreferrer" aria-label={`استمع عند الناشر: ${a.title}، يفتح في تبويب جديد`}>استمع عند الناشر<ExternalLink aria-hidden="true" className="size-4"/></a>
        </li>)}
      </ul>
    </section>
  </>;
}
