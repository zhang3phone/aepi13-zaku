import test from 'node:test';
import assert from 'node:assert/strict';
import {safeImage,creativeCard,CreativePreview} from '../lib/creative-preview.mjs';
test('only first party HTTPS images without credentials are permitted',()=>{
 for(const bad of ['http://scontent.fbcdn.net/a.jpg','https://fbcdn.net.evil.test/a','https://127.0.0.1/a','https://x:secret@fbcdn.net/a','https://fbcdn.net/a?access_token=secret','data:image/png;base64,AA'])assert.equal(safeImage(bad),null);
 assert.equal(safeImage('https://scontent.xx.fbcdn.net/a.jpg'),'https://scontent.xx.fbcdn.net/a.jpg');
});
test('one ad retains its own image, text and identity and marks missing previews',()=>{
 const a=creativeCard({id:'123456',name:'<script>',campaign_id:'987654',creative:{id:'345678',image_url:'https://scontent.fbcdn.net/red.jpg',body:'Brand',thumbnail_url:'https://evil.test/no.jpg',asset_feed_spec:{images:[{url:'https://scontent.fbcdn.net/red.jpg'},{url:'https://scontent.fbcdn.net/alt.jpg'}],bodies:[{text:'Brand'}]}}});
 assert.equal(a.images.length,2);assert.equal(a.campaignId,'987654');assert.deepEqual(a.texts,['Brand']);assert.equal(creativeCard({id:'654321'}).images.length,0);
});
test('read-only pages cache, follow cursors and scope versioned image URLs',async()=>{
 const calls=[];const reader={async get(edge,args){calls.push({edge,args});return args.after?{data:[{id:'456789',creative:{image_url:'https://scontent.fbcdn.net/b.jpg'}}]}:{data:[{id:'123456',creative:{image_url:'https://scontent.fbcdn.net/a.jpg'}}],paging:{next:'opaque',cursors:{after:'cursor1'}}};}};
 const p=new CreativePreview({},reader),first=await p.page('999999');assert.equal(first.complete,false);assert.equal(first.after,'cursor1');
 const url=new URL(p.publicPage(first).cards[0].images[0].url,'https://example.invalid');assert.equal(url.searchParams.get('account'),'999999');assert.equal(url.searchParams.get('ad'),'123456');assert.equal(url.searchParams.get('version'),first.cards[0].imageVersion);assert.equal(p.findImage('888888','123456',0),null);
 await p.page('999999');assert.equal(calls.length,1);const last=await p.page('999999','cursor1');assert.equal(last.complete,true);assert.equal(calls[1].args.after,'cursor1');assert.equal(calls[0].edge,'act_999999/ads');
});
test('broken pagination fails closed',async()=>{const p=new CreativePreview({},{get:async()=>({data:[],paging:{next:'present'}})});await assert.rejects(p.page('999999'),/分页游标/);});
test('expanded creative fields preserve exact ad association',async()=>{const p=new CreativePreview({},{get:async(_,a)=>{assert(a.fields.includes('creative{'));return{data:[{id:'123456',creative:{id:'444444',image_url:'https://scontent.fbcdn.net/right.jpg',body:'Right'}},{id:'222222',creative:{id:'555555'}}]};}});const r=await p.page('999999');assert.equal(r.cards[0].texts[0],'Right');assert.equal(r.cards[1].images.length,0);});
