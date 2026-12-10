import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { ArrowRight, Search as SearchIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AudioPlayer from '../components/quran/AudioPlayer';
import { loadArabicSurah } from '@/lib/publicSurah';
import { validVerse } from '@/lib/quranEnc';
import VerseCard from '../components/quran/VerseCard';
import { toast } from 'sonner';

export default function SurahView() {
  const urlParams = new URLSearchParams(window.location.search);
  const requested = Number(urlParams.get('surah') || '1');
  const surahNumber = validVerse(requested, 1) ? requested : 1;
  
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  const { data: verses = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['verified-public-surah', surahNumber],
    queryFn: ({signal}) => loadArabicSurah(surahNumber, {signal}),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const createBookmarkMutation = useMutation({
    mutationFn: (bookmarkData) => base44.entities.Bookmark.create(bookmarkData),
    onSuccess: () => {
      toast.success('تم حفظ الآية في المفضلة');
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
    },
  });

  const normalize = value => value.normalize('NFKC').replace(/\p{M}/gu, '').replace(/[ٱأإآ]/gu, 'ا');
  const normalizedSearch = normalize(searchTerm.trim());
  const displayedVerses = normalizedSearch ? verses.filter(v => normalize(v.arabic_text).includes(normalizedSearch)) : verses;
  // Never substitute example text for a missing Quran verse.
  const versesToShow = displayedVerses;
  const source = verses[0]?.arabic_source_url;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-800 text-white">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <Link to={createPageUrl('Quran')}>
            <Button variant="ghost" className="text-white hover:bg-white/10 mb-6">
              <ArrowRight className="w-5 h-5 ml-2" />
              العودة للقائمة
            </Button>
          </Link>
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-2">سورة رقم {surahNumber}</h1>
            <p className="text-emerald-100">اقرأ واستمع وتدبّر</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Audio Player */}
        <div className="mb-8">
          <AudioPlayer surahNumber={surahNumber} />
          <p className="mt-3 text-sm text-gray-700">التلاوة متاحة؛ لا يتم إبراز الآيات دون توقيت موثّق.</p>
        </div>

        {source && <p className="mb-5 text-sm">مصدر النص العربي: <a className="underline" href={source} target="_blank" rel="noopener noreferrer">QuranEnc.com</a>. الترجمات والحواشي في لوحة كل آية.</p>}
        <label className="mb-8 block">ابحث داخل السورة
          <input type="search" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="mt-2 w-full rounded-lg border px-4 py-2" />
        </label>
        {normalizedSearch && !isLoading && !isError && (
          <div className="mb-6 flex items-center gap-2">
            <SearchIcon className="w-5 h-5" />
            <span>عرض {versesToShow.length} نتيجة من أصل {verses.length} آية</span>
            <Button variant="outline" size="sm" onClick={()=>setSearchTerm('')}>إلغاء البحث</Button>
          </div>
        )}

        {/* Verses */}
        {isLoading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">جاري التحميل...</p>
          </div>
        ) : isError ? (
          <div role="alert" className="rounded-xl bg-white p-6">تعذر تحميل النص من مصدره الآن. <Button onClick={()=>refetch()}>إعادة المحاولة</Button></div>
        ) : versesToShow.length === 0 ? (
          <p role="status" className="rounded-xl bg-white p-6">لا توجد نتائج مطابقة داخل هذه السورة.</p>
        ) : (
          <div className="space-y-6">
            {versesToShow.map((verse) => (
              <VerseCard
                key={verse.id}
                verse={verse}
                onBookmark={data=>createBookmarkMutation.mutate(data)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}