import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const page=readFileSync(new URL('../src/pages/Radio.jsx',import.meta.url),'utf8');
test('radio uses anonymous CORS and links to the selected source without autoplay',()=>{
 assert.match(page,/<audio[^>]*crossOrigin="anonymous"/);
 assert.match(page,/data-testid="official-radio-source"[^>]*href=\{selected.url\}/);
 assert.match(page,/audio\.src=station\.url/);
 assert.doesNotMatch(page,/<audio[^>]*autoPlay/);
});
