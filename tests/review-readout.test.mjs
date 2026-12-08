import test from 'node:test';import assert from 'node:assert/strict';
import {reviewListModel,reviewSummaryHtml,pdcaHtml} from '../public/pdca-view.js';
const card={accountId:'111111',campaignId:'222222',adsetId:'333333',id:'444444'};
const rec=(key,date,content,extra={})=>({...card,adId:card.id,recordKey:key,recordDate:date,createdAt:date+'T18:00:00Z',hash:key.padEnd(64,'0'),content,...extra});
const plan=rec('plan','2026-11-20',{summary:'旧判断',pdca:{schemaVersion:1,cycleId:'test-cycle-001',phase:'plan',verdict:'hold',actions:[],strengths:[],weaknesses:[],reusable:[],limits:[],coverage:'测试',reviewAfterDays:2}});
test('newest observation drives list while PDCA stage stays plan; source metadata is not a verdict',()=>{
 const latest=rec('daily','2026-11-23',{summary:'保持预算，待核对订单',executions:['仅只读检查，没有改广告']});
 const settings=rec('fb_settings_latest','2026-11-24',{summary:'API字段'});
 const other=rec('other','2026-11-25',{summary:'另一账户不能出现'},{accountId:'999999'});
 const m=reviewListModel([plan,latest,settings,other],card);assert.equal(m.summary,'保持预算，待核对订单');assert.equal(m.stage,'P · 判断与建议');assert.equal(m.execution,undefined);assert.equal(m.check,undefined);
});
test('missing execution does not become done or an effect conclusion',()=>{
 const html=pdcaHtml([plan],card);assert.match(html,/本轮尚未关联执行记录/);assert.match(html,/待关联效果复查，未判定有效或无效/);assert.match(html,/未关联不代表没有调整/);assert.match(html,/C<\/b><span>效果复查<\/span><small>待记录/);
});
test('list escapes external content and never renders full evidence/history into every row',()=>{
 const malicious=rec('daily','2026-11-23',{summary:'<img src=x onerror=alert(1)>',facts:['PRIVATE_EVIDENCE_SENTINEL']});
 const html=reviewSummaryHtml([malicious],card);assert.match(html,/&lt;img/);assert.doesNotMatch(html,/<img/);assert.doesNotMatch(html,/PRIVATE_EVIDENCE_SENTINEL/);assert.match(html,/复盘与调整/);assert.match(html,/写备注/);
});

test('manual colleague notes are not silently promoted to AI judgement',()=>{
 const daily=rec('daily','2026-11-23',{summary:'保持预算'});const note=rec('manual','2026-11-24',{summary:'同事备注',manualNote:{kind:'note',text:'我明天再看'}});assert.equal(reviewListModel([plan,daily,note],card).summary,'保持预算');
});
