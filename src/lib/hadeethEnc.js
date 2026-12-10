// Read-only retrieval. Do not send returned records to a generative model.
const ROOT = 'https://hadeethenc.com/api/v1';
const langOK = x => typeof x === 'string' && /^[a-z]{2,3}(?:-[a-zA-Z]{2,8})?$/.test(x);
const idOK = x => typeof x === 'string' && /^[1-9][0-9]{0,9}$/.test(x);
const nonempty = x => typeof x === 'string' && x.trim().length > 0;
export function parseHadith(data, language, id) {
  if (!idOK(id) || !langOK(language) || String(data?.id) !== id ||
      !nonempty(data?.title) || !nonempty(data?.hadeeth) ||
      !nonempty(data?.explanation) || !Array.isArray(data?.translations) ||
      !data.translations.every(langOK) || !data.translations.includes(language)) {
    throw new Error('invalid-hadith');
  }
  for (const field of ['hadeeth_intro','attribution','grade','reference']) {
    if (data[field] != null && typeof data[field] !== 'string') throw new Error('invalid-'+field);
  }
  if (data.hints != null && (!Array.isArray(data.hints) || !data.hints.every(x=>typeof x==='string'))) throw new Error('invalid-hints');
  if (data.words_meanings != null && (!Array.isArray(data.words_meanings) ||
      !data.words_meanings.every(x=>typeof x?.word==='string' && typeof x?.meaning==='string'))) throw new Error('invalid-words');
  // Keep the entire source response for auditing; render the documented fields without trimming.
  return {id, language, source:'HadeethEnc.com',
    url:'https://hadeethenc.com/'+language+'/browse/hadith/'+id,
    record:structuredClone(data)};
}
export function hadithText(item) {
  const d=item.record;
  return [d.title,d.hadeeth_intro,d.hadeeth,d.attribution,d.grade,d.explanation,
    ...(d.hints||[]),...(d.words_meanings||[]).map(x=>x.word+'\n'+x.meaning),
    d.reference,'Source: HadeethEnc.com',item.url].filter(x=>typeof x==='string'&&x.length).join('\n\n');
}
export function createHadithClient(fetcher=globalThis.fetch) {
  async function get(path) {
    const response=await fetcher(ROOT+'/'+path,{redirect:'error',signal:AbortSignal.timeout(10000),headers:{Accept:'application/json'}});
    if (!response.ok) throw new Error('hadeethenc-http-'+response.status);
    return response.json();
  }
  async function languages() {
    const list=await get('languages');
    if (!Array.isArray(list)) throw new Error('invalid-languages');
    return list.filter(x=>langOK(x?.code)&&nonempty(x?.native));
  }
  async function hadith(language,id) {
    if (!langOK(language)||!idOK(id)) throw new Error('invalid-request');
    return parseHadith(await get('hadeeths/one/?language='+encodeURIComponent(language)+'&id='+id),language,id);
  }
  return {languages,hadith};
}
export const hadeethEnc=createHadithClient();
