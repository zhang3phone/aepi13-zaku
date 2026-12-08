import {collectActivityWindow,collectConfigWindow} from './facebook-history-collector.mjs';
// Fresh change logs always precede a bounded configuration backlog. No platform mutations.
export async function runDailyHistory({pool,meta,accounts,today,apply,activity=collectActivityWindow,config=collectConfigWindow}){
 const shift=n=>new Date(Date.parse(today+'T12:00Z')+n*86400000).toISOString().slice(0,10),results=[];
 for(const accountId of accounts){try{const revision='daily-v2-'+today,window={accountId,since:shift(-2),until:shift(1),maxPages:5};
  const fresh=await activity(pool,meta,window,{apply,revision});results.push({accountId,edge:'activities',...fresh});if(['failed','rate_limited','busy'].includes(fresh.status))continue;
  let stop=false;
  if(apply){const pending=(await pool.query("SELECT spec FROM mw_archive_tasks WHERE platform='meta' AND account_id=$1 AND kind IN ('fb_activity_history','fb_config_campaigns','fb_config_adsets','fb_config_ads','fb_config_adcreatives') AND status IN ('history_pending','history_failed') ORDER BY CASE WHEN status='history_failed' THEN 0 WHEN kind='fb_activity_history' THEN 1 ELSE 2 END,updated_at,id LIMIT 2",[accountId])).rows;
   for(const {spec} of pending){if(spec.edge==='activities'&&spec.revision===revision&&spec.since===window.since&&spec.until===window.until)continue;const fn=spec.edge==='activities'?activity:config,r=await fn(pool,meta,{accountId,since:spec.since,until:spec.until,maxPages:5},{apply,revision:spec.revision,edge:spec.edge});results.push({accountId,resumed:true,edge:spec.edge,...r});if(['failed','rate_limited','busy','pending'].includes(r.status)){stop=true;break;}}
  }
  if(stop)continue;
  for(const edge of ['campaigns','adsets','ads','adcreatives']){const r=await config(pool,meta,window,{apply,revision,edge});results.push({accountId,edge,...r});if(['failed','rate_limited','busy'].includes(r.status))break;}
 }catch{results.push({accountId,status:'failed',reason:'采集异常，停止本账户并保留已存分页；其他账户继续，具体缺口见归档失败记录',platformWrites:false});}
 }
 return results;
}
