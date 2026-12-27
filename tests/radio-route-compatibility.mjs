import test from 'node:test';
import assert from 'node:assert/strict';
import {matchRoutes} from 'react-router-dom';
import {Pages, pageKeyForPath} from '../src/lib/lazyPages.js';

const routes=Object.keys(Pages).map(name=>({path:`/${name}`}));

test('legacy QuranRadio URLs match a route and select the existing Radio page',()=>{
 for(const pathname of ['/quranradio','/QuranRadio','/QURANRADIO','/quranradio/']){
  assert.ok(matchRoutes(routes,pathname),`${pathname} must not fall through to 404`);
  assert.equal(pageKeyForPath(pathname),'Radio');
 }
 assert.equal(Pages.QuranRadio,Pages.Radio,'both routes must reuse the same lazy page');
});

test('legacy radio links with query and fragment still match without rewriting the URL',()=>{
 const location={pathname:'/quranradio',search:'?station=123',hash:'#reciter-radio'};
 assert.ok(matchRoutes(routes,location));
 assert.equal(pageKeyForPath(location.pathname),'Radio');
 assert.deepEqual(location,{pathname:'/quranradio',search:'?station=123',hash:'#reciter-radio'});
});

test('canonical radio routing and unknown-page handling remain unchanged',()=>{
 for(const pathname of ['/radio','/Radio','/radio/']){
  assert.ok(matchRoutes(routes,pathname));
  assert.equal(pageKeyForPath(pathname),'Radio');
 }
 assert.equal(pageKeyForPath('/quranradio-missing'),null);
 assert.equal(matchRoutes(routes,'/quranradio/missing'),null);
 assert.equal(pageKeyForPath('/not-a-page'),null);
});
