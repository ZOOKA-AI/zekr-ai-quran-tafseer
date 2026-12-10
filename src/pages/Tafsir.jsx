import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { validVerse } from '@/lib/quranEnc';
import { ALL_SURAHS } from '@/components/quran/QuranData';
import AskAboutVerse from '@/components/tafsir/AskAboutVerse';
import QuranEncPanel from '@/components/quran/QuranEncPanel';
import PartnerLibraryPanel from '@/components/quran/PartnerLibraryPanel';

export default function Tafsir() {
  const [surah, setSurah] = useState(1);
  const [ayah, setAyah] = useState(1);

  const { data: verse, isLoading } = useQuery({
    queryKey: ['tafsir', surah, ayah],
    enabled: validVerse(surah,ayah),
    queryFn: async () => {
      const rows = await base44.entities.Verse.filter({ surah_number: surah, verse_number: ayah });
      return rows?.[0] || null;
    },
  });

  const currentSurah = ALL_SURAHS.find((s) => s.number === Number(surah));

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-6" dir="rtl">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-2 font-arabic">التفسير الميسر</h1>
          <p className="text-gray-700">ابن كثير • الطبري • السعدي</p>
        </div>

        {/* Controls */}
        <Card className="bg-white/90 border-2 border-emerald-200 shadow-lg mb-8">
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold mb-2 text-emerald-700">اختر السورة</label>
              <Select value={String(surah)} onValueChange={(v) => {setSurah(Number(v));setAyah(1);}}>
                <SelectTrigger className="bg-white h-11 border-emerald-300">
                  <SelectValue placeholder="السورة" />
                </SelectTrigger>
                <SelectContent className="bg-white max-h-80">
                  {ALL_SURAHS.map((s) => (
                    <SelectItem key={s.number} value={String(s.number)}>
                      {s.number}. {s.name} — {s.verses_count} آية
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-2 text-emerald-700">رقم الآية</label>
              <Input
                type="number"
                min={1}
                max={currentSurah?.verses_count || 1}
                value={ayah}
                onChange={(e) => setAyah(Number(e.target.value || 1))}
                className="h-11 border-emerald-300"
              />
            </div>
            <div className="flex items-end">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 h-11">عرض التفسير</Button>
            </div>
          </CardContent>
        </Card>

        {/* Verse */}
        <Card className="bg-white/90 border-2 border-emerald-200 shadow-lg mb-6">
          <CardHeader>
            <CardTitle className="text-2xl text-emerald-700">
              {currentSurah ? `﴿ ${currentSurah.arabic_name} ﴾ • آية ${ayah}` : 'الآية'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-gray-600">جاري التحميل...</p>
            ) : verse ? (
              <p className="text-3xl text-gray-900 font-arabic leading-loose text-center">{verse.arabic_text}</p>
            ) : (
              <p className="text-gray-600">لا توجد بيانات لهذه الآية حالياً.</p>
            )}
          </CardContent>
        </Card>

        <QuranEncPanel surah={surah} ayah={ayah} />
        <PartnerLibraryPanel />
        {validVerse(surah,ayah)&&<AskAboutVerse surah={surah} ayah={ayah} /> }

        <p className="text-sm text-gray-700">التفسير القديم المخزن محفوظ دون حذف، ولا يُعرض هنا إلى أن يُتحقق من مصدره وإصداره.</p>
      </div>
    </div>
  );
}