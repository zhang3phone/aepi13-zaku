import test from 'node:test';import assert from 'node:assert/strict';import{validateManifest}from'../lib/amazon-browser-import.mjs';
const sample=()=>({since:'2026-11-01',until:'2026-11-02',capturedAt:'2026-11-03T00:00:00Z',shop:'test',rowCount:2,columns:['日期','店铺名称','原值'],groups:[{date:'2026-11-01',rows:[{'日期':'2026-11-01','店铺名称':'test','原值':null}]},{date:'2026-11-02',rows:[{'日期':'2026-11-02','店铺名称':'test','原值':0}]}]});
test('browser manifest preserves null and zero and validates complete derived rows',()=>assert.deepEqual(validateManifest(sample()),{dates:2,rows:2}));
test('browser manifest rejects missing/duplicate/out-of-period dates, count mismatch, shop mismatch and missing columns before writing',()=>{
 for(const mutate of [m=>m.groups.pop(),m=>m.groups.push(m.groups[0]),m=>m.groups[0].date='2026-10-31',m=>m.rowCount=3,m=>m.groups[0].rows[0]['店铺名称']='other',m=>delete m.groups[0].rows[0]['原值']]){const m=sample();mutate(m);assert.throws(()=>validateManifest(m));}
});
