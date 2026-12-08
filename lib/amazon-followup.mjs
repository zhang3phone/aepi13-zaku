import crypto from 'node:crypto';
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status});};
const canonical=x=>x instanceof Date?JSON.stringify(x.toISOString()):JSON.stringify(x&&typeof x==='object'?(Array.isArray(x)?x.map(v=>JSON.parse(canonical(v))):Object.fromEntries(Object.keys(x).sort().map(k=>[k,JSON.parse(canonical(x[k]))]))):x??null);
export const digest=x=>crypto.createHash('sha256').update(canonical(x)).digest('hex');
const text=(v,label,max=3000,required=true)=>{if(typeof v!=='string'||v.length>max||required&&!v.trim())fail(label+'无效');return v.trim();};
const date=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v+'T00:00:00Z'))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)fail('日期无效');return v;};
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(v);
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export function validateInput(b,actor){
 if(!actor?.username||!actor?.role)fail('请先登录',401);
 if(b.event==='note'){
  if(!uuid(b.recordKey))fail('备注保存标识无效');
  if(!['comment','adjustment','review'].includes(b.noteKind))fail('备注类型无效');
  return {event:'note',recordKey:b.recordKey,noteKind:b.noteKind,occurredOn:date(b.occurredOn),text:text(b.text,'备注内容'),reason:text(b.reason??'','原因',3000,false),expectedOutcome:text(b.expectedOutcome??'','预期',3000,false),actualOutcome:text(b.actualOutcome??'','实际结果',3000,false),actualBefore:text(b.actualBefore??'','修改前值',1000,false),actualAfter:text(b.actualAfter??'','修改后值',1000,false),evidence:text(b.evidence??'','证据',3000,false),sourceLabel:text(b.sourceLabel??'','来源说明',300,false),relatedHash:b.relatedHash==null||b.relatedHash===''?null:hash(b.relatedHash)?b.relatedHash:fail('关联记录标识无效')};
 }
 if(!uuid(b.recordKey)||!uuid(b.workflowId)||!(b.expectedHead===null||hash(b.expectedHead)))fail('记录标识或版本无效');
 if(['approve','reject','authorize_execution','revoke_execution'].includes(b.event)&&actor.role!=='admin')fail('需要现有管理员审核',403);
 const base={recordKey:b.recordKey,workflowId:b.workflowId,expectedHead:b.expectedHead,event:b.event};
 if(['proposal','revision'].includes(b.event))return {...base,plan:{objective:text(b.objective,'目标'),target:text(b.target,'调整对象',500),field:text(b.field,'设置项',300),before:text(b.before,'当前值',1000),after:text(b.after,'建议值',1000),reason:text(b.reason,'调整依据'),evidence:text(b.evidence,'建议来源与证据'),advisor:text(b.advisor,'建议来源',300),reviewOn:date(b.reviewOn),...(b.plannedOn?{plannedOn:date(b.plannedOn)}:{}),...(b.expectedOutcome?{expectedOutcome:text(b.expectedOutcome,'预期结果')}:{} )},reportDate:date(b.reportDate),referenceHash:b.referenceHash==null||b.referenceHash===''?null:hash(b.referenceHash)?b.referenceHash:fail('建议来源标识无效')};
 if(['approve','reject'].includes(b.event))return {...base,proposalHash:hash(b.proposalHash)?b.proposalHash:fail('建议版本无效'),reason:text(b.reason,'审核意见')};
 if(b.event==='authorize_execution'){if(b.confirm!==true&&b.confirm!=='on')fail('请明确确认仅授权本方案范围');return {...base,approvalHash:hash(b.approvalHash)?b.approvalHash:fail('批准版本无效'),expiresOn:date(b.expiresOn),reason:text(b.reason,'本次执行授权说明')};}
 if(b.event==='revoke_execution')return {...base,authorizationHash:hash(b.authorizationHash)?b.authorizationHash:fail('授权版本无效'),reason:text(b.reason,'撤回授权原因')};
 if(b.event==='execution')return {...base,authorizationHash:hash(b.authorizationHash)?b.authorizationHash:fail('授权版本无效'),approvalHash:hash(b.approvalHash)?b.approvalHash:fail('批准版本无效'),executor:text(b.executor,'实际执行者',300),executedAt:date(b.executedAt),evidence:text(b.evidence,'平台执行证据'),actualBefore:text(b.actualBefore,'实际修改前值',1000),actualAfter:text(b.actualAfter,'实际修改后值',1000)};
 if(b.event==='review')return {...base,executionHash:hash(b.executionHash)?b.executionHash:fail('执行版本无效'),reportDate:date(b.reportDate),result:text(b.result,'复查判断'),confounders:text(b.confounders,'同期变化',3000,false),evidence:text(b.evidence,'复查证据'),...(b.actualOutcome?{actualOutcome:text(b.actualOutcome,'实际效果')}:{}),...(b.expectedAssessment?{expectedAssessment:['met','partly','not_met','inconclusive'].includes(b.expectedAssessment)?b.expectedAssessment:fail('预期对照结论无效')}:{} )};
 if(b.event==='comment')return {...base,text:text(b.text,'审核留言')};
 fail('不支持此跟进动作');
}
export function summarize(events){
 const map=new Map();for(const row of events){const p=row.payload;if(p?.type!=='ad_workflow')continue;let t=map.get(p.workflowId);if(p.event==='proposal'){t={workflowId:p.workflowId,status:'pending',proposal:row,approval:null,authorization:null,execution:null,reviews:[],events:[]};map.set(p.workflowId,t);}if(!t)continue;t.events.push(row);
 if(p.event==='revision'){t.proposal=row;t.approval=null;t.authorization=null;t.status='pending';}
 if(p.event==='approve'){t.approval=row;t.status='approved';}
 if(p.event==='reject'){t.approval=null;t.status='rejected';}
 if(p.event==='authorize_execution'){t.authorization=row;t.status='authorized';}
 if(p.event==='revoke_execution'){t.authorization=null;t.status='approved';}
 if(p.event==='execution'){t.execution=row;t.status='executed';}
 if(p.event==='review'){t.reviews.push(row);t.status='reviewed';}
 }return [...map.values()];
}
export function checkTransition(input,events){
 const head=events.at(-1)?.hash||null;if(input.expectedHead!==head)fail('记录已被同事更新，请刷新后重新核对',409);
 const t=summarize(events).find(x=>x.workflowId===input.workflowId);
 if(input.event==='proposal'){if(t)fail('同一跟进已存在',409);return;}
 if(!t)fail('找不到这条建议',404);
 if(input.event==='revision'&&['executed','reviewed'].includes(t.status))fail('已执行建议需新建下一轮跟进，旧建议不能改写',409);
 if(['approve','reject'].includes(input.event)){
  if(!['pending','rejected'].includes(t.status)||input.proposalHash!==t.proposal.hash)fail('请审核当前待审核的建议版本',409);
 }
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 if(input.event==='authorize_execution'){if(!(t.status==='approved'||t.status==='authorized'&&t.authorization.payload.input.expiresOn<today)||input.approvalHash!==t.approval?.hash)fail('需要先批准当前方案；有效授权不可重复签发',409);if(input.expiresOn<today)fail('执行授权已经过期');}
 if(input.event==='revoke_execution'&&(!(t.status==='authorized')||input.authorizationHash!==t.authorization?.hash))fail('没有当前可撤回的执行授权',409);
 if(input.event==='execution'){
  if(t.status!=='authorized'||input.authorizationHash!==t.authorization?.hash||today>t.authorization.payload.input.expiresOn)fail('需要另行取得本次有效AI执行授权',409);
  if(input.approvalHash!==t.approval?.hash)fail('当前建议尚未批准，或批准已失效',409);
  if(input.actualAfter!==t.proposal.payload.input.plan.after)fail('实际值与批准值不同，请先修订建议并重新审核',409);
  const approvedDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t.approval.payload.createdAt));
  if(input.executedAt>today)fail('实际执行日期不能在未来');
  if(input.executedAt<approvedDate)fail('执行日期早于批准日期');
  const authDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t.authorization.payload.createdAt));if(input.executedAt<authDate||input.executedAt>t.authorization.payload.input.expiresOn)fail('实际执行日期不在授权有效期内');
 }
 if(input.event==='review'){
  if(!t.execution||input.executionHash!==t.execution.hash)fail('没有对应执行记录，不能评价执行效果',409);
  if(input.reportDate<t.execution.payload.input.executedAt)fail('复查日期早于执行日期');
 }
}
async function eventsFor(db,shop,kind,ad){return (await db.query("SELECT hash,report_date::text AS report_date,created_at,payload FROM mw_amazon_reviews WHERE shop=$1 AND kind=$2 AND ad_id=$3 AND payload->>'type'='ad_workflow' ORDER BY (payload->>'sequence')::bigint",[shop,kind,ad])).rows;}
async function snapshot(db,shop,kind,ad,reportDate,config){
 const q=await db.query(`WITH r AS (SELECT hash,captured_at FROM mw_amazon_reports WHERE shop=$1 AND kind=$2 AND report_date=$4 ORDER BY captured_at DESC LIMIT 1) SELECT a.hash,a.payload,r.hash AS report_hash,r.captured_at FROM r JOIN mw_amazon_report_members m ON m.report_hash=r.hash JOIN mw_amazon_ads a ON a.hash=m.ad_hash WHERE a.shop=$1 AND a.kind=$2 AND a.ad_id=$3 AND a.report_date=$4 ORDER BY a.captured_at DESC LIMIT 1`,[shop,kind,ad,reportDate]);const row=q.rows[0],metrics={};for(const k of ['cost','clicks','orders','sales']){const raw=row?.payload?.[k];metrics[k]=!['number','string'].includes(typeof raw)||typeof raw==='string'&&!raw.trim()||!Number.isFinite(Number(raw))?null:Number(raw);}return {reportDate,metrics,sourceHash:row?.hash||null,reportHash:row?.report_hash||null,capturedAt:row?.captured_at||null,currency:config.currency||null,timezone:config.timezone||null,attribution:row?.payload?.attribution||null,source:'117领星广告日报；未回传字段保留缺失',found:Boolean(row)};
}
async function notesFor(db,shop,kind,ad){return (await db.query("SELECT hash,report_date::text AS report_date,created_at,payload FROM mw_amazon_reviews WHERE shop=$1 AND kind=$2 AND ad_id=$3 AND payload->>'type'='ad_note' ORDER BY created_at DESC,hash DESC",[shop,kind,ad])).rows;}
async function hasMonthly(db){return Boolean((await db.query("SELECT to_regclass('mw_amazon_monthly_advice') AS relation")).rows[0]?.relation);}
export async function followupApi({req,res,url,json,body,pool,shop,actor,config}){
 const kind=url.searchParams.get('kind'),ad=url.searchParams.get('ad');if(!['SP','SB','SD'].includes(kind)||!/^\d{1,30}$/.test(ad||''))fail('广告标识无效');
 if(req.method==='GET'){const events=await eventsFor(pool,shop,kind,ad);const reviews=(await pool.query("SELECT hash AS id,payload,created_at FROM mw_amazon_reviews WHERE shop=$1 AND kind=$2 AND ad_id=$3 AND payload->>'type' IS DISTINCT FROM 'ad_workflow' AND jsonb_array_length(CASE WHEN jsonb_typeof(payload->'suggestions')='array' THEN payload->'suggestions' ELSE '[]'::jsonb END)>0 ORDER BY created_at DESC LIMIT 20",[shop,kind,ad])).rows;const monthlyAvailable=await hasMonthly(pool);const monthly=monthlyAvailable?(await pool.query('SELECT id,payload,created_at FROM mw_amazon_monthly_advice WHERE shop=$1 AND kind=$2 AND ad_id=$3 ORDER BY created_at DESC LIMIT 20',[shop,kind,ad])).rows:[];const sources=[...reviews,...monthly].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,20);json(res,200,{shop,kind,ad,head:events.at(-1)?.hash||null,threads:summarize(events),notes:await notesFor(pool,shop,kind,ad),viewer:{username:actor?.username||null,role:actor?.role||null},sources,monthlyAvailable,platformWrites:false,nas:'仅表示数据库读取；NAS备份须独立确认'});return;}
 if(req.method!=='POST')fail('仅支持查看和追加跟进记录',405);
 const input=validateInput(await body(req),actor);const requestHash=digest({input,actor:{username:actor.username,role:actor.role}}),db=await pool.connect();
 try{await db.query('BEGIN');await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['amazon-followup:'+shop+':'+kind+':'+ad]);
 const existing=(await db.query("SELECT hash,payload FROM mw_amazon_reviews WHERE shop=$1 AND kind=$2 AND ad_id=$3 AND payload->>'recordKey'=$4",[shop,kind,ad,input.recordKey])).rows[0];
 if(existing){if(existing.payload.requestHash!==requestHash)fail('同一保存标识不能用于不同内容',409);await db.query('COMMIT');json(res,200,{hash:existing.hash,readback:true,replayed:true,platformWrites:false});return;}
 const known=await db.query('SELECT 1 FROM mw_amazon_ads WHERE shop=$1 AND kind=$2 AND ad_id=$3 LIMIT 1',[shop,kind,ad]);if(!known.rowCount)fail('广告未从报表核实',404);
 if(input.event==='note'){
  let related=null;
  if(input.relatedHash){const result=await db.query('SELECT hash,payload FROM mw_amazon_reviews WHERE hash=$1 AND shop=$2 AND kind=$3 AND ad_id=$4',[input.relatedHash,shop,kind,ad]);if(!result.rowCount)fail('关联记录不属于本条广告',404);const row=result.rows[0],p=row.payload;related={hash:row.hash,type:p.type,author:p.author,createdAt:p.createdAt,event:p.event,expectedOutcome:p.input?.expectedOutcome||p.input?.plan?.expectedOutcome||null,text:p.input?.text||p.input?.plan?.objective||null};}
  const payload={type:'ad_note',event:'note',recordKey:input.recordKey,requestHash,input,related,author:actor.username,role:actor.role,createdAt:new Date().toISOString(),source:'已登录账号提交；手动记录或调用方来源声明，不代表平台已执行',platformWrites:false,executionEvidence:input.noteKind==='adjustment'?'提交者补记，尚未通过平台独立核验':null};
  const h=digest({shop,kind,ad,recordDate:input.occurredOn,payload});
  await db.query('INSERT INTO mw_amazon_reviews(hash,shop,kind,ad_id,report_date,payload) VALUES($1,$2,$3,$4,$5,$6)',[h,shop,kind,ad,input.occurredOn,payload]);const back=(await db.query('SELECT payload FROM mw_amazon_reviews WHERE hash=$1',[h])).rows[0];if(!back||digest(back.payload)!==digest(payload))fail('备注保存回读未通过',503);await db.query('COMMIT');json(res,200,{hash:h,readback:true,platformWrites:false,nas:'待独立核验，不能视为已完成备份'});return;
 }
 const events=await eventsFor(db,shop,kind,ad);checkTransition(input,events);
 let origin=null;if(input.referenceHash){let source=await db.query("SELECT hash AS id,payload,created_at FROM mw_amazon_reviews WHERE hash=$1 AND shop=$2 AND kind=$3 AND ad_id=$4 AND payload->>'type' IS DISTINCT FROM 'ad_workflow'",[input.referenceHash,shop,kind,ad]);if(!source.rowCount&&await hasMonthly(db))source=await db.query('SELECT id,payload,created_at FROM mw_amazon_monthly_advice WHERE id=$1 AND shop=$2 AND kind=$3 AND ad_id=$4',[input.referenceHash,shop,kind,ad]);if(!source.rowCount)fail('建议来源不属于本条广告',404);origin=source.rows[0];}
 const sourceSnapshot=['proposal','revision','review'].includes(input.event)?await snapshot(db,shop,kind,ad,input.reportDate,config):null;
 const payload={type:'ad_workflow',workflowId:input.workflowId,event:input.event,recordKey:input.recordKey,requestHash,input,sequence:events.length+1,author:actor.username,role:actor.role,createdAt:new Date().toISOString(),origin,snapshot:sourceSnapshot,platformWrites:false,executionEvidence:input.event==='execution'?'用户申报并附证据；尚未由平台API独立核验':null,source:'AEPI13广告逐条审核与复盘；建议来源为提交者声明，不冒充八项全能自动调用'};
 const recordDate=input.reportDate||input.executedAt||new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),h=digest({shop,kind,ad,recordDate,payload});
 await db.query('INSERT INTO mw_amazon_reviews(hash,shop,kind,ad_id,report_date,payload) VALUES($1,$2,$3,$4,$5,$6)',[h,shop,kind,ad,recordDate,payload]);const back=(await db.query('SELECT payload FROM mw_amazon_reviews WHERE hash=$1',[h])).rows[0];if(!back||digest(back.payload)!==digest(payload))fail('保存回读未通过',503);await db.query('COMMIT');json(res,200,{hash:h,readback:true,platformWrites:false,nas:'待独立核验，不能视为已完成备份'});
 }catch(e){await db.query('ROLLBACK');throw e;}finally{db.release();}
}
