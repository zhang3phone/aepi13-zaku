import test from 'node:test';import assert from 'node:assert/strict';import {inferCategory}from '../lib/amazon-product-taxonomy.mjs';import{assessProductFit,readFactRegister,readSkuFacts,addProductReview}from '../lib/amazon-product-fit.mjs';import fs from 'node:fs/promises';import os from 'node:os';import path from 'node:path';
const row=term=>({term,type:'search',association:{status:'shared'}});
test('title categories separate animals, apparel and home tools',()=>{
 for(const [t,c]of [['Dog Bed Medium Size','pet_bed'],['Men Shirt Jacket','shacket'],['Womens Pajama Set','pajamas'],['Pocket Hole Jig Kit','pocket_jig'],['Unknown Object','other']])assert.equal(inferCategory(t),c);
});
test('word-specific reasons preserve uncertainty in materials and dimensions',()=>{
 const f={category:'shirt',title:'Mens Casual Shirt'};
 assert.equal(assessProductFit(row('mens shirt'),f,true).status,'related');
 assert.equal(assessProductFit(row('linen mens shirt'),f,true).status,'pending');
 assert.equal(assessProductFit(row('mens shirt XL'),f,true).status,'pending');
 assert.equal(assessProductFit(row('women shirt'),f,true).status,'mismatch');
 assert.equal(assessProductFit(row('dog bed'),f,true).status,'mismatch');
 assert.match(assessProductFit(row('dog bed'),f,true).reason,/dog bed/);
 assert.equal(assessProductFit(row('summer gift'),f,true).status,'unknown');
 const s={category:'board_shorts',title:'Mens Swim Trunks'};
 assert.equal(assessProductFit(row('cotton boardshorts'),s,true).status,'pending');
 assert.equal(assessProductFit(row('womens boardshorts'),s,true).status,'mismatch');
});
test('thousands of active SKU facts bind exact identity, refresh after atomic replacement',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'allsku-'));const file=path.join(dir,'facts.json');
 try{const products=Array.from({length:5000},(_,i)=>({shop:'test',asin:'B000000001',sku:'sku'+i,title:'Mens Shirt '+i,category:'shirt',active:true,pending:['实物待补']}));
 await fs.writeFile(file,JSON.stringify({schema:'amazon-sku-facts-v1',products,catalogs:[]}));assert.equal((await readFactRegister(file)).products.length,5000);assert.equal((await readSkuFacts('test','B000000001','sku4999',file)).sku,'sku4999');assert.equal(await readSkuFacts('test','B000000001','no',file),null);
 await fs.writeFile(file,JSON.stringify({schema:'amazon-sku-facts-v1',products:[products[0],products[0]]}));assert.equal(await readFactRegister(file),null);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});

test('same category does not pass unverified product details or species',()=>{
 const f={category:'shirt',title:'Mens Blue Short Sleeve Shirt'};for(const term of ['mens long sleeve shirt','mens red shirt','dog shirt','baby shirt'])assert.equal(assessProductFit(row(term),f,true).status,'pending',term);
 assert.equal(assessProductFit(row('swim shirt'),{category:'board_shorts',title:'Mens Swim Trunks'},true).status,'mismatch');
});

test('scoped views still export every active SKU and stale/family gaps do not leak',async()=>{
 const c={since:'2026-10-23',until:'2026-11-21',gaps:['SP only']},p={shop:'s',asin:'a',sku:'one',active:true,category:'shirt',pending:[],adCoverage:{SP:c,SD:{...c,gaps:['SD only']}}};
 const data={rows:[],products:[{key:'old'}]};
 const f={shop:'s',asin:'a',sku:'one',family:'SP',since:c.since,until:c.until,ad:'123'};
 const read=async()=>p,register=async()=>({products:[p,{...p,sku:'two'},{...p,shop:'other',sku:'foreign'},{...p,sku:'inactive',active:false}],catalogs:[{shop:'s',active:2}]});
 const out=await addProductReview(data,f,read,register);assert.equal(out.products.length,2);assert.deepEqual(Object.keys(out.productReview.facts.adCoverage),['SP']);
 const stale=await addProductReview(data,{...f,since:'2026-11-01'},read,register);assert.deepEqual(stale.productReview.facts.adCoverage,{});assert.equal(stale.products[0].coverage,null);
});
