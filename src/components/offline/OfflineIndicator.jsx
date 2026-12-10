import { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { toast } from 'sonner';

export default function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('✅ عاد الاتصال بالإنترنت');
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.info('📱 وضع بدون اتصال - بعض الميزات محدودة');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="mx-auto max-w-7xl bg-amber-50 text-amber-900 px-4 py-2 flex items-center gap-2 text-sm">
      <WifiOff className="w-5 h-5" />
      <span className="font-bold">لا يوجد اتصال — بعض الوظائف تحتاج إلى الإنترنت</span>
    </div>
  );
}