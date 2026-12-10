import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TAFSIR_SOURCES, getTafsir } from '@/lib/localTafsir';

export default function AskAboutVerse({surah, ayah}) {
  const [slug, setSlug] = useState(TAFSIR_SOURCES[0].slug);
  const source = TAFSIR_SOURCES.find(s => s.slug === slug);
  const {data,isLoading,isError} = useQuery({
    queryKey:['local-tafsir',slug,surah,ayah],
    queryFn:()=>getTafsir(slug,surah,ayah),
    enabled:Number(surah)>=1&&Number(ayah)>=1,
    staleTime:Infinity,retry:1,
  });
  return <Card dir="rtl" className="mb-6 border-amber-200 bg-white/90">
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-xl text-amber-800"><BookOpen className="h-5 w-5"/> تفسير من مصدر مستقل</CardTitle>
      <p className="text-sm text-gray-600">عرض النص المتاح في النسخة الرقمية للتفسير دون توليد آلي. هذه مجموعة مستقلة عن مصادر الشراكة.</p>
    </CardHeader>
    <CardContent className="space-y-4">
      <Select value={slug} onValueChange={setSlug}>
        <SelectTrigger><SelectValue/></SelectTrigger>
        <SelectContent>{TAFSIR_SOURCES.map(s=><SelectItem key={s.slug} value={s.slug}>{s.name} — {s.author}</SelectItem>)}</SelectContent>
      </Select>
      {isLoading?<p>جاري تحميل التفسير...</p>:isError?<p role="alert">تعذّر تحميل التفسير من المصدر.</p>:data?.text?<div className="rounded border border-amber-200 p-4">
        <p className="mb-2 text-sm text-amber-800">المصدر: {source?.name} {data.fromAyah!==Number(ayah)?' — ضمن تفسير الآية '+data.fromAyah:''}</p>
        <p className="whitespace-pre-wrap font-arabic text-lg">{data.text}</p>
      </div>:<p>لا يوجد نص لهذه الآية في هذا المصدر.</p>}
    </CardContent>
  </Card>;
}
