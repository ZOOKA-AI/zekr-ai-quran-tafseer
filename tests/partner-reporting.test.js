import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {partnerReportLink} from '../src/lib/partnerReporting.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('partner reporting opens only a draft to the official contact with source and reference',()=>{
 const u=partnerReportLink({source:'QuranEnc.com',url:'https://quranenc.com/api/v1/translation/aya/english_saheeh/1/1',reference:'1:1 / 1.1.2'});
 assert.ok(u.startsWith('mailto:admin@islamhouse.com?'));assert.match(decodeURIComponent(u),/1:1 \/ 1\.1\.2/);
 assert.throws(()=>partnerReportLink({source:'QuranEnc.com',url:'https://example.org'}));
});
test('legacy generative frontend entry points are retired',()=>{
 for(const p of ['src/components/tilawa/CameraScanner.jsx','src/components/camera/CameraReader.jsx','src/components/assistant/SmartVoiceBot.jsx','src/components/assistant/AdvancedVoiceBot.jsx','src/components/orphans/OrphanBot.jsx','src/pages/AdminPanel.jsx'])assert.doesNotMatch(read(p),/InvokeLLM|GenerateImage|UploadFile|agents\./);
});
test('no unverified legacy translations or tafsir on principal reading screens',()=>{
 for(const p of ['src/components/quran/VerseCard.jsx','src/pages/Tafsir.jsx'])assert.doesNotMatch(read(p),/verse\??\.translation_english|verse\??\.tafsir_saadi|<CompareTafsirDialog/);
 assert.match(read('src/lib/localTafsir.js'),/return data\.text;/);
});
