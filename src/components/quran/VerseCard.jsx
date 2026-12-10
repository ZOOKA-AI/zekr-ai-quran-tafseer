import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookMarked, Share2, Copy, Check, Info, Link2, GitCompare, Pause, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import BookmarkDialog from './BookmarkDialog';
import QuranEncPanel from './QuranEncPanel';

const RECITERS = [
  { id: 'husary', name: 'الحصري', baseUrl: 'https://EveryAyah.com/data/Husary_128kbps/' },
  { id: 'minshawi', name: 'المنشاوي', baseUrl: 'https://EveryAyah.com/data/Minshawy_Murattal_128kbps/' },
  { id: 'abdulbasit', name: 'عبد الباسط', baseUrl: 'https://EveryAyah.com/data/Abdul_Basit_Mujawwad_128kbps/' },
  { id: 'sudais', name: 'السديس', baseUrl: 'https://EveryAyah.com/data/Abdurrahmaan_As-Sudais_192kbps/' },
  { id: 'alafasy', name: 'العفاسي', baseUrl: 'https://EveryAyah.com/data/Alafasy_128kbps/' }
];

const VerseCard = ({ verse, onBookmark }) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('arabic');
  const [showBookmarkDialog, setShowBookmarkDialog] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const shareText = verse.arabic_source_url ? verse.arabic_text + '\n\nالمصدر: QuranEnc.com\n' + verse.arabic_source_url : verse.arabic_text;
  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(shareText); } catch { toast.error('تعذر النسخ'); return; }
    setCopied(true);
    toast.success('تم النسخ بنجاح');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `سورة - آية ${verse.verse_number}`,
        text: shareText,
      });
    } else {
      toast.info('المشاركة غير متوفرة على هذا المتصفح');
    }
  };

  const buildAudioUrl = () => {
    const surah = String(verse.surah_number).padStart(3, '0');
    const ayah = String(verse.verse_number).padStart(3, '0');
    return RECITERS[0].baseUrl + surah + ayah + '.mp3';
  };

  const toggleAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(buildAudioUrl());
      
      audioRef.current.onended = () => {
        setIsPlaying(false);
      };
      
      audioRef.current.onerror = () => {
        toast.error('حدث خطأ في تشغيل الصوت');
        setIsPlaying(false);
      };
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return (
    <Card data-testid="public-verse-card" className="bg-white border-2 border-gray-100 hover:border-emerald-200 transition-all shadow-md hover:shadow-xl">
      <div className="p-6">
        <QuranEncPanel surah={verse.surah_number} ayah={verse.verse_number} />
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
              آية {verse.verse_number}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleAudio}
              className={`${isPlaying ? 'bg-emerald-100 border-emerald-400' : ''} hover:bg-emerald-50`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 ml-1" />
                  إيقاف
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 ml-1" />
                  استماع
                </>
              )}
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-emerald-50 hover:text-emerald-600"
              onClick={handleCopy}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-emerald-50 hover:text-emerald-600"
              onClick={handleShare}
            >
              <Share2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-amber-50 hover:text-amber-600"
              onClick={() => setShowBookmarkDialog(true)}
            >
              <BookMarked className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <p className="mb-4 text-xs text-gray-600">{verse.arabic_source_url ? <>النص العربي من <a className="underline" href={verse.arabic_source_url} target="_blank" rel="noopener noreferrer">QuranEnc.com</a>.</> : 'نص القراءة من بيانات التطبيق السابقة. لا تُنسب البيانات القديمة إلى الشريك.'}</p>
        <BookmarkDialog
          isOpen={showBookmarkDialog}
          onClose={() => setShowBookmarkDialog(false)}
          verse={verse}
          onSave={onBookmark}
        />

        {/* Arabic Text */}
        <div className="mb-6 text-center">
          <p className="text-3xl leading-loose font-arabic text-gray-800 p-4 bg-gradient-to-br from-emerald-50/50 to-amber-50/30 rounded-xl">
            {verse.arabic_text} ﴿{verse.verse_number}﴾
          </p>
        </div>

        {/* Tabs for Translations and Tafsir */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="arabic">عربي</TabsTrigger>
            <TabsTrigger value="translations">الترجمات</TabsTrigger>
            <TabsTrigger value="tafsir">التفسير</TabsTrigger>
            <TabsTrigger value="info">معلومات</TabsTrigger>
          </TabsList>

          <TabsContent value="arabic" className="space-y-3">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">النطق بالحروف اللاتينية:</p>
              <p className="text-gray-800 italic">{verse.transliteration || 'غير متوفر'}</p>
            </div>
          </TabsContent>

          <TabsContent value="translations"><p className="rounded-lg bg-emerald-50 p-4 text-gray-800">اختر الترجمة من لوحة QuranEnc الموثقة أعلى الآية.</p></TabsContent>
          <TabsContent value="tafsir"><p className="rounded-lg bg-emerald-50 p-4 text-gray-800">اختر التفسير من لوحة QuranEnc أو افتح صفحة التفسير من المصدر.</p></TabsContent>

          <TabsContent value="info">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">رقم الجزء</p>
                <p className="text-lg font-bold text-gray-800">{verse.juz || '-'}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">رقم الصفحة</p>
                <p className="text-lg font-bold text-gray-800">{verse.page || '-'}</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  );
};

export default VerseCard;