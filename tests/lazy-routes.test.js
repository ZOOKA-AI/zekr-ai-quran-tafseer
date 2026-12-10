import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('every generated route is represented by a lazy import',()=>{
 const original=read('src/pages.config.js');
 const expected=[...original.matchAll(/^import (\w+) from '\.\/pages\/(\w+)';$/gm)].map(m=>m[2]).sort();
 const lazy=read('src/lib/lazyPages.js');
 const actual=[...lazy.matchAll(/^\s+(\w+):\(\)=>import\('\.\.\/pages\/\w+\.jsx'\),$/gm)].map(m=>m[1]).sort();
 assert.deepEqual(actual,expected);
 assert.match(lazy,/saveData/);
});
test('only page body suspends and existing auth gating remains',()=>{
 const app=read('src/App.jsx');
 assert.match(app,/isLoadingPublicSettings \|\| isLoadingAuth/);
 assert.match(app,/auth_required/);
 assert.match(app,/<Layout currentPageName=\{currentPageName\}>[\s\S]*<Suspense/);
 assert.doesNotMatch(app,/from ['"]\.\/pages\.config/);
 assert.doesNotMatch(read('src/lib/NavigationTracker.jsx'),/from ['"]@\/pages\.config/);
 assert.doesNotMatch(read('src/Layout.jsx'),/base44\.auth\.me/);
});
