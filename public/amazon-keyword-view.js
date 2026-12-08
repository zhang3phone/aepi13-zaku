export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const number=(v,d=2)=>v==null?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const types={keyword:'投放词',search:'买家搜索词',target:'定向',negative:'已有否词'};
export function termLabel(r){
 const t=String(r.term||'');if(!t||t.includes('来源未返回'))return '关键词待补';
 if(/^[\[{]/.test(t)){
  const labels={queryHighRelMatches:'紧密匹配',queryBroadRelMatches:'宽泛匹配',asinSubstituteRelated:'替代商品',asinAccessoryRelated:'关联商品'};
  try{const x=JSON.parse(t),a=Array.isArray(x)?x:[x];return a.map(v=>labels[v.type]||(v.value&&/^B0[A-Z0-9]{8}$/i.test(v.value)?v.value:'商品／自动定向')).join(' · ');}catch{return '商品／自动定向';}
 }
 return t;
}
export function trendSvg(trend){
 const points=(trend||[]).filter(v=>v.cost!=null&&Number.isFinite(Number(v.cost)));if(points.length<2)return '<span class="keyword-muted">—</span>';
 const min=Date.parse(points[0].date),span=Math.max(86400000,Date.parse(points.at(-1).date)-min),max=Math.max(...points.map(v=>v.cost),0.01);
 let groups=[],g=[],last=null;for(const v of points){if(last&&Date.parse(v.date)-Date.parse(last)>86400000){groups.push(g);g=[];}g.push([4+(Date.parse(v.date)-min)/span*88,29-v.cost/max*24]);last=v.date;}groups.push(g);
 return '<svg class="keyword-trend" viewBox="0 0 96 34" role="img" aria-label="有数据日期的每日广告花费趋势">'+groups.map(g=>g.length>1?'<polyline points="'+g.map(p=>p.map(n=>n.toFixed(2)).join(',')).join(' ')+'"/>':'<circle cx="'+g[0][0].toFixed(2)+'" cy="'+g[0][1].toFixed(2)+'" r="2"/>').join('')+'</svg>';
}
export function keywordRowHtml(r,index){
 const fit={...(r.productFit?.semantic||r.productFit||{status:'unknown',label:'未评估',reason:'资料待补'})};if(termLabel(r)==='关键词待补')fit.reason='关键词内容待补，暂不判断适用性';
 return '<tr><td><input type="checkbox" class="keyword-select" data-index="'+index+'" aria-label="选择 '+esc(termLabel(r))+'"></td><td><strong>'+esc(termLabel(r))+'</strong><small>'+esc(r.matchType||'')+(r.configuration?' · 配置 '+esc(r.date):'')+'</small></td><td><span class="keyword-type">'+esc(types[r.type]||r.type)+'</span>'+'</td><td><span class="fit-tag fit-'+esc(fit.status)+'">'+esc(fit.label)+'</span><small class="keyword-reason" title="'+esc(fit.reason)+'">'+esc(fit.reason)+'</small></td><td>'+trendSvg(r.trend)+'</td><td class="num">'+esc(number(r.cost))+'</td><td class="num">'+esc(number(r.clicks,0))+'</td><td class="num">'+esc(number(r.orders,0))+'</td><td class="num">'+esc(number(r.sales))+'</td><td class="num">'+(r.acos==null?'—':esc(number(r.acos))+'%')+'</td><td class="num">'+(r.cvr==null?'—':esc(number(r.cvr))+'%')+'</td><td class="num">'+esc((r.objects||[]).length||1)+'</td><td><button type="button" class="keyword-detail" data-index="'+index+'">判断</button></td></tr>';
}
const skuGaps=f=>{const gaps=[f.associationReview?.reason,...Object.values(f.adCoverage||{}).flatMap(c=>c.gaps||[]),...(f.pending||[])].filter(Boolean);return '<details class="keyword-sku-gaps"><summary>关联说明与待补资料</summary><ul>'+[...new Set(gaps)].map(g=>'<li>'+esc(g)+'</li>').join('')+'</ul></details>';};
export function productBar(review){
 const f=review?.facts;if(!review?.selected)return '<strong>选择一个在售SKU，查看对应广告词</strong><span>'+esc(review?.catalog?.active??'—')+' 个在售SKU · Listing更新 '+esc(review?.catalog?.capturedAt?new Date(review.catalog.capturedAt).toLocaleString('zh-CN',{timeZone:'America/Los_Angeles',hour12:false}):'待核实')+'（洛杉矶时间）</span>';
 if(!f)return '<strong>所选SKU</strong><span>产品资料待补，暂不判断适用性</span>';
 return '<div><strong>'+esc(f.sku)+'</strong><span>'+esc(f.asin)+' · '+esc(f.fulfillment||'')+'</span></div><p title="'+esc(f.title)+'">'+esc(f.title)+'</p><span class="fit-tag fit-pending">规则初筛 · 待确认</span><small>Listing更新 '+esc(f.listingSnapshot?new Date(f.listingSnapshot).toLocaleString('zh-CN',{timeZone:'America/Los_Angeles',hour12:false}):'待核实')+'（洛杉矶时间）</small>'+skuGaps(f);
}
export function keywordDetailHtml(r,review){
 const fit=r.productFit?.semantic||r.productFit;
 return '<p><span class="fit-tag fit-'+esc(fit?.status)+'">'+esc(fit?.label)+'</span></p><p>'+esc(fit?.reason)+'</p><h3>判断依据与日期</h3><p>标题：'+esc(review?.facts?.title||'待补')+'<br>Listing快照：'+esc(review?.facts?.listingSnapshot?new Date(review.facts.listingSnapshot).toLocaleString('zh-CN',{timeZone:'America/Los_Angeles',hour12:false})+'（洛杉矶时间）':'待补')+'<br>广告数据：'+esc(r.period?.since||r.date)+' — '+esc(r.period?.until||r.date)+'</p><h3>产品待确认项</h3><p>'+esc(review?.facts?.pending?.join('；')||'产品资料待补')+'</p><h3>资料与关联缺口</h3><p>'+esc(Object.values(review?.facts?.adCoverage||{}).flatMap(v=>v.gaps||[]).filter((v,i,a)=>a.indexOf(v)===i).join('；')||'详细覆盖情况请查看缺资料清单')+'</p><h3>投放位置</h3>'+((r.objects||[]).map(o=>'<p>活动 '+esc(o.campaignId||'未提供')+' · 广告组 '+esc(o.groupId||'未提供')+'<br>投放 '+esc(o.targetId||'未提供')+'</p>').join('')||'<p>暂无可用投放位置</p>')+'<p class="keyword-muted">'+esc(r.metricsScope)+'。归因订单可能回补；此处不自动否词、暂停或调整竞价。</p>';
}
export function csvText(rows){const safe=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};const cols=['关键词','词类','记录性质','关联级别','适用性','理由','花费','点击','订单','销售额','ACOS%','转化率%','开始日期','结束日期','指标范围'];return '\ufeff'+[cols,...rows.map(r=>[termLabel(r),types[r.type],r.configuration?'配置快照':'业绩报表',r.association?.selectedLevel==='asin_candidate'?'仅ASIN候选，MSKU未证实':'同日来源关联',(r.productFit?.semantic||r.productFit)?.label,(r.productFit?.semantic||r.productFit)?.reason,r.cost,r.clicks,r.orders,r.sales,r.acos,r.cvr,r.period?.since,r.period?.until,r.metricsScope])].map(r=>r.map(safe).join(',')).join('\r\n');}
