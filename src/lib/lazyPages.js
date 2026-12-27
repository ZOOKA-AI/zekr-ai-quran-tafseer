// Keep this public route registry aligned with pages.config.js; the generated eager config is not imported at runtime.
import {lazy} from 'react';
export const mainPageKey='Quran';
const loaders={
  Achievements:()=>import('../pages/Achievements.jsx'),
  Adhkar:()=>import('../pages/Adhkar.jsx'),
  AdminDashboard:()=>import('../pages/AdminDashboard.jsx'),
  AdminPanel:()=>import('../pages/AdminPanel.jsx'),
  Assistant:()=>import('../pages/Assistant.jsx'),
  Bookmarks:()=>import('../pages/Bookmarks.jsx'),
  Calligraphy:()=>import('../pages/Calligraphy.jsx'),
  Dashboard:()=>import('../pages/Dashboard.jsx'),
  Duaa:()=>import('../pages/Duaa.jsx'),
  Home:()=>import('../pages/Home.jsx'),
  ImplementationChecklist:()=>import('../pages/ImplementationChecklist.jsx'),
  Kids:()=>import('../pages/Kids.jsx'),
  MemorizationPlan:()=>import('../pages/MemorizationPlan.jsx'),
  NotificationDocs:()=>import('../pages/NotificationDocs.jsx'),
  NotificationSettings:()=>import('../pages/NotificationSettings.jsx'),
  Notifications:()=>import('../pages/Notifications.jsx'),
  NotificationsDocs:()=>import('../pages/NotificationsDocs.jsx'),
  OrphansAdmin:()=>import('../pages/OrphansAdmin.jsx'),
  OrphansService:()=>import('../pages/OrphansService.jsx'),
  PrayerTimes:()=>import('../pages/PrayerTimes.jsx'),
  Profile:()=>import('../pages/Profile.jsx'),
  ProjectChart:()=>import('../pages/ProjectChart.jsx'),
  Prophets:()=>import('../pages/Prophets.jsx'),
  Quran:()=>import('../pages/Quran.jsx'),
  QuranVirtues:()=>import('../pages/QuranVirtues.jsx'),
  Radio:()=>import('../pages/Radio.jsx'),
  RecitationPlayer:()=>import('../pages/RecitationPlayer.jsx'),
  Reciters:()=>import('../pages/Reciters.jsx'),
  Seerah:()=>import('../pages/Seerah.jsx'),
  Stats:()=>import('../pages/Stats.jsx'),
  SurahView:()=>import('../pages/SurahView.jsx'),
  Tafsir:()=>import('../pages/Tafsir.jsx'),
  Tilawa:()=>import('../pages/Tilawa.jsx'),
  Videos:()=>import('../pages/Videos.jsx'),
  NewMuslim:()=>import('../pages/NewMuslim.jsx'),
};
const pending=new Map();
function loadPage(name){
  if(!Object.hasOwn(loaders,name))return Promise.reject(new Error('Unknown page'));
  if(!pending.has(name)){
    const promise=loaders[name]().catch(error=>{pending.delete(name);throw error;});
    pending.set(name,promise);
  }
  return pending.get(name);
}
// Keep previously shared URLs working without duplicating page modules or players.
const pageAliases={QuranRadio:'Radio'};
const canonicalPages=Object.fromEntries(Object.keys(loaders).map(name=>[name,lazy(()=>loadPage(name))]));
export const Pages={...canonicalPages,...Object.fromEntries(Object.entries(pageAliases).map(([alias,name])=>[alias,canonicalPages[name]]))};
// Warm only the bundled, public Quran index while access checks run.
export function preparePublicHome(){
 if(typeof navigator==='undefined'||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
 loadPage(mainPageKey).catch(()=>{});
}
export function prefetchPage(name){
  if(!Object.hasOwn(loaders,name)||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
  loadPage(name).catch(()=>{});
}
export function pageKeyForPath(pathname){
  if(pathname==='/')return mainPageKey;
  const segment=pathname.replace(/^\//,'').split('/')[0].toLowerCase();
  const key=Object.keys(Pages).find(key=>key.toLowerCase()===segment);
  return pageAliases[key]||key||null;
}
