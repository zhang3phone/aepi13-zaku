// Aggregate before pagination; retain object/source references for the private log.
const num=v=>v==null||v===''?null:Number.isFinite(Number(v))?Number(v):null;
export function keywordTable(rows,f={}){
 const groups=new Map();
 for(const r of rows){
  const identity=[r.type,String(r.term).trim().toLowerCase(),r.matchType||'',!!r.configuration,r.association?.selectedLevel||''];
  if(!r.term||String(r.term).includes('来源未返回'))identity.push(r.campaignId,r.groupId,r.targetId||JSON.stringify([r.reportHash,r.rowIndex]));
  const key=JSON.stringify(identity);
  let g=groups.get(key);
  if(!g){g={...r,dates:[],sourceRefs:[],objects:[],trend:[],sourceRowCount:0,seen:new Set(),scopes:new Set(),daily:new Map(),cost:0,orders:0,sales:0,clicks:0,impressions:0};groups.set(key,g);}
  const sourceKey=JSON.stringify([r.reportHash,r.rowIndex,r.dataset]);if(g.seen.has(sourceKey))continue;g.seen.add(sourceKey);
  g.sourceRowCount++;g.sourceRefs.push({report:r.reportHash,row:r.rowIndex,dataset:r.dataset,date:r.date});
  g.scopes.add(r.association?.selectedLevel==='asin_candidate'?(r.configuration?'配置快照，无业绩；仅ASIN候选，不能认定MSKU归属':r.metricsScope):r.configuration||r.type==='negative'?'配置快照，无业绩':r.association.status==='unlinked'?'产品归属待核实，不是SKU独占业绩':r.association.basis==='same_day_campaign'?'活动共用，不是SKU独占业绩':r.association.basis==='same_day_group'?'广告组共用，不是SKU独占业绩':r.association.status==='shared'?'多个商品共用，不是SKU独占业绩':r.metricsScope);
  if(!g.dates.includes(r.date))g.dates.push(r.date);
  const object={campaignId:r.campaignId,groupId:r.groupId,targetId:r.targetId};if(!g.objects.some(o=>JSON.stringify(o)===JSON.stringify(object)))g.objects.push(object);
  for(const field of ['cost','orders','sales','clicks','impressions']){const v=num(r[field]);g[field]=g[field]===null||v===null?null:g[field]+v;}
  let day=g.daily.get(r.date);if(!day){day={date:r.date,cost:0,orders:0};g.daily.set(r.date,day);}
  for(const field of ['cost','orders']){const v=num(r[field]);day[field]=day[field]===null||v===null?null:day[field]+v;}
  if(r.association.status!=='direct')g.association={...g.association,status:r.association.status};
 }
 let out=[...groups.values()].map(g=>{
  g.dates.sort();g.date=g.dates.at(-1);g.trend=[...g.daily.values()].sort((a,b)=>a.date.localeCompare(b.date));
  g.acos=g.cost!==null&&g.sales>0?g.cost/g.sales*100:null;
  g.cpc=g.cost!==null&&g.clicks>0?g.cost/g.clicks:null;
  g.cvr=g.orders!==null&&g.clicks>0?g.orders/g.clicks*100:null;
  g.period={since:g.dates[0],until:g.dates.at(-1),days:g.dates.length};
  // Multiple ad objects and snapshots are not a single current status.
  g.state=g.objects.length===1?g.state:'';
  g.metricsScope=g.scopes.size===1?[...g.scopes][0]:'混合指标范围，不能视为SKU独占业绩';
  delete g.seen;delete g.scopes;delete g.daily;return g;
 });
 const field=['cost','orders','sales','clicks','impressions','acos'].includes(f.sort)?f.sort:'date';
 out.sort((a,b)=>{if(a[field]==null&&b[field]!=null)return 1;if(b[field]==null&&a[field]!=null)return-1;return(a[field]<b[field]?-1:a[field]>b[field]?1:0)*(f.dir==='asc'?1:-1)||a.term.localeCompare(b.term);});
 return out;
}
export async function recordTermsLog(pool,f,data,error){
 const payload={feature:'product-keywords',shop:f.shop,asin:f.asin||'',sku:f.sku||'',since:f.since,until:f.until,family:f.family,view:f.view||'daily',page:f.page,
  status:error?'failed':'completed',assessmentVersion:'sku-title-rules-2',associationVersion:'sku-association-3',factsDate:data?.productReview?.facts?.listingSnapshot||null,catalogCount:data?.productReview?.catalog?.active||null,judgmentCounts:data?.productReview?.counts||null,errorType:error?String(error.code||error.name||'read_failed').slice(0,80):null,
  reportVersions:(data?.versions||[]).map(v=>({hash:v.hash,kind:v.kind,date:v.date,captured_at:v.captured_at,rows:v.rows})),coverage:(data?.coverage||[]).map(c=>({key:c.key,status:c.status,missingDays:c.missingDays,saved:c.saved?{since:c.saved.since,until:c.saved.until,days:c.saved.days,rows:c.saved.rows,dates:c.saved.dates}:null,configuration:c.configuration?{date:c.configuration.date,rows:c.configuration.rows,captured_at:c.configuration.captured_at,complete:c.configuration.completeness?.complete}:null,attempt:c.attempt?{date:c.attempt.date,explanation:c.attempt.explanation}:null})),rawTotal:data?.rawTotal??data?.total??null,keywordTotal:data?.total??null,
  resultSources:(data?.rows||[]).flatMap(r=>r.sourceRefs||[{report:r.reportHash,row:r.rowIndex,dataset:r.dataset,date:r.date}]),recordedAt:new Date().toISOString()};
 try{await pool.query('INSERT INTO mw_audit(event,payload) VALUES($1,$2)',['amazon_product_keyword_log',payload]);return true;}catch{return false;}
}
