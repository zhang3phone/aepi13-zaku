import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fail} from './ai-ledger.mjs';
import {ANALYSIS_SCHEMA,SYSTEM_PROMPT} from './ai-contract.mjs';
export const PROVIDERS={deepseek:{origin:'https://api.deepseek.com',endpoint:'/chat/completions'},openai:{origin:'https://api.openai.com',endpoint:'/v1/responses'}};
export class SecretVault{
 constructor(directory){this.directory=directory;}
 file(key){if(!this.directory||!path.isAbsolute(this.directory))fail('未配置117受保护凭据目录',503);if(!/^(deepseek|openai|dingtalk|feishu)$/.test(key))fail('凭据类型无效');return path.join(this.directory,key+'.json');}
 async read(key){try{const f=this.file(key),s=await fs.lstat(f);if(s.isSymbolicLink()||(s.mode&0o077))fail('凭据文件须为非链接600权限',503);return JSON.parse(await fs.readFile(f,'utf8'));}catch(e){if(e.code==='ENOENT')return {};throw e;}}
 async write(key,data){const f=this.file(key);await fs.mkdir(this.directory,{recursive:true,mode:0o700});const st=await fs.lstat(this.directory);if(st.isSymbolicLink()||(st.mode&0o077))fail('凭据目录须为非链接700权限',503);const tmp=f+'.'+crypto.randomUUID()+'.tmp';await fs.writeFile(tmp,JSON.stringify(data),{mode:0o600,flag:'wx'});await fs.rename(tmp,f);return {configured:true};}
}
export function providerConfig(input){if(!PROVIDERS[input.provider]||typeof input.model!=='string'||!/^[a-zA-Z0-9._:-]{1,120}$/.test(input.model))fail('请选择实际可用的服务商与模型');for(const k of ['inputPrice','outputPrice'])if(typeof input[k]!=='number'||!Number.isFinite(input[k])||input[k]<0||input[k]>10000)fail('请登记每百万token的美元价格');if(!/^\d{4}-\d\d-\d\d$/.test(input.priceDate||'')||!Number.isInteger(input.maxOutputTokens)||input.maxOutputTokens<256||input.maxOutputTokens>8000)fail('请登记价格日期与256—8000的输出上限');return Object.fromEntries(['provider','model','inputPrice','outputPrice','priceDate','maxOutputTokens'].map(k=>[k,input[k]]));}
export async function boundedJson(res,max=2_000_000){if(!res.body)return res.json();let size=0;const chunks=[];for await(const c of res.body){size+=c.length;if(size>max){await res.body.cancel?.().catch(()=>{});fail('上游响应超过大小限制',502);}chunks.push(c);}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{fail('上游未返回有效JSON',502);}}
export class Providers{
 constructor(vault,fetcher=fetch){this.vault=vault;this.fetcher=fetcher;}
 async request(provider,endpoint,body,timeout=180000){const p=PROVIDERS[provider];if(!p)fail('服务商无效');const {apiKey}=await this.vault.read(provider);if(!apiKey)fail('服务商尚未配置凭据',503);
  let res;try{res=await this.fetcher(p.origin+endpoint,{method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(timeout),headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});}catch(e){throw Object.assign(Error(body?'模型调用结果未知；可能已计费，请勿直接重试':'模型列表连接失败'),{status:502,unknown:!!body});}
  if(!res.ok)throw Object.assign(Error('模型服务返回HTTP '+res.status+'；未自动重试或切换服务商'),{status:502,upstreamStatus:res.status});return boundedJson(res);
 }
 async models(provider){const p=PROVIDERS[provider];if(!p)fail('服务商无效');const r=await this.request(provider,provider==='openai'?'/v1/models':'/models');return (r.data||[]).map(x=>x.id).filter(x=>typeof x==='string');}
 async analyze(config,evidence,images=[],question='',context={}){
  const text=JSON.stringify({evidence,question,context,requirements:'仅返回JSON。facts按证据原值，metricsClaims引用字段路径。未提供成本时不得认定盈利。'});let body;
  if(config.provider==='deepseek'){if(images.length)fail('首版DeepSeek适配器仅发送文字；图片请按需OpenAI复核');body={model:config.model,messages:[{role:'system',content:SYSTEM_PROMPT+'\n输出完整JSON Schema：'+JSON.stringify(ANALYSIS_SCHEMA)},{role:'user',content:text}],response_format:{type:'json_object'},max_tokens:config.maxOutputTokens,stream:false};}
  else body={model:config.model,store:false,max_output_tokens:config.maxOutputTokens,input:[{role:'system',content:SYSTEM_PROMPT},{role:'user',content:[{type:'input_text',text},...images.map(i=>({type:'input_image',image_url:'data:'+i.mime+';base64,'+i.base64,detail:'low'}))]}],text:{format:{type:'json_schema',name:'ad_analysis',strict:true,schema:ANALYSIS_SCHEMA}}};
  const r=await this.request(config.provider,PROVIDERS[config.provider].endpoint,body);let output;const receipt={requestId:r.id||null,usage:r.usage||null,model:r.model||config.model};try{
  if(config.provider==='deepseek'){if(r.choices?.[0]?.finish_reason!=='stop')fail('模型输出未完成，未记为分析成功',422);output=r.choices?.[0]?.message?.content;}
  else{if(r.status!=='completed'||r.output?.some(x=>x.content?.some(c=>c.type==='refusal')))fail('模型拒绝或输出未完成',422);output=(r.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('');}
  if(typeof output!=='string'||!output.trim())fail('模型返回为空，未自动重复付费',422);let result;try{result=JSON.parse(output);}catch{fail('模型结果不是有效JSON',422);}return {result,...receipt};}catch(e){e.receipt=receipt;throw e;}
 }
}
