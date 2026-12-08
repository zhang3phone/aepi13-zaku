import test from 'node:test';
import assert from 'node:assert/strict';
import {CreativePreview,creativeCard} from '../lib/creative-preview.mjs';
test('current page expands only its own creatives via existing read-only Graph reader',async()=>{
 const calls=[];const reader={async get(path,q){calls.push({path,q});return {data:[{id:'12345',creative:{id:'67890',body:'hello',image_url:'https://scontent.fbcdn.net/test.jpg'}}]};}};
 const sdk={call(){throw Error('must not pass nested fields to SDK');}};
 const p=new CreativePreview(sdk,reader);const r=await p.page('99999');assert.equal(r.cards[0].texts[0],'hello');assert.equal(r.complete,true);assert.equal(calls.length,1);assert.equal(calls[0].path,'act_99999/ads');assert.match(calls[0].q.fields,/creative\{/);assert.ok(calls[0].q.filtering[0].value.includes('ARCHIVED'));
 assert.equal(await p.page('99999'),r);assert.equal(calls.length,1);
});
test('multiple-image creatives preserve every valid image and reject credential URLs',()=>{
 const images=Array.from({length:40},(_,i)=>({url:'https://scontent.fbcdn.net/'+i+'.jpg'}));images.push({url:'https://scontent.fbcdn.net/x?access_token=secret'});
 const c=creativeCard({id:'12345',creative:{asset_feed_spec:{images}}});assert.equal(c.images.length,40);
});
