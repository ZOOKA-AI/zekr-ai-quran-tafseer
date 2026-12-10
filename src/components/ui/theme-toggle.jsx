import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <Button
      onClick={() => setIsDark(!isDark)}
      variant="ghost"
      size="icon"
      aria-label={isDark?"تفعيل الوضع الفاتح":"تفعيل الوضع الداكن"}
      aria-pressed={isDark}
      className="rounded-lg w-10 h-10 text-emerald-800"
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-amber-600" />
      ) : (
        <Moon className="w-5 h-5 text-emerald-700" />
      )}
    </Button>
  );
}