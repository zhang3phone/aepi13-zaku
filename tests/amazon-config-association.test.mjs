import test from 'node:test';import assert from 'node:assert/strict';import{buildTerms}from'../lib/amazon-product-terms.mjs';import{keywordTable}from'../lib/amazon-keyword-table.mjs';import{reviewFit}from'../lib/amazon-product-fit.mjs';
const entry=(kind,row,date='2026-11-22')=>({kind,row,date,report_hash:kind,row_index:0});
const f={family:'SP',shop:'test',since:'2026-10-23',until:'2026-11-21',type:'all',association:'all',view:'keywords',page:1,limit:100,sort:'cost',dir:'desc',asin:'B012345678',sku:'SKU'};
const product=entry('spProductAds',{asin:'B012345678',sku:'SKU',campaign_id:'1',ad_group_id:'2',ad_id:'3'});
test('zero-performance configured terms join exact same-date products without invented zeros',()=>{
 const d=buildTerms([product,entry('spKeywords',{campaign_id:'1',ad_group_id:'2',keyword_id:'4',keyword_text:'shirt',match_type:'exact',cost:999}),entry('spTargets',{campaign_id:'1',ad_group_id:'2',target_id:'5',expression:'close-match'})],f);
 assert.equal(d.total,2);assert.deepEqual(new Set(d.rows.map(r=>r.type)),new Set(['keyword','target']));for(const r of d.rows){assert.equal(r.cost,null);assert.equal(r.orders,null);assert.equal(r.acos,null);assert.equal(r.configuration,true);assert.equal(r.association.selectedLevel,'sku');}
 const missing=buildTerms([entry('spKeywords',{campaign_id:'1',ad_group_id:'2',keyword_id:'4',keyword_text:'shirt'}),{...product,date:'2026-11-21'}],f);assert.equal(missing.total,0);
});
test('config and performance rows never poison metrics or merge dates',()=>{
 const rows=[{type:'keyword',term:'shirt',matchType:'exact',reportHash:'a',rowIndex:0,dataset:'perf',date:'2026-11-20',cost:2,sales:10,orders:1,clicks:5,impressions:100,association:{status:'shared'}},{type:'keyword',term:'shirt',matchType:'exact',configuration:true,reportHash:'b',rowIndex:0,dataset:'config',date:'2026-11-22',cost:null,sales:null,orders:null,clicks:null,impressions:null,association:{status:'shared'}}];
 const d=keywordTable(rows);assert.equal(d.length,2);assert.equal(d.find(r=>!r.configuration).acos,20);assert.equal(d.find(r=>r.configuration).acos,null);
});
test('SB ASIN-only creative remains candidate for each offer; known other MSKU excluded',()=>{
 const config=entry('hsaProductAds',{asin:['B012345678'],campaign_id:'1',ad_group_id:'2',ad_creative_id:'3'}),word=entry('sbTargeting',{campaign_id:'1',ad_group_id:'2',keyword_id:'4',keyword_text:'shirt'});
 const d=buildTerms([config,word],{...f,family:'SB'});assert.equal(d.total,1);const r=d.rows[0];assert.equal(r.association.selectedLevel,'asin_candidate');assert.equal(r.association.products[0].sku,'');assert.match(r.metricsScope,/不能认定/);assert.match(reviewFit(r,{category:'shirt',title:'Mens Shirt'},true).reason,/MSKU/);
 assert.equal(buildTerms([entry('spProductAds',{asin:'B012345678',sku:'OTHER',campaign_id:'1',ad_group_id:'2',ad_id:'3'}),entry('spKeywords',{campaign_id:'1',ad_group_id:'2',keyword_id:'4',keyword_text:'shirt'})],f).total,0);
});

test('ASIN-only direct creative is consistently filtered as a shared candidate',()=>{
 const p=entry('hsaProductAds',{asin:['B012345678'],ad_creative_id:'3',campaign_id:'1',ad_group_id:'2'}),word=entry('listHsaTargetingReport',{ad_creative_id:'3',keyword_id:'4',campaign_id:'1',ad_group_id:'2',keyword_text:'shirt',cost:2});const base={...f,family:'SB',until:'2026-11-22'};
 assert.equal(buildTerms([p,word],{...base,association:'direct'}).total,0);const d=buildTerms([p,word],{...base,association:'shared'});assert.equal(d.total,1);assert.equal(d.rows[0].association.status,'shared');assert.equal(d.associationCounts.direct,0);assert.equal(d.associationCounts.shared,1);
});

test('unlinked words expose their missing evidence even before SKU selection',()=>{const r=reviewFit({type:'search',term:'shirt',association:{status:'unlinked',reason:'缺少2026-11-10同日商品映射'}},null,false);assert.equal(r.status,'unknown');assert.equal(r.label,'商品关联待核实');assert.match(r.reason,/2026-11-10/);});
