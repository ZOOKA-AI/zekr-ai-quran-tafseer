import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, serverUrl, token, functionsVersion } = appParams;

// Base44 owns hosted login and logout. Vercel only serves the SPA.
export const HOSTED_AUTH_ORIGIN = 'https://zekr-ai-copy-e8a95db7.base44.app';
export const base44 = createClient({
  appId,
  appBaseUrl: HOSTED_AUTH_ORIGIN,
  serverUrl,
  token,
  functionsVersion,
  requiresAuth: false
});
