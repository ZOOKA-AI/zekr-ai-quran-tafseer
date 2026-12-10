import { validVerse } from './quranEnc.js';

const ROOT = 'https://quranenc.com/api/v1/translation/sura/english_saheeh/';

export function parseArabicSurah(payload, surah) {
  const rows = payload?.result;
  if (!validVerse(surah, 1) || !Array.isArray(rows) ||
      !validVerse(surah, rows.length) || validVerse(surah, rows.length + 1)) {
    throw new Error('incomplete-publisher-surah');
  }
  return rows.map((row, index) => {
    const ayah = index + 1;
    if (Number(row?.sura) !== surah || Number(row?.aya) !== ayah ||
        typeof row?.arabic_text !== 'string' || !row.arabic_text.trim() ||
        /[<>]/u.test(row.arabic_text)) {
      throw new Error('invalid-publisher-verse');
    }
    return {
      id: 'quranenc-' + surah + '-' + ayah,
      surah_number: surah,
      verse_number: ayah,
      arabic_text: row.arabic_text,
      arabic_source_url: ROOT + surah,
    };
  });
}

export async function loadArabicSurah(surah, { fetcher = globalThis.fetch, signal } = {}) {
  if (!validVerse(surah, 1)) throw new Error('invalid-surah');
  const bound = AbortSignal.timeout(10000);
  const response = await fetcher(ROOT + surah, {
    signal: signal ? AbortSignal.any([signal, bound]) : bound,
    headers: { Accept: 'application/json' },
    redirect: 'error',
    credentials: 'omit',
  });
  if (!response.ok) throw new Error('publisher-http-' + response.status);
  return parseArabicSurah(await response.json(), surah);
}
