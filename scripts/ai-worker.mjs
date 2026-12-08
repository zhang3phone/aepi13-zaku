// Standalone server worker. Not installed or enabled by adding this file.
import pg from 'pg';
import {LearningStore} from '../lib/learning-store.mjs';
import {AmazonStore} from '../lib/amazon-store.mjs';
import {createAiRuntime} from '../lib/ai-runtime.mjs';
if(process.env.WORKBENCH_ENV_FILE)process.loadEnvFile(process.env.WORKBENCH_ENV_FILE);
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL required');
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});const runtime=createAiRuntime({pool,learning:new LearningStore(pool),amazon:new AmazonStore(pool)});
let stopped=false;for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{stopped=true;});
while(!stopped){try{await runtime.ai.recoverInterrupted();if(process.env.AI_ENABLE_DELIVERY==='true'){await runtime.bots.recoverInbox();await runtime.bots.processQueued();}if(runtime.ai.paidEnabled){for(const r of await runtime.ledger.list('job:'))if(r.value.status==='queued'&&['deepseek','openai'].includes(r.value.provider)){await runtime.ai.runOne(r.key.slice(4));break;}}
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'numeric',hourCycle:'h23'}).formatToParts(new Date()).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));const date=parts.year+'-'+parts.month+'-'+parts.day;
 if(process.env.AI_ENABLE_DELIVERY==='true'&&Number(parts.hour)>=9)await runtime.bots.daily(date);
 }catch(e){console.error(JSON.stringify({event:'ai_worker_iteration_failed',status:e.status||500,reason:'see internal task state; secrets and raw request bodies omitted'}));}await new Promise(resolve=>setTimeout(resolve,5000));}
await pool.end();
