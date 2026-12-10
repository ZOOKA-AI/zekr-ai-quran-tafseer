import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = p => readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('public assistant uses source retrieval only',()=>{
 const s=read('src/pages/Assistant.jsx');
 assert.match(s,/QuranEncPanel/);assert.match(s,/PartnerLibraryPanel/);
 assert.doesNotMatch(s,/InvokeLLM|agents\.|localModel|api\.zaka\.ai/);
});
test('floating helper links to source-only assistant',()=>{
 const s=read('src/components/assistant/SmartChatBot.jsx');
 assert.match(s,/createPageUrl\('Assistant'\)/);
 assert.doesNotMatch(s,/InvokeLLM|agents\.|fetch\(|api\.zaka\.ai/);
});
test('no fabricated Quran fallback in reader',()=>{
 const s=read('src/pages/SurahView.jsx');
 assert.doesNotMatch(s,/sampleVerses/);assert.match(s,/const versesToShow = displayedVerses;/);
});
test('local tafsir reading is non-generative and not truncated',()=>{
 const s=read('src/components/tafsir/AskAboutVerse.jsx');
 assert.doesNotMatch(s,/localModel|explainFromPassage|loadModel|VITE_ENABLE_LOCAL_SIMPLIFY|\.slice\(/);
 assert.match(s,/\{data\.text\}/);
});
