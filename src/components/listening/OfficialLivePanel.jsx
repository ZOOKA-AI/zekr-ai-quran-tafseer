import { ExternalLink, Video } from 'lucide-react';
import { LIVE_CHANNELS } from '@/lib/radioCatalog';
import { sendAudioEvent } from '@/components/system/AudioBus';

const stopOtherAudio=()=>sendAudioEvent('requestStopOthers',{except:'zekr-live-tv'});

export default function OfficialLivePanel(){
  return <section data-testid="official-live-tv" className="space-y-3 rounded-2xl border border-emerald-300 bg-white p-4 text-emerald-950">
    <h2 className="flex items-center gap-2 text-xl font-bold"><Video aria-hidden="true" className="h-5 w-5"/>البث المرئي من الحرمين</h2>
    <p className="text-sm">افتح القناة عند الناشر. روابط المشغّل المدمج لم تستجب في الاختبار، لذلك لا نعرض زر تشغيل لا يعمل.</p>
    <div className="grid gap-3 sm:grid-cols-2">{LIVE_CHANNELS.map(c=>
      <article key={c.id} className="space-y-2 rounded-xl border p-3">
        <h3 className="font-bold">{c.name}</h3><p className="text-sm">{c.channel}</p>
        <div className="flex flex-wrap gap-3 text-sm">
          <a className="inline-flex min-h-11 items-center gap-1 underline" href={c.official} onClick={stopOtherAudio} target="_blank" rel="noopener noreferrer">القناة الرسمية <ExternalLink aria-hidden="true" className="h-4 w-4"/></a>
          <a className="inline-flex min-h-11 items-center underline" href={c.source} onClick={stopOtherAudio} target="_blank" rel="noopener noreferrer">صفحة البث لدى MP3Quran</a>
        </div>
      </article>)}</div>
  </section>;
}
