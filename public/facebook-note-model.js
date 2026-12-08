// Manual statements are append-only learning records, never execution authorization.
export const noteKinds={comment:'备注',adjustment:'实际调整补记',review:'效果复盘'};
const fail=message=>{throw Object.assign(Error(message),{status:400});};
const text=(v,max=4000,required=false)=>typeof v==='string'&&v.length<=max&&(!required||Boolean(v.trim()));
export function validateFacebookNote(n){
 const keys=['schemaVersion','type','text','reason','expectedOutcome','actualBefore','actualAfter','actualOutcome','evidence','sourceLabel','relatedHash'];
 if(!n||typeof n!=='object'||Array.isArray(n)||n.schemaVersion!==1||!Object.hasOwn(noteKinds,n.type)||Object.keys(n).some(k=>!keys.includes(k)))fail('备注版本、类型或字段无效');
 if(!text(n.text,4000,true))fail('请填写备注内容');
 for(const k of keys.filter(k=>!['schemaVersion','type','text','relatedHash'].includes(k)))if(n[k]!==undefined&&!text(n[k],['actualBefore','actualAfter'].includes(k)?1000:k==='sourceLabel'?1000:4000))fail('备注补充文字格式无效');
 if(n.relatedHash!=null&&!/^[a-f0-9]{64}$/.test(n.relatedHash))fail('关联记录标识无效');return n;
}
export function sameFacebookAd(a,b){return ['accountId','campaignId','adsetId'].every(k=>a[k]&&a[k]===b[k])&&(a.adId||a.id)===(b.adId||b.id);}
export function facebookNoteRecords(records,who){return (records||[]).filter(r=>r.content?.manualNote&&sameFacebookAd(r,who)).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt))||String(b.recordKey).localeCompare(String(a.recordKey)));}
export function validateFacebookNoteLink(input,records){const n=validateFacebookNote(input.content.manualNote);if(!n.relatedHash)return;const target=records.find(r=>r.hash===n.relatedHash&&sameFacebookAd(r,input));if(!target)fail('关联记录必须属于同一账户、系列、广告组和广告');if(target.recordKey===input.recordKey)fail('备注不能关联自身');}
export function noteExpectation(record){const c=record?.content;if(c?.manualNote)return c.manualNote.expectedOutcome||'';if(c?.pdca?.phase==='plan')return c.pdca.actions.map(a=>a.field+'：'+a.successCriterion).join('\n');return '';}
