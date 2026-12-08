import test from 'node:test';
import assert from 'node:assert/strict';
import {AiLedger,MemoryAiLedger} from '../lib/ai-ledger.mjs';
import {Store} from '../lib/store.mjs';
import {createAiRuntime} from '../lib/ai-runtime.mjs';
test('AI ledger exact keys and prefixes do not turn underscores into SQL wildcards',async()=>{
 const statements=[];const ledger=new AiLedger({query:async(sql,args)=>{statements.push({sql,args});return{rows:[]};}});
 await ledger.latest('job:request_123456');await ledger.list('job:request_');
 assert.match(statements[0].sql,/payload->>'key'=\$1/);assert.deepEqual(statements[0].args,['job:request_123456']);
 assert.match(statements[1].sql,/left\(payload->>'key',length\(\$1::text\)\)=\$1/);assert.deepEqual(statements[1].args,['job:request_']);
});
test('homepage settings exclude immutable AI evidence and inbound versions',async()=>{
 const store=new Store();store.memory.settings={'normal':{ok:true},'ai-v1:evidence:one':{private:true},'amazon-pdca-v1:one':{old:true}};
 assert.deepEqual(await store.settings(),{normal:{ok:true}});
 store.pool={query:async sql=>{assert.match(sql,/id NOT LIKE 'ai-v1:%'/);return{rows:[]};}};await store.settings();
});
test('disabled delivery rejects manual web test before ledger reads or network',async()=>{
 let calls=0;const runtime=createAiRuntime({pool:null,learning:{},amazon:{},env:{AI_ENABLE_DELIVERY:'false'},ledger:new MemoryAiLedger(),collector:{},fetcher:async()=>{calls++;throw Error('unexpected network');}});
 await assert.rejects(runtime.handle({req:{method:'POST'},url:new URL('http://local/api/ai/bots/test'),body:async()=>({confirm:true}),actor:{role:'admin',username:'admin'},json:()=>{throw Error('unexpected success');}}),e=>e.status===409);assert.equal(calls,0);
});
