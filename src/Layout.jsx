import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { BookOpen, BookMarked, Home, User, Clock, MessageSquare, Mic, Sparkles, Volume2, Users, Book, Scroll, Star } from 'lucide-react';
import DailyReminders from '@/components/notifications/DailyReminders';
import SmartChatBot from '@/components/assistant/SmartChatBot';
import OfflineIndicator from '@/components/offline/OfflineIndicator';
import ThemeToggle from '@/components/ui/theme-toggle';
import SystemStatus from '@/components/system/SystemStatus';
import AutoUpdate from '@/components/system/AutoUpdate';
import { Toaster } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function Layout({ children, currentPageName }) {
  const [isAdmin, setIsAdmin] = React.useState(false);

  React.useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const user = await base44.auth.me();
      setIsAdmin(user.role === 'admin');
    } catch {
      setIsAdmin(false);
    }
  };

  const navItems = [
    { name: 'الرئيسية', path: 'Home', icon: Home },
    { name: 'القرآن', path: 'Quran', icon: BookOpen },
    { name: 'التفسير', path: 'Tafsir', icon: BookOpen },
    { name: 'قصص الأنبياء', path: 'Prophets', icon: Book },
    { name: 'السيرة', path: 'Seerah', icon: Scroll },
    { name: 'فضائل القرآن', path: 'QuranVirtues', icon: Star },
    { name: 'الأطفال', path: 'Kids', icon: Users },
    { name: '✅ قائمة التنفيذ', path: 'ImplementationChecklist', icon: BookMarked },
    { name: '📊 مخطط المشروع', path: 'ProjectChart', icon: Clock },
    { name: 'الإحصائيات', path: 'Stats', icon: Clock },
    { name: 'خطة الحفظ', path: 'MemorizationPlan', icon: BookOpen },
    { name: 'الإنجازات', path: 'Achievements', icon: Sparkles },
    { name: 'الراديو', path: 'Radio', icon: Volume2 },
    { name: 'التلاوة', path: 'Tilawa', icon: Volume2 },
    { name: 'المقرئين', path: 'Reciters', icon: Mic },
    { name: 'الأدعية', path: 'Duaa', icon: Sparkles },
    { name: 'الأذكار', path: 'Adhkar', icon: BookOpen },
    { name: 'الخطوط', path: 'Calligraphy', icon: Sparkles },
    { name: 'المساعد', path: 'Assistant', icon: MessageSquare },
  ];

  // إضافة زرار الأدمن فقط للأدمن
  const displayNavItems = isAdmin 
    ? [...navItems, { name: '🔐 الأدمن', path: 'AdminDashboard', icon: User }]
    : navItems;

  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      {/* Spiritual Background */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1920&q=80)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-100/70 via-white/80 to-emerald-100/70" />
        </div>
        <Toaster position="top-center" richColors />
        <div className="relative z-10">
        <AutoUpdate />
      <OfflineIndicator />
      <ThemeToggle />
      <SystemStatus />
      <DailyReminders />
      <SmartChatBot />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700;800&display=swap');
        
        * {
          font-family: 'Cairo', sans-serif;
        }
        
        .font-arabic {
          font-family: 'Amiri', serif;
          line-height: 2.5;
        }
        
        .font-urdu {
          font-family: 'Noto Nastaliq Urdu', serif;
        }
        
        :root {
          --emerald-50: #ecfdf5;
          --emerald-600: #059669;
          --emerald-700: #047857;
          --emerald-800: #065f46;
          --amber-300: #fcd34d;
        }
      `}</style>

      {/* Navigation */}
      <nav className="bg-white/5 backdrop-blur-md border-b border-white/10 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center h-16">
            <div className="flex gap-2 flex-wrap justify-center">
              {displayNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPageName === item.path;
                return (
                  <Link key={item.path} to={createPageUrl(item.path)}>
                    <button
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 text-gray-900 shadow-md border border-purple-400/30'
                          : 'text-gray-900 hover:text-gray-700 hover:bg-white/20'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-medium text-sm">{item.name}</span>
                    </button>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>{children}</main>

      {/* Official project identity and source credits */}
      <footer dir="rtl" className="mt-16 bg-emerald-950 text-emerald-50 border-t border-emerald-800">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <div className="mb-8 border-b border-emerald-800 pb-8 text-center">
            <p className="font-arabic text-3xl text-amber-200">﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾</p>
            <p className="mt-2 text-sm text-emerald-200">المزمل، الآية ٤</p>
            <p className="mt-3 text-emerald-100">اللهم اجعلنا من أهل القرآن وخاصته</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-amber-200">ذِكر | Zekr AI</h2>
              <p className="leading-relaxed text-emerald-100">مشروع إسلامي مفتوح المصدر من ZOOKA AI، لخدمة القرآن الكريم والتلاوات والتفسير والمعرفة الإسلامية. محتوى الشركاء متاح للمستخدمين مجانًا.</p>
              <p className="text-sm text-emerald-200">صدقة جارية — جزبية عبد الرحيم هارون علي</p>
              <a className="block break-all underline hover:text-amber-200" href="https://quran.zekr.by.zooka-ai.com" dir="ltr">quran.zekr.by.zooka-ai.com</a>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-amber-200">التعاون ومصادر المحتوى</h2>
              <p className="text-sm leading-relaxed text-emerald-100">شراكة استخدام المحتوى مع IslamHouse وفق تأكيد كتابي بتاريخ ٧ ديسمبر ٢٠٢٦ وشروط المصادر؛ لا تعني اعتمادًا شرعيًا شاملًا للتطبيق.</p>
              <ul className="space-y-2">
                <li><a className="underline hover:text-amber-200" href="https://quranenc.com/">QuranEnc.com</a> — ترجمات المعاني والتفسير</li>
                <li><a className="underline hover:text-amber-200" href="https://hadeethenc.com/">HadeethEnc.com</a> — الأحاديث وشروحها</li>
                <li><a className="underline hover:text-amber-200" href="https://islamhouse.com/">IslamHouse.com</a> — المكتبة الإسلامية</li>
              </ul>
              <p className="text-xs leading-relaxed text-emerald-200">يلتزم المشروع بنقل نصوص الشركاء كما نُشرت، مع التوثيق بجوار كل مادة وعدم إعادة صياغتها بالذكاء الاصطناعي.</p>
            </section>
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-amber-200">التطوير والتواصل</h2>
              <p className="text-emerald-100">ZOOKA AI — الإمارات العربية المتحدة</p>
              <a className="block break-all underline hover:text-amber-200" href="mailto:info@zooka-ai.com" dir="ltr">info@zooka-ai.com</a>
              <a className="block underline hover:text-amber-200" href="https://zooka-ai.com/">الموقع الرسمي لـ ZOOKA AI</a>
              <a className="block underline hover:text-amber-200" href="https://github.com/ZOOKA-AI/zekr-ai-quran-tafseer">المستودع الرسمي على GitHub</a>
              <a className="block underline hover:text-amber-200" href="https://github.com/ZOOKA-AI/zekr-ai-quran-tafseer/blob/main/LICENSE">رخصة الكود MIT</a>
              <p className="text-xs leading-relaxed text-emerald-200">للإبلاغ عن خطأ في المحتوى أو التوثيق، تواصل معنا عبر البريد. حقوق المواد الأصلية محفوظة لأصحابها وفق شروطهم.</p>
            </section>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-800 pt-5 text-xs text-emerald-200">
            <span dir="ltr">© {new Date().getFullYear()} ZOOKA AI · Zekr AI</span>
            <span>المصدر أولًا • أمانة النص • معرفة متاحة للجميع</span>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}