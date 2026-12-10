import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('source-first shell has expandable menu and preserves source credits',()=>{
 const s=read('src/Layout.jsx');
 assert.match(s,/aria-expanded=\{menuOpen\}/);assert.match(s,/QuranEnc\.com/);assert.match(s,/HadeethEnc\.com/);assert.match(s,/IslamHouse\.com/);
 assert.doesNotMatch(s,/<AutoUpdate|<SmartChatBot/);
});
test('public entry points no longer invoke generative updates or make unsupported claims',()=>{
 for(const path of ['src/pages/Quran.jsx','src/pages/Kids.jsx','src/components/system/AutoUpdate.jsx','src/components/assistant/VoiceAssistant.jsx']){
 const s=read(path);assert.doesNotMatch(s,/InvokeLLM|الأزهر الشريف|معلم أزهري|100% بدون إنترنت/);
 }
});
test('network status, theme and offline message are not floating blockers',()=>{
 for(const path of ['src/components/system/SystemStatus.jsx','src/components/ui/theme-toggle.jsx','src/components/offline/OfflineIndicator.jsx'])assert.doesNotMatch(read(path),/\bfixed\b/);
});
