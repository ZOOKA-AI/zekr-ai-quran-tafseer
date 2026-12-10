import './App.css'
import { Suspense } from 'react'
import Layout from './Layout.jsx'
import { Pages, mainPageKey, pageKeyForPath } from './lib/lazyPages'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

const MainPage=Pages[mainPageKey];
function RouteLoading(){return <div role="status" aria-live="polite" className="mx-auto min-h-[40vh] max-w-7xl px-4 py-8"><div className="h-4 w-32 animate-pulse rounded bg-emerald-100"/><p className="mt-4 text-sm text-gray-600 dark:text-gray-300">جاري فتح الصفحة…</p></div>}
const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const location=useLocation();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Keep the shell mounted: only the route body waits for its chunk.
  const currentPageName=pageKeyForPath(location.pathname);
  if(!currentPageName)return <PageNotFound />;
  return <Layout currentPageName={currentPageName}>
    <Suspense fallback={<RouteLoading/>}>
      <Routes>
        <Route path="/" element={<MainPage/>}/>
        {Object.entries(Pages).map(([path,Page])=><Route key={path} path={`/${path}`} element={<Page/>}/>)}
        <Route path="*" element={<PageNotFound/>}/>
      </Routes>
    </Suspense>
  </Layout>;
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
