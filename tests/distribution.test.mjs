import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('public project workspace derives reviews from records, never hardcoded business histories',()=>{const s=read('public/demobrand-workspace.js');assert.doesNotMatch(s,/redKey|red-newcustomers|sha:'[a-f0-9]{64}'|FistBump|refs\.some/);assert.match(s,/businessProject\('demobrand'\)\.accountIds/);assert.match(s,/value=\\"all\\" selected/);});
test('synthetic sources are labelled honestly in the main banner',()=>{const s=read('public/app.js');assert.match(s,/純手工|纯手工虚构数据/);assert.doesNotMatch(s,/当前为 10 月 17 日后台/);});
test('private directory is owner-only and schedules do not claim an installed job',()=>{assert.match(read('Dockerfile'),/install -d -m 700/);assert.match(read('lib/amazon-store.mjs'),/AMAZON_SCHEDULE_DESCRIPTION/);assert.match(read('scripts/daily-review.mjs'),/process\.env\.REVIEW_DB_HOST\|\|'db'/);});
