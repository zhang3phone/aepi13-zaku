import {businessProject,isBusinessDestination} from '../public/business-projects.js';
import crypto from 'node:crypto';
import {ReadOnlyGraph} from './daily-review.mjs';
import {creativeCard} from './creative-preview.mjs';
export const isDemoBrandDestination=value=>isBusinessDestination(value,'demobrand');
export function businessMatch(card,business='demobrand'){const project=businessProject(business),links=(card.destinations||[]).filter(v=>isBusinessDestination(v,business));const text=[card.name,...(card.texts||[]),...(card.titles||[])].join(' ').toLowerCase();const hinted=project.hints.some(h=>text.includes(h));const short=(card.destinations||[]).some(v=>{try{return ['tinyurl.com','bit.ly','fb.com','l.facebook.com'].includes(new URL(v).hostname);}catch{return false;}});return links.length?{state:'confirmed',links}:hinted||short?{state:'unresolved',links:[],reason:'真实落地链接待核实；品牌文字或短链不作为已确认归属'}:{state:'other',links:[]};}
export function deliveryState(card,schedule,now=Date.now()){
 const effective=card.effectiveStatus||card.status;
 if(effective?.includes('PAUSED'))return '已暂停';
 if(effective==='ACTIVE'){
  if(!schedule)return '开启 · 排期待核实';
  if(schedule.end_time&&Date.parse(schedule.end_time)<=now)return '已到期';
  if(schedule.start_time&&Date.parse(schedule.start_time)>now)return '尚未开始';
  if(schedule.effective_status&&schedule.effective_status!=='ACTIVE')return '组状态：'+schedule.effective_status;
  return '开启 · 周期内';
 }
 return ({WITH_ISSUES:'有投放问题',DISAPPROVED:'审核未通过',PENDING_REVIEW:'审核中',DELETED:'已删除',ARCHIVED:'已归档'})[effective]||effective||'状态待核实';
}
const fields='id,name,campaign_id,adset_id,status,effective_status,created_time,updated_time,creative{id,name,title,body,object_story_spec,asset_feed_spec,image_url,image_hash,thumbnail_url,video_id,object_url}';
export class BusinessCatalog{
 constructor(preview,reader=null,index=null){this.index=index;this.preview=preview;this.reader=reader;this.cache=new Map();this.busy=new Map();this.schedules=new Map();}
 async page(account,after='',business='demobrand'){
  businessProject(business);
  if(this.index)await this.index.allow(account);
  const key=business+':'+account+':'+after,old=this.cache.get(key);if(old&&Date.now()-old.at<300000)return old.value;
  if(this.busy.has(key))return this.busy.get(key);
  const work=this.read(account,after,key,business).catch(async e=>{if(this.index&&e.message==='meta_api_80004')await this.index.limited(account);throw e;}).finally(()=>this.busy.delete(key));this.busy.set(key,work);return work;
 }
 async read(account,after,key,business){
  const project=businessProject(business);
  const g=this.reader||(this.reader=new ReadOnlyGraph(process.env.META_ACCESS_TOKEN));
  const raw=await g.get('act_'+account+'/ads',{fields,limit:'100',...(after?{after}:{})});
  if(!Array.isArray(raw.data))throw Error('广告分页返回不完整');
  const next=raw.paging?.next?raw.paging?.cursors?.after:null;if(raw.paging?.next&&(!next||next===after))throw Error('广告分页未完成');
  const cards=[],unresolved=[];
  for(const ad of raw.data){const c=creativeCard(ad),match=businessMatch(c,business);if(match.state==='unresolved')unresolved.push({id:c.id,name:c.name,effectiveStatus:c.effectiveStatus,reason:'实际链接缺失，仅文字匹配'});if(match.state!=='confirmed')continue;
   let schedule=null;
   if(c.effectiveStatus==='ACTIVE'&&c.adsetId){const prior=this.schedules.get(c.adsetId);if(prior&&Date.now()-prior.at<300000)schedule=prior.value;else try{schedule=await g.get(c.adsetId,{fields:'id,status,effective_status,start_time,end_time'});this.schedules.set(c.adsetId,{at:Date.now(),value:schedule});}catch{schedule=null;}}
   c.business=business;c.platform='meta';c.accountId=account;c.verifiedDestinations=match.links;c.delivery=deliveryState(c,schedule);c.schedule=schedule;c.capturedAt=new Date().toISOString();
   c.imageVersion=crypto.createHash('sha256').update(JSON.stringify([c.creativeId,c.images])).digest('hex').slice(0,24);this.preview.imageRefs.set(account+':'+c.id+':'+c.imageVersion,{at:Date.now(),images:c.images});cards.push(c);
  }
  const page={at:Date.now(),accountId:account,capturedAt:new Date().toISOString(),cards,after:next||null,complete:!raw.paging?.next,scanned:raw.data.length,unresolved,domain:project.domain,business,source:'meta_live_readonly_destination'};
  this.preview.pages.set('business:'+key,page);
  if(this.index)await this.index.append(account,after,page,business);
  const result=this.preview.publicPage(page);this.cache.set(key,{at:Date.now(),value:result});
  if(this.cache.size>100)this.cache.delete(this.cache.keys().next().value);
  for(const [k,v] of this.preview.imageRefs)if(Date.now()-v.at>900000)this.preview.imageRefs.delete(k);
  return result;
 }
}
