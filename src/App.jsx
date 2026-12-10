import './App.css'
import { Suspense, useEffect, useRef } from 'react'
import Layout from './Layout.jsx'
import { Pages, mainPageKey, pageKeyForPath, preparePublicHome } from './lib/lazyPages'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import StartupScreen from '@/components/system/StartupScreen';

const MainPage=Pages[mainPageKey];
function RouteLoading(){return <div role="status" aria-live="polite" className="mx-auto min-h-[40vh] max-w-7xl px-4 py-8"><div className="h-4 w-32 animate-pulse rounded bg-emerald-100"/><p className="mt-4 text-sm text-gray-600 dark:text-gray-300">جاري فتح الصفحة…</p></div>}
const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin, checkAppState } = useAuth();
  const location=useLocation();
  const redirectStarted=useRef(false);
  useEffect(()=>{
    // This loads only the static public home module; it does not render a
    // protected page, create a session, or relax the access-policy check.
    if(pageKeyForPath(location.pathname)===mainPageKey)preparePublicHome();
  },[location.pathname]);
  useEffect(()=>{
    if(isLoadingAuth||isLoadingPublicSettings||authError?.type!=='auth_required'){redirectStarted.current=false;return;}
    if(!redirectStarted.current){redirectStarted.current=true;navigateToLogin();}
  },[isLoadingAuth,isLoadingPublicSettings,authError?.type,navigateToLogin]);

  // Keep the existing access gate. Never treat a slow or failed check as
  // permission to render private routes.
  if (isLoadingPublicSettings || isLoadingAuth) return <StartupScreen />;

  if (authError?.type==='user_not_registered') return <UserNotRegisteredError />;
  if (authError?.type==='auth_required') return <StartupScreen redirecting onRetry={navigateToLogin}/>;
  if (authError) return <StartupScreen error={authError.type} onRetry={checkAppState}/>;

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
