import test from 'node:test';
import assert from 'node:assert/strict';
import {parseIslamHouseItem,islamHouseText,createIslamHouseClient} from '../src/lib/islamHouse.js';
const fixture={id:2807064,type:'books',title:' exact title ',description:'published description'};
test('preserve title and construct source material link',()=>{const v=parseIslamHouseItem(fixture,'2807064','ar');assert.equal(v.title,fixture.title);assert.equal(v.url,'https://islamhouse.com/ar/books/2807064/');assert.ok(islamHouseText(v).includes('Source: IslamHouse.com'));});
test('reject mismatches and invalid types',()=>{assert.throws(()=>parseIslamHouseItem(fixture,'1','ar'));assert.throws(()=>parseIslamHouseItem({...fixture,type:'../other'},'2807064','ar'));});
test('invalid input never calls provider',async()=>{let calls=0;const c=createIslamHouseClient(async()=>{calls++;return {ok:true,json:async()=>fixture};});await assert.rejects(c.item('../1','ar'));assert.equal(calls,0);await c.item('2807064','ar');assert.equal(calls,1);});
