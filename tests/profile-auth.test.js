import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('SDK uses the verified hosted Base44 app origin, not the Vercel SPA',()=>{
 const s=read('src/api/base44Client.js');
 assert.match(s,/HOSTED_AUTH_ORIGIN = 'https:\/\/zekr-ai-copy-e8a95db7\.base44\.app'/);
 assert.match(s,/appBaseUrl: HOSTED_AUTH_ORIGIN/);
 const c=read('src/lib/AuthContext.jsx');
 assert.match(c,/base44\.auth\.logout\(new URL\('\/', window\.location\.origin\)\.href\)/);
 assert.match(c,/queryClientInstance\.clear\(\)/);
});
test('guest profile never lists personal bookmarks and has an explicit login',()=>{
 const s=read('src/pages/Profile.jsx');
 assert.match(s,/enabled: signedIn && Boolean\(user\?\.email\)/);
 assert.match(s,/Bookmark\.filter\(\{ created_by: user\.email \}/);
 assert.match(s,/queryKey: \['userBookmarks', user\?\.id\]/);
 assert.match(s,/data-testid="profile-guest"/);
 assert.match(s,/onClick=\{navigateToLogin\}/);
 assert.match(s,/onClick=\{logout\}/);
 assert.doesNotMatch(s,/base44\.auth\.logout\(/);
});
test('profile tabs wrap inside the phone viewport',()=>{
 const s=read('src/pages/Profile.jsx');
 assert.match(s,/data-testid="profile-tabs"/);
 assert.match(s,/grid-cols-3 h-auto/);
 assert.match(s,/whitespace-normal break-words/);
});
