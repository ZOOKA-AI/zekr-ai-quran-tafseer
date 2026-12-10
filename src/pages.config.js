/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import Achievements from './pages/Achievements';
import Adhkar from './pages/Adhkar';
import AdminDashboard from './pages/AdminDashboard';
import AdminPanel from './pages/AdminPanel';
import Assistant from './pages/Assistant';
import Bookmarks from './pages/Bookmarks';
import Calligraphy from './pages/Calligraphy';
import Dashboard from './pages/Dashboard';
import Duaa from './pages/Duaa';
import Home from './pages/Home';
import ImplementationChecklist from './pages/ImplementationChecklist';
import Kids from './pages/Kids';
import MemorizationPlan from './pages/MemorizationPlan';
import NotificationDocs from './pages/NotificationDocs';
import NotificationSettings from './pages/NotificationSettings';
import Notifications from './pages/Notifications';
import NotificationsDocs from './pages/NotificationsDocs';
import OrphansAdmin from './pages/OrphansAdmin';
import OrphansService from './pages/OrphansService';
import PrayerTimes from './pages/PrayerTimes';
import Profile from './pages/Profile';
import ProjectChart from './pages/ProjectChart';
import Prophets from './pages/Prophets';
import Quran from './pages/Quran';
import QuranVirtues from './pages/QuranVirtues';
import Radio from './pages/Radio';
import RecitationPlayer from './pages/RecitationPlayer';
import Reciters from './pages/Reciters';
import Seerah from './pages/Seerah';
import Stats from './pages/Stats';
import SurahView from './pages/SurahView';
import Tafsir from './pages/Tafsir';
import Tilawa from './pages/Tilawa';
import Videos from './pages/Videos';
import NewMuslim from './pages/NewMuslim';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Achievements": Achievements,
    "Adhkar": Adhkar,
    "AdminDashboard": AdminDashboard,
    "AdminPanel": AdminPanel,
    "Assistant": Assistant,
    "Bookmarks": Bookmarks,
    "Calligraphy": Calligraphy,
    "Dashboard": Dashboard,
    "Duaa": Duaa,
    "Home": Home,
    "ImplementationChecklist": ImplementationChecklist,
    "Kids": Kids,
    "MemorizationPlan": MemorizationPlan,
    "NotificationDocs": NotificationDocs,
    "NotificationSettings": NotificationSettings,
    "Notifications": Notifications,
    "NotificationsDocs": NotificationsDocs,
    "OrphansAdmin": OrphansAdmin,
    "OrphansService": OrphansService,
    "PrayerTimes": PrayerTimes,
    "Profile": Profile,
    "ProjectChart": ProjectChart,
    "Prophets": Prophets,
    "Quran": Quran,
    "QuranVirtues": QuranVirtues,
    "Radio": Radio,
    "RecitationPlayer": RecitationPlayer,
    "Reciters": Reciters,
    "Seerah": Seerah,
    "Stats": Stats,
    "SurahView": SurahView,
    "Tafsir": Tafsir,
    "Tilawa": Tilawa,
    "Videos": Videos,
    "NewMuslim": NewMuslim,
}

export const pagesConfig = {
    mainPage: "Quran",
    Pages: PAGES,
    Layout: __Layout,
};