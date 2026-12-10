// Publisher-owned public destinations. These are links, not imported audio feeds.
export const NATIONAL_RADIO = Object.freeze([
  {
    "id": "sa-quran",
    "country": "sa",
    "label": "السعودية",
    "name": "إذاعة القرآن الكريم السعودية",
    "publisher": "هيئة الإذاعة والتلفزيون السعودية",
    "url": "https://radioplus.sba.sa/live/4",
    "note": "في مشغّل الإذاعة، اختر «الصوت» بدل «الفيديو».",
    "method": "web"
  },
  {
    "id": "eg-cairo",
    "country": "eg",
    "label": "مصر",
    "name": "إذاعة القرآن الكريم من القاهرة",
    "publisher": "إذاعة القرآن الكريم من القاهرة",
    "url": "https://misrquran.gov.eg/home",
    "note": "اضغط «البث الإذاعي المباشر» في مشغّل الإذاعة.",
    "method": "web"
  },
  {
    "id": "ae-abudhabi",
    "country": "ae",
    "label": "الإمارات",
    "name": "إذاعة القرآن الكريم من أبوظبي",
    "publisher": "شبكة أبوظبي للإعلام",
    "url": "https://www.admn.ae/ar/brand/4197608/%D8%A5%D8%B0%D8%A7%D8%B9%D8%A9-%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86-%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85",
    "note": "الاستماع عبر منصة الناشر. العين 88.6 FM · أبوظبي 98.1 FM.",
    "method": "app"
  }
]);
export const RECORDED_PROGRAMMES = Object.freeze([
  {
    "id": "archive",
    "type": "مجموعة تسجيلات",
    "title": "روائع الابتهالات",
    "subtitle": "تسجيلات إذاعة القرآن الكريم من القاهرة",
    "url": "https://misrquran.gov.eg/programmes/details/9381eec0-108d-4aff-8788-86319db40f53"
  },
  {
    "id": "naqshabandi",
    "type": "ابتهالات",
    "title": "ابتهالات النقشبندي",
    "subtitle": "سيد النقشبندي",
    "url": "https://misrquran.gov.eg/audio-details/df27fd8f-e0d1-4532-834b-088827821ed7"
  },
  {
    "id": "toubar-tawashih",
    "type": "توشيح",
    "title": "يا أيها المختار",
    "subtitle": "نصر الدين طوبار",
    "url": "https://misrquran.gov.eg/audio-details/c786ee10-c786-4173-8826-34c9e5200b5b"
  },
  {
    "id": "toubar-ibtihal",
    "type": "ابتهال",
    "title": "هو الله رب الوجود",
    "subtitle": "نصر الدين طوبار",
    "url": "https://misrquran.gov.eg/audio-details/9481e3e7-3d78-48fb-b719-ab4cd0724071"
  },
  {
    "id": "toubar-ya-man",
    "type": "ابتهال",
    "title": "يا من تجلّى للبرية رحمة",
    "subtitle": "نصر الدين طوبار",
    "url": "https://misrquran.gov.eg/audio-details/50a27962-6236-4bbc-bd93-bcce32ef2e3d"
  }
]);
export const RADIO_COUNTRIES = Object.freeze([
  {id:'all',label:'كل الدول'},
  {id:'sa',label:'السعودية'},
  {id:'eg',label:'مصر'},
  {id:'ae',label:'الإمارات'},
]);
export function nationalRadioFor(country) {
  if (country === 'all') return NATIONAL_RADIO;
  return NATIONAL_RADIO.filter(station => station.country === country);
}
