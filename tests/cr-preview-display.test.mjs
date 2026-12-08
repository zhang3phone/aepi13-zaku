import test from 'node:test';
import assert from 'node:assert/strict';
import {matches,LocalMedia} from '../lib/local-media.mjs';
import {videoCoverage,businessVideoHtml} from '../public/business-media.js';
const card={id:'900000000000100',creativeId:'900000000000132',videoIds:['900000000000127','900000000000131'],images:[]};
const asset={id:'preview-one',account_id:'900000000000129',bytes:100,sha256:'abc',mime_type:'video/mp4',preview_status:'ready',payload:{previewOnly:true,adId:card.id,mediaKind:'video',id:'preview-one',expectedWidth:640,expectedHeight:360}};
test('unresolved preview belongs only to explicitly recorded ad, not reused creative or video',()=>{
 assert.equal(matches(card,asset),true);
 assert.equal(matches({...card,id:'900000000000103'},{...asset,payload:{...asset.payload,creativeId:card.creativeId}}),false);
});
test('preview lookup is account-scoped and includes exact ad IDs without changing original references',async()=>{
 let args;
 const media=new LocalMedia({query:async(sql,p)=>{assert.match(sql,/account_id=\$1/);assert.match(sql,/previewOnly/);args=p;return {rows:[asset]};}});
 const page=await media.decorate({accountId:asset.account_id,cards:[card,{...card,id:'other-ad'}]});
 assert.equal(args[0],asset.account_id);assert.deepEqual(args[4],[card.id,'other-ad']);
 assert.equal(page.cards[0].localMedia.length,1);assert.equal(page.cards[1].localMedia.length,0);
 const a=page.cards[0].localMedia[0];assert.equal(a.isPreview,true);assert.equal(a.originalVideoIdConfirmed,false);
 assert.deepEqual(videoCoverage(page.cards[0]).missing,card.videoIds);
 const html=businessVideoHtml(page.cards[0],{previewsOnly:true});
 assert.match(html,/广告预览/);assert.match(html,/原视频ID待核实/);assert.match(html,/不计入原片补齐/);assert.doesNotMatch(html,/已归档原片/);
 assert.match(html,/<video[^>]+controls[^>]+playsinline/);assert.match(html,/variant=playback/);
});
test('preview cannot satisfy original coverage even if a payload carries the same identity',()=>{
 const c={...card,localMedia:[{kind:'video',id:'preview-one',mediaIdentity:card.videoIds[0],isPreview:true,playbackUrl:'/api/local-file?account=900000000000129&id=preview-one'}]};
 assert.equal(videoCoverage(c).missing.length,2);
 assert.doesNotMatch(businessVideoHtml(c,{excludePreviews:true}),/<video/);
});
test('original video display and missing-ID coverage continue to work',()=>{
 const c={...card,localMedia:[{kind:'video',id:'original',mediaIdentity:card.videoIds[0],playbackUrl:'/api/local-file?account=900000000000129&id=original'}]};
 assert.deepEqual(videoCoverage(c).missing,[card.videoIds[1]]);
 assert.match(businessVideoHtml(c),/本机已归档原片/);
 assert.equal(businessVideoHtml(c,{previewsOnly:true}),'');
});

test('preview variants are not collapsed into an original with the same content hash',async()=>{
 const original={...asset,id:'original',payload:{id:card.videoIds[0],mediaKind:'video'}};
 const media=new LocalMedia({query:async()=>({rows:[original,asset,{...asset,id:'preview-two',payload:{...asset.payload,id:'preview-two',variantIndex:1}}]})});
 const page=await media.decorate({accountId:asset.account_id,cards:[card]});
 assert.equal(page.cards[0].localMedia.length,3);
 assert.equal(videoCoverage(page.cards[0]).missing.length,1);
 assert.equal((businessVideoHtml(page.cards[0],{previewsOnly:true}).match(/<video /g)||[]).length,2);
});
