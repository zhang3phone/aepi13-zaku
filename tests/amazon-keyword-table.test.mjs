import test from 'node:test';import assert from 'node:assert/strict';
import {keywordTable,recordTermsLog}from '../lib/amazon-keyword-table.mjs';
import {keywordRowHtml,trendSvg,csvText,keywordDetailHtml}from '../public/amazon-keyword-view.js';
import {buildTerms,termFilters}from '../lib/amazon-product-terms.mjs';
const row=(n,date='2026-11-01',extra={})=>({term:'board shorts',type:'search',matchType:'',reportHash:String(n),rowIndex:0,dataset:'query',date,cost:4,sales:20,orders:1,clicks:2,impressions:100,campaignId:'1',groupId:'2',targetId:'3',metricsScope:'广告组共用',association:{status:'shared',products:[]},...extra});
test('daily rows aggregate before pagination and ratios recompute',()=>{
 const out=keywordTable([row(1),row(2,'2026-11-02',{cost:6,sales:30,orders:2,clicks:3})],{sort:'cost'});
 assert.equal(out.length,1);assert.equal(out[0].cost,10);assert.equal(out[0].acos,20);assert.equal(out[0].cvr,60);assert.equal(out[0].trend.length,2);assert.equal(out[0].sourceRefs.length,2);assert.equal(out[0].sourceRowCount,2);
});
test('views and match types stay separate; duplicate source is not charged twice',()=>{
 const out=keywordTable([row(1),row(1),row(2,undefined,{type:'keyword'}),row(3,undefined,{matchType:'EXACT'})]);assert.equal(out.length,3);assert.equal(out.find(r=>r.type==='search'&&!r.matchType).cost,4);
});
test('missing values and zero denominator never become zero ACOS',()=>{
 const r=keywordTable([row(1,undefined,{sales:0}),row(2,undefined,{cost:null,sales:0})])[0];assert.equal(r.cost,null);assert.equal(r.acos,null);
 const n=keywordTable([row(3,undefined,{type:'negative',cost:null,clicks:null,orders:null,sales:null,impressions:null})])[0];assert.equal(n.cost,null);assert.equal(n.orders,null);
});
test('activity, unknown and configuration scopes are preserved',()=>{
 assert.match(keywordTable([row(1,undefined,{association:{status:'shared',basis:'same_day_campaign'}})])[0].metricsScope,/活动共用/);
 assert.match(keywordTable([row(1,undefined,{association:{status:'unlinked'}})])[0].metricsScope,/归属待核实/);
 assert.equal(keywordTable([row(1,undefined,{type:'negative'})])[0].metricsScope,'配置快照，无业绩');
 assert.match(keywordTable([row(1),row(2,undefined,{association:{status:'shared',basis:'same_day_campaign'}})])[0].metricsScope,/混合/);
});
test('missing labels never merge distinct target objects',()=>{
 const a=row(1,undefined,{term:'[来源未返回文本；请按ID核实]',targetId:'1'}),b=row(2,undefined,{...a,reportHash:'2',targetId:'2'});
 assert.equal(keywordTable([a,b]).length,2);assert.doesNotMatch(keywordRowHtml(a,0),/来源未返回|按ID核实/);
});
test('buildTerms groups full filtered data before the 1-row page slice',()=>{
 const entries=[1,2,3].map((n)=>({kind:'queryWordReports',date:'2026-11-0'+n,report_hash:String(n),row_index:0,row:{query:'shirt',campaign_id:'1',ad_group_id:'2',cost:2,sales:10,orders:1,clicks:1}}));
 const r=buildTerms(entries,{family:'SP',type:'all',association:'all',view:'keywords',page:1,limit:1,sort:'cost',dir:'desc'});assert.equal(r.total,1);assert.equal(r.rawTotal,3);assert.equal(r.rows[0].cost,6);assert.equal(r.rows[0].acos,20);
 assert.throws(()=>termFilters(new URL('http://x/?view=unsupported')));
});
test('diagnostics are stored separately without credentials or raw errors',async()=>{
 const writes=[];const pool={query:async(q,p)=>writes.push({q,p})};
 assert.equal(await recordTermsLog(pool,{shop:'test'}, {rows:[row(1)],versions:[{hash:'ref'}],coverage:[{key:'x',attempt:{error:'SECRET',explanation:'权限待核实'}}]}),true);
 assert.match(writes[0].q,/INSERT INTO mw_audit/);assert.equal(writes[0].p[0],'amazon_product_keyword_log');assert.doesNotMatch(JSON.stringify(writes),/SECRET/);
 assert.equal(await recordTermsLog({query:async()=>{throw Error('offline');}},{shop:'test'},null),false);
});
test('compact table never renders source hashes, collection errors or process logs',()=>{
 const r={...keywordTable([row(1)])[0],capturedAt:'PRIVATE_CAPTURE',reportHash:'PRIVATE_HASH',productFit:{status:'related',label:'相关',reason:'符合品类'}};
 const html=keywordRowHtml(r,0);assert.doesNotMatch(html,/PRIVATE|原始行|抓取|接口|流程/);assert.match(html,/board shorts/);
 const injected=keywordRowHtml({...r,term:'<script>alert(1)</script>',productFit:{...r.productFit,reason:'<img>'}},0);assert.doesNotMatch(injected,/<script|<img/);
 assert.doesNotMatch(keywordDetailHtml(r,{facts:{pending:[]}}),/PRIVATE_HASH|PRIVATE_CAPTURE/);
});
test('trend only uses actual dates, gaps are disconnected and missing trend is empty',()=>{
 assert.equal(trendSvg([{date:'2026-11-01',cost:null}]).includes('svg'),false);
 const svg=trendSvg([{date:'2026-11-01',cost:1},{date:'2026-11-03',cost:2}]);assert.match(svg,/<circle/);assert.doesNotMatch(svg,/<polyline/);
});
test('CSV formula injection is neutralized and only business columns export',()=>{
 const csv=csvText([{term:'=HYPERLINK("bad")',type:'search',reportHash:'HIDDEN'}]);assert.match(csv,/'=HYPERLINK/);assert.doesNotMatch(csv,/HIDDEN|reportHash/);
});
