import fs from 'node:fs/promises';

import {intent,inferCategory} from './amazon-product-taxonomy.mjs';
let cached;
export async function readFactRegister(path='/run/ads-private/amazon-product-facts.json'){
 try{
  const stat=await fs.stat(path);if(stat.size>16*1024*1024)return null;
  if(cached?.path===path&&cached.mtime===stat.mtimeMs&&cached.size===stat.size)return cached.value;
  const d=JSON.parse(await fs.readFile(path,'utf8'));
  if(d.schema!=='amazon-sku-facts-v1'||!Array.isArray(d.products))return null;
  const keys=new Set(),products=[];
  for(const f of d.products){
   if(!f||!Array.isArray(f.pending)||f.pending.some(v=>typeof v!=='string')||!['shop','asin','sku','category'].every(k=>typeof f[k]==='string'))continue;
   const key=JSON.stringify([f.shop,f.asin,f.sku]);if(keys.has(key))return null;keys.add(key);
   const out={pending:[...f.pending]};
   for(const k of ['shop','asin','sku','parentAsin','title','brand','fulfillment','category','listingSnapshot','sourceLabel','reviewStatus'])if(typeof f[k]==='string')out[k]=f[k];
   out.associationReview=f.associationReview?{status:f.associationReview.status,reason:f.associationReview.reason,sourceDate:f.associationReview.sourceDate}:null;out.active=f.active===true;out.adCoverage=f.adCoverage||{};products.push(out);
  }
  const value={products,catalogs:(d.catalogs||[]).map(c=>({shop:c.shop,active:c.active,capturedAt:c.capturedAt}))};cached={path,mtime:stat.mtimeMs,size:stat.size,value};return value;
 }catch{return null;}
}
export async function readSkuFacts(shop,asin,sku,path){
 if(!shop||!asin||!sku)return null;
 const d=await readFactRegister(path);return d?.products.find(p=>p.shop===shop&&p.asin===asin&&p.sku===sku)||null;
}
const result=(status,label,reason)=>({status,label,reason,method:'规则初筛 · 待人工复核',effect:'相关性与投放效果分开；不生成后台操作'});
const brands=/\b(billabong|hurley|quiksilver|quicksilver|volcom|rip curl|nike|hunter|nonwe|pelagic)\b/i;
export function assessProductFit(row,facts,selected){
 if(row.association?.status==='unlinked')return result('unknown','商品关联待核实',row.association.reason||'缺少同日期商品／广告ID映射；不能借当前配置回填历史。');
 if(!selected)return result('select','请选择SKU','先选具体ASIN及MSKU，不能给广告组全部商品套用同一结论。');
 if(!facts)return result('unknown','未评估 · 资料待补','该SKU尚无产品事实档案；不从广告活动名猜测实物属性。');

 if(row.type==='negative')return {...result('configuration','已有否定配置','已有否词不等于产品不适用；配置状态与当时操作理由需独立核查。'),semantic:assessProductFit({...row,type:'keyword'},facts,selected)};
 const t=String(row.term||'').toLowerCase();
 if(row.type==='target'||/^b0[a-z0-9]{8}$/i.test(t)||/^[\[{]/.test(t))return result('target','定向对象待核实','商品ASIN、自动或主题定向不作为文本关键词判适用性。');
 if(!t||t.includes('来源未返回'))return result('unknown','文本待补','来源未返回可靠关键词文本，不猜测。');
 if(!intent(facts.category))return result('unknown','未评估 · 资料待补','标题不足以可靠识别产品品类；需补五点、实物和用途资料。');
 if(facts.category==='board_shorts'&&/\b(jacket|coat|puffer)\b/.test(t))return result('mismatch','品类不适用 · 候选','本SKU是沙滩裤，该词指向外套。仅提示复核，不能直接整组否定。');
 if(facts.category==='kids_puffer'&&/board.?short|swim trunks|bathing suit/.test(t))return result('mismatch','品类不适用 · 候选','本SKU是儿童棉服，该词指向泳裤。仅提示复核，不能直接整组否定。');
 if(brands.test(t))return result('competitor','竞品意图单列','词中含其他品牌；不能因此一律否定，也不直接写进自有Listing。');
 const own=intent(facts.category),title=String(facts.title||'');
 if(/\b(?:cotton|polyester|linen|silk|wool|leather|suede|nylon|mesh|liner|lining|lined|down|waterproof|water.resistant|quick.dry|compression|thermal|uv|nrr|certified)\b/i.test(t))return result('pending','材质／性能待确认','“'+row.term+'”包含材质、结构或性能要求；现有依据为标题，需五点、实物规格或检测资料核对。');
 if(/\d|\b(?:size|small|medium|large|xl|xxl|toddler|teen|big and tall)\b/.test(t))return result('pending','尺码／规格待确认','“'+row.term+'”包含尺寸或规格条件；需核对该MSKU变体、尺码表及同父体实际成交。');
 const female=/\bwom[ae]n(?:s|\x27s)?\b|\bfemale\b/,male=/\bmen(?:s|\x27s)?\b|\bmale\b/;
 if((female.test(title.toLowerCase())&&!male.test(title.toLowerCase())&&male.test(t))||(male.test(title.toLowerCase())&&!female.test(title.toLowerCase())&&female.test(t)))return result('mismatch','人群不适用 · 候选','词“'+row.term+'”与SKU标题的人群定位相反；跨人群购买与共享组商品须人工复核后再决定是否否词。');
 if(/\b(?:black|white|blue|red|green|yellow|pink|purple|orange|grey|gray|navy|beige|brown|striped|floral|plaid|printed|graphic|long sleeve|short sleeve|sleeveless|hooded|zipper|zip up|button|pocket|stretch|elastic|baggy|slim|loose|crew neck|v neck|cropped|oversized)\b/.test(t))return result('pending','颜色／结构待确认','“'+row.term+'”包含颜色、图案、袖长或结构要求；须逐项核对该MSKU变体和实物说明，不能只凭同属一个品类判适用。');
 if(/\b(?:dog|cat|puppy|pet|canine|kitten)\b/.test(t)&&own[3]!=='pet'&&intent(inferCategory(t))?.[3]!=='pet')return result('pending','使用对象待确认','“'+row.term+'”包含宠物意图；需区分宠物穿用商品与人穿宠物图案服饰，尚不能判适用。');
 if(/\b(?:kids?|boys?|girls?|youth|children|baby|infant)\b/.test(t)&&!(/\b(?:kids?|boys?|girls?|youth|children|baby|infant|unisex)\b/i.test(title)))return result('pending','适用人群待确认','“'+row.term+'”指定儿童或婴幼儿；需核对该SKU的人群、尺码与实际商品，不因服饰品类相同判适用。');
 if(facts.category==='board_shorts'){
  if(/liner|mesh|elastic|compression|\d|big and tall|baggy|small/.test(t))return result('pending','结构／尺码待确认','内衬、腰头、长度及版型存在未核实项；须与该SKU实物逐项比较。');
  if(/quick.?dry|4.way|waterproof|water.resistant/.test(t))return result('pending','性能待确认','需材质或测试依据，不能只凭历史文案认定适用。');
  if(/board.?short|swim(?:ming)? (?:shorts|trunks)|surf shorts|beach shorts|bathing suit/.test(t))return result('related','品类相关','符合沙滩裤品类需求；尚未证明全部属性匹配或值得继续投放。');
 }else if(facts.category==='kids_puffer'){
  if(/\d|\bsize\b|\bmedium\b|\blarge\b|toddler|teen/.test(t))return result('pending','尺码／人群待确认','需核对所选SKU实际尺码；异码词还要检查同父体成交，不能直接否定整个广告组。');
  if(/down|waterproof|water.resistant|ski|snow.?suit/.test(t))return result('pending','材质／性能待确认','填充、防水及专业雪服用途尚未由实物或检测资料确认。');
  if(/(kids?|boys?|girls?|youth).*(jacket|coat|puffer)|(jacket|coat|puffer).*(kids?|boys?|girls?|youth)/.test(t))return result('related','品类相关','符合儿童外套品类需求；年龄、具体尺码与转化价值仍须分别核实。');
 }
 if(own[2].test(t))return result('related','适用 · 品类相关','“'+row.term+'”符合'+own[1]+'需求，依据SKU标题“'+title.slice(0,140)+'”；未证明全部属性匹配或值得继续投放。');
 const other=intent(inferCategory(t));
 if(other&&other[3]!==own[3]){
  // A clothing set may contain both pieces; do not call it a mismatch from a short query.
  if(own[3]!=='set'&&other[3]!=='set')return result('mismatch','品类不适用 · 候选','词“'+row.term+'”指向'+other[1]+'，SKU标题指向'+own[1]+'；请复核实际商品及共享广告组后决定否词。');
 }
 return result('unknown','待人工判断','词意较泛或产品事实不足，暂不判定适用或不适用。');
}
export function reviewFit(row,facts,selected){
 const fit=assessProductFit(row,facts,selected);if(row.association?.selectedLevel!=='asin_candidate')return fit;
 const warning='仅ASIN候选关联；该MSKU及FBA／FBM归属未证实。';
 return {...fit,status:'pending',label:'SKU关联待确认',reason:warning+' '+fit.reason,...(fit.semantic?{semantic:{...fit.semantic,status:'pending',label:'SKU关联待确认',reason:warning+' '+fit.semantic.reason}}:{})};
}
export async function addProductReview(data,filters,read=readSkuFacts,readRegister=read===readSkuFacts?readFactRegister:async()=>null){
 const selected=!!(filters.asin&&filters.sku);
 let facts=selected?await read(filters.shop,filters.asin,filters.sku):null;
 if(facts?.adCoverage){const c=facts.adCoverage[filters.family];facts={...facts,adCoverage:c?.since===filters.since&&c?.until===filters.until?{[filters.family]:c}:{}};}
 const register=await readRegister();
 const active=register?.products.filter(p=>p.shop===filters.shop&&p.active);
 const catalog=register?.catalogs.find(c=>c.shop===filters.shop);
 let products=data.products;
 if(active?.length&&catalog){
  products=active.map(p=>({key:JSON.stringify([p.asin,p.sku]),asin:p.asin,sku:p.sku,title:p.title,pending:p.pending,associationReview:p.associationReview,coverage:p.adCoverage?.[filters.family]?.since===filters.since&&p.adCoverage?.[filters.family]?.until===filters.until?p.adCoverage[filters.family]:null}));
 }
 const rows=data.rows.map(row=>({...row,productFit:reviewFit(row,facts,selected)}));
 const counts={};for(const row of rows)counts[row.productFit.label]=(counts[row.productFit.label]||0)+1;
 return {...data,products,rows,notice:active?.length&&catalog?'产品目录来自当前在售Listing快照；广告词来自所选广告报表和独立配置快照。完整配置或商品关联缺失会列入缺资料清单，共享组指标不可分摊为SKU独占业绩。':data.notice,productReview:{selected,facts,catalog,counts,countScope:'仅当前页筛选后的记录；不是全店词数或SKU独占业绩',limitations:'共享词只能证明同日组内关联。品类相关≠全部属性适用≠投放有效；判断未人工验收，不自动改广告。'}};
}
