import test from 'node:test';
import assert from 'node:assert/strict';
import {assessProductFit,addProductReview,readSkuFacts}from '../lib/amazon-product-fit.mjs';
import fs from 'node:fs/promises';import os from 'node:os';import path from 'node:path';
const row=term=>({term,type:'search',association:{status:'shared'}});
const shorts={category:'board_shorts'},coat={category:'kids_puffer'};
test('selection and missing facts never invent suitability',()=>{
 assert.equal(assessProductFit(row('kids coat'),coat,false).status,'select');
 assert.equal(assessProductFit(row('kids coat'),null,true).status,'unknown');
 assert.equal(assessProductFit(row('kids coat'),{category:'other'},true).status,'unknown');
});
test('shared scope is not a performance verdict',()=>{
 const r=assessProductFit(row('mens board shorts'),shorts,true);assert.equal(r.status,'related');assert.match(r.reason,/未证明/);
});
test('unknown attributes and cross-size need confirmation',()=>{
 for(const t of ['swim trunks no liner','elastic waist swim trunks','9 inch swim shorts'])assert.equal(assessProductFit(row(t),shorts,true).status,'pending');
 for(const t of ['down jacket kids','waterproof boys puffer jacket','big boys puffer jacket size 18-20'])assert.equal(assessProductFit(row(t),coat,true).status,'pending');
});
test('brand, target and negative configuration remain distinct',()=>{
 assert.equal(assessProductFit(row('billabong boardshorts men'),shorts,true).status,'competitor');
 assert.equal(assessProductFit(row('B012345678'),shorts,true).status,'target');
 assert.equal(assessProductFit({...row('mens board shorts'),type:'negative'},shorts,true).status,'configuration');
 assert.equal(assessProductFit({...row('mens board shorts'),type:'target'},shorts,true).status,'target');
 assert.equal(assessProductFit({...row('mens board shorts'),association:{status:'unlinked'}},shorts,true).status,'unknown');
});
test('clear category mismatch only suggests review',()=>{
 assert.equal(assessProductFit(row('kids coat'),shorts,true).status,'mismatch');
 assert.equal(assessProductFit(row('swim trunks men'),coat,true).status,'mismatch');
});
test('review summary only counts filtered page and preserves metrics',async()=>{
 const d={counts:{search:999},rows:[{...row('mens board shorts'),cost:2,orders:0,acos:null}]};
 const out=await addProductReview(d,{shop:'x',asin:'a',sku:'s'},async()=>shorts);
 assert.equal(out.counts.search,999);assert.deepEqual(out.productReview.counts,{'品类相关':1});assert.equal(out.rows[0].acos,null);assert.equal(d.rows[0].productFit,undefined);
});
test('fact register binds shop ASIN and MSKU; no FBA/FBM substitution',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'fit-'));const file=path.join(dir,'facts.json');
 try{await fs.writeFile(file,JSON.stringify({schema:'amazon-sku-facts-v1',products:[{shop:'x',asin:'a',sku:'FBA',category:'kids_puffer',pending:[],privateExtra:'must not leak'}]}));
 const fact=await readSkuFacts('x','a','FBA',file);assert.ok(fact);assert.equal(fact.privateExtra,undefined);assert.equal(await readSkuFacts('x','a','FBM',file),null);assert.equal(await readSkuFacts('y','a','FBA',file),null);
 await fs.writeFile(file,'broken json');assert.equal(await readSkuFacts('x','a','FBA',file),null);
 await fs.writeFile(file,JSON.stringify({schema:'amazon-sku-facts-v1',products:[{shop:'x',asin:'a',sku:'FBA',category:'kids_puffer'}]}));assert.equal(await readSkuFacts('x','a','FBA',file),null);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
