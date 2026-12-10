import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/pages/MemorizationPlan.jsx',import.meta.url),'utf8');
test('new memorization plans do not fabricate completed days or fixed completion deadlines',()=>{assert.doesNotMatch(s,/SAMPLE_SCHEDULE|completed:\s*true|حفظ القرآن في سنة/);assert.match(s,/useState\(\[\]\)/);assert.match(s,/completed: false/);assert.match(s,/Array.isArray\(user.memorization_schedule\)/);assert.match(s,/السورة أو الآيات للحفظ/);assert.match(s,/if \(offlineStorage.saveMemorizationPlan\(newSchedule\)\)/);});
