import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { createPageUrl } from '@/utils';

// Source-only access: never submit partner content or user questions to a model.
export default function SmartChatBot() {
  return <Link to={createPageUrl('Assistant')} aria-label="الباحث الموثّق" title="الباحث الموثّق"
    className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-800 px-3 py-3 text-white shadow-md">
    <BookOpen className="h-5 w-5" />
    <span className="hidden sm:inline">الباحث الموثّق</span>
  </Link>;
}
