// QuranEnc partner content: never pass returned texts to a generative model.
const ROOT = 'https://quranenc.com/api/v1';
const COUNTS = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const TTL = 5 * 60 * 1000;
const isText = v => typeof v === 'string' && v.trim().length > 0;
const keyOK = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v);
export function validVerse(s, a) {
  return Number.isInteger(s) && s >= 1 && s <= 114 &&
    Number.isInteger(a) && a >= 1 && a <= COUNTS[s-1];
}
export function parseCatalog(data) {
  if (!Array.isArray(data?.translations)) throw new Error('invalid-catalog');
  return data.translations.filter(x => keyOK(x?.key) && isText(x.title) &&
    isText(x.version) && isText(x.language_iso_code) &&
    (x.direction === 'rtl' || x.direction === 'ltr')).map(x => ({
      key:x.key, title:x.title, version:x.version, language:x.language_iso_code,
      direction:x.direction, description:typeof x.description === 'string' ? x.description : ''
    }));
}
export function parseVerse(data, meta, s, a) {
  const v = data?.result;
  if (!validVerse(s,a) || !keyOK(meta?.key) || !isText(meta?.title) ||
      !isText(meta?.version) || Number(v?.sura) !== s || Number(v?.aya) !== a ||
      !isText(v?.translation) || !isText(v?.arabic_text) ||
      typeof v?.footnotes !== 'string') throw new Error('invalid-verse');
  return Object.freeze({
    ...meta, surah:s, ayah:a, source:'QuranEnc.com',
    url:ROOT+'/translation/aya/'+meta.key+'/'+s+'/'+a,
    arabic:v.arabic_text, text:v.translation, footnotes:v.footnotes
  });
}
export function attributedText(v) {
  return [v.arabic, v.text, v.footnotes, 'Source: QuranEnc.com',
    v.title, v.description, 'Version: '+v.version, v.url].join('\n\n');
}
export function createQuranEncClient(fetcher = globalThis.fetch, now = Date.now) {
  let catalog = null, expiry = 0, pending = null;
  async function json(path) {
    const res = await fetcher(ROOT+'/'+path, {redirect:'error',cache:'no-store',
      headers:{Accept:'application/json'}, signal:AbortSignal.timeout(10000)});
    if (!res.ok) throw new Error('quranenc-http-'+res.status);
    return res.json();
  }
  async function list(force=false) {
    if (!force && catalog && now() < expiry) return catalog;
    if (!force && pending) return pending;
    const task = json('translations/list').then(data=>{
      catalog = parseCatalog(data);
      expiry = now()+TTL;
      return catalog;
    });
    if (!force) pending = task;
    try { return await task; } finally { if(pending===task) pending=null; }
  }
  async function verse(key,s,a) {
    if (!keyOK(key) || !validVerse(s,a)) throw new Error('invalid-request');
    const before = (await list()).find(x=>x.key===key);
    if (!before) throw new Error('unknown-translation');
    const data = await json('translation/aya/'+key+'/'+s+'/'+a);
    // A fresh catalog is necessary here: a TTL alone cannot establish the
    // version of an unversioned response. This reduces, but cannot eliminate,
    // races until the publisher offers an atomic version-pinned endpoint.
    const after = (await list(true)).find(x=>x.key===key);
    if (!after || before.version!==after.version) throw new Error('version-changed');
    return parseVerse(data,after,s,a);
  }
  return {list,verse};
}
export const quranEnc = createQuranEncClient();
