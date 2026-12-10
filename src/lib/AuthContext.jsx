import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { appParams } from '@/lib/app-params';
import { queryClientInstance } from '@/lib/query-client';
import { createAxiosClient } from '@base44/sdk/dist/utils/axios-client';
import { withStartupDeadline, normalizeStartupError, STARTUP_DEADLINE_MS } from './startupDeadline';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [appPublicSettings, setAppPublicSettings] = useState(null); // Contains only { id, public_settings }

  // Invalidate any result from a previous check or from before logout.
  const checkVersion=useRef(0);

  useEffect(() => {
    void checkAppState();
    return ()=>{checkVersion.current++;};
  }, []);

  const checkAppState = async () => {
    const version=++checkVersion.current;
    const current=()=>version===checkVersion.current;
    setIsLoadingPublicSettings(true);
    setIsLoadingAuth(true);
    setAuthError(null);
    setUser(null);
    setIsAuthenticated(false);
    setAppPublicSettings(null);

    try {
      const appClient = createAxiosClient({
        baseURL: `${appParams.serverUrl}/api/apps/public`,
        headers: { 'X-App-Id': appParams.appId },
        token: appParams.token,
        interceptResponses: true
      });

      // The public policy and session lookup can run together, but no account
      // or protected route becomes available until the policy has succeeded.
      const policy=withStartupDeadline(signal=>appClient.get(
        `/prod/public-settings/by-id/${appParams.appId}`,
        {signal,timeout:STARTUP_DEADLINE_MS}
      ));
      const session=appParams.token
        ?withStartupDeadline(()=>base44.auth.me()).then(value=>({ok:true,value}),error=>({ok:false,error}))
        :Promise.resolve({ok:true,value:null});
      const publicSettings=await policy;
      if(!current())return;
      setAppPublicSettings(publicSettings);
      setIsLoadingPublicSettings(false);
      const result=await session;
      if(!current())return;
      if(!result.ok)throw result.error;
      if(appParams.token&&!result.value?.id)throw Error('session-unverified');
      setUser(result.value);
      setIsAuthenticated(Boolean(result.value?.id));
    } catch (error) {
      if(!current())return;
      setUser(null);
      setIsAuthenticated(false);
      setAuthError(normalizeStartupError(error));
    } finally {
      if(current()){
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
      }
    }
  };

  const logout = () => {
    checkVersion.current++;
    setUser(null);
    setIsAuthenticated(false);
    setAuthError(null);
    queryClientInstance.clear();
    // The SDK clears its local identity and hosted Base44 session cookies.
    // Return only to this app's public home, never a stale or user-supplied URL.
    base44.auth.logout(new URL('/', window.location.origin).href);
  };

  const navigateToLogin = () => {
    base44.auth.redirectToLogin(new URL('/profile', window.location.origin).href);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      logout,
      navigateToLogin,
      checkAppState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
