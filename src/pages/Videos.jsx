import {Film,BookOpen,Headphones,Library} from 'lucide-react';
import {Link} from 'react-router-dom';
import MediaShelf from '@/components/listening/MediaShelf';
import {partnerCatalogUrl} from '@/lib/listeningMedia';

export default function Videos(){
 return <div data-testid="zekr-videos-page" className="zekr-media-page" dir="rtl">
 <header className="zekr-media-hero">
  <p className="zekr-media-kicker flex items-center gap-2"><Film className="h-4 w-4"/> ذِكر · مشاهدة ومعرفة</p>
  <div><h1>مكتبتك المرئية</h1><p className="zekr-media-muted mt-2">اكتشف القرآن والتفسير والعبادات والسيرة. مواد كاملة من الناشر، مجانية ودون إعلانات داخلية.</p></div>
  <div className="zekr-media-hero-actions"><Link to="/home" className="zekr-media-button"><Headphones className="h-4 w-4"/> الاستماع</Link><Link to="/quran" className="zekr-media-button"><BookOpen className="h-4 w-4"/> المصحف</Link><a href={partnerCatalogUrl('videos')} target="_blank" rel="noopener noreferrer" className="zekr-media-button"><Library className="h-4 w-4"/> المكتبة الأصلية</a></div>
 </header>
 <MediaShelf type="videos" enabled discovery/>
 </div>
}
