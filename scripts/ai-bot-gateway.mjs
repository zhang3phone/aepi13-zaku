// Unix socket only: no public callback endpoint and no new public TCP port.
import http from 'node:http';
import crypto from 'node:crypto';
import pg from 'pg';
import {LearningStore} from '../lib/learning-store.mjs';
import {AmazonStore} from '../lib/amazon-store.mjs';
import {createAiRuntime} from '../lib/ai-runtime.mjs';
if(process.env.WORKBENCH_ENV_FILE)process.loadEnvFile(process.env.WORKBENCH_ENV_FILE);
if(process.env.AI_ENABLE_BOT_RECEIVERS!=='true'||!process.env.AI_BOT_GATEWAY_SOCKET?.startsWith('/'))throw Error('Receiver gateway is disabled or private socket path is not configured');
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL}),runtime=createAiRuntime({pool,learning:new LearningStore(pool),amazon:new AmazonStore(pool)});
const server=http.createServer(async(req,res)=>{try{let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>24000)throw Error('event_too_large');chunks.push(chunk);}const raw=Buffer.concat(chunks).toString('utf8'),platform=req.headers['x-aepi-platform'],time=req.headers['x-aepi-time'],proof=req.headers['x-aepi-proof'];if(!['dingtalk','feishu'].includes(platform)||!/^\d{13}$/.test(time||'')||Math.abs(Date.now()-Number(time))>60000)throw Error('invalid_envelope');const privateConfig=await runtime.bots.vault.read(platform);const {appSecret}=privateConfig;if(privateConfig.configurationUncertain||!appSecret)throw Error('not_configured');const expected=crypto.createHmac('sha256',appSecret).update(req.method+'\n'+req.url+'\n'+time+'\n'+raw).digest('hex');if(typeof proof!=='string'||proof.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(proof),Buffer.from(expected)))throw Error('invalid_proof');let value;
 if(req.method==='GET'&&req.url==='/bootstrap'){const c=(await runtime.ledger.latest('bot:'+platform))?.value;if(!c)throw Error('not_configured');value={appId:c.appId,tenantId:c.tenantId,robotCode:c.robotCode};}
 else if(req.method==='POST'&&req.url==='/heartbeat'){const old=await runtime.ledger.latest('receiver:'+platform);value=await runtime.ledger.append('receiver:'+platform,{lastSeen:new Date().toISOString(),state:'connected_sdk',note:'SDK连接心跳，不代替真实人员问答验收'},'117-bot-receiver',old?.hash||null);}
 else if(req.method==='POST'&&req.url==='/event'){const event=JSON.parse(raw);if(event.platform!==platform)throw Error('platform_mismatch');value=await runtime.bots.enqueue(event);const old=await runtime.ledger.latest('receiver:'+platform);await runtime.ledger.append('receiver:'+platform,{lastEventAt:new Date().toISOString(),state:'verified_sdk_event_received',note:'已校验私聊入站；不代表持续在线或消息已发送'},'117-bot-receiver',old?.hash||null);}
 else throw Error('unsupported_route');res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(value));
 }catch(e){res.writeHead(e.status||(['invalid_envelope','invalid_proof','not_configured','platform_mismatch','unsupported_route'].includes(e.message)?403:503),{'Content-Type':'application/json'});res.end(JSON.stringify({error:'事件身份、配置或处理校验失败；未更换收件人'}));}});
server.listen(process.env.AI_BOT_GATEWAY_SOCKET);for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>server.close(async()=>{await pool.end();process.exit(0);}));
