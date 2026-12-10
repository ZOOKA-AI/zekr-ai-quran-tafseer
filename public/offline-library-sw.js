const CACHE='zekr-offline-reader-v2';
const FILES=['/offline-library.html','/offline-library.js','/offline-store.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('zekr-offline-reader-')&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()])));
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==self.location.origin||u.search||!FILES.includes(u.pathname))return;
 event.respondWith(fetch(request).then(async res=>{
 if(!res.ok)throw Error('reader-unavailable');
 const cache=await caches.open(CACHE);await cache.put(u.pathname,res.clone());return res;
 }).catch(async()=>{const cached=await caches.match(u.pathname);return cached||new Response('Offline reader unavailable',{status:503});}));
});

self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const route=event.notification.data?.route;
 const path=['/PrayerTimes','/Adhkar','/Duaa','/Quran','/Notifications','/MemorizationPlan','/SurahView?surah=18'].includes(route)?route:'/PrayerTimes';
 event.waitUntil(self.clients.openWindow(path));
});
