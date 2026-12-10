import test from 'node:test';
import assert from 'node:assert/strict';
import {offlineDocument,offlineFilename} from '../src/lib/partnerOffline.js';
test('preserves attributed content exactly as prefix and labels snapshot',()=>{
 const original='  original\n\nSource: QuranEnc.com\nVersion: 1.2\n ';
 const saved=offlineDocument(original,'2026-12-10T00:00:00Z');
 assert.equal(saved.slice(0,original.length),original);
 assert.match(saved,/2026-12-10T00:00:00.000Z/);
 assert.match(saved,/Offline snapshot/);
});
test('only plain safe filenames and nonempty text',()=>{
 assert.equal(offlineFilename('quranenc-en-1-1'),'quranenc-en-1-1.txt');
 assert.throws(()=>offlineFilename('../data'));
 assert.throws(()=>offlineDocument(''));
});
