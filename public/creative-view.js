// Pure view rules: history is never rewritten by sorting or filtering.
export function latestFirst(records){return [...records].sort((a,b)=>String(b.recordDate||'').localeCompare(String(a.recordDate||''))||String(b.createdAt||'').localeCompare(String(a.createdAt||''))||String(b.recordKey||'').localeCompare(String(a.recordKey||'')));}
export function tableRows(rows,{campaign='',status='all',sort='default',metrics=new Map()}={}){
 const result=rows.filter(r=>(!campaign||r.campaignId===campaign)&&(status==='all'||(r.effectiveStatus||r.status)===status));
 if(sort!=='default')result.sort((a,b)=>{if(sort==='name')return String(a.name).localeCompare(String(b.name));const av=metrics.get(a.id)?.[sort],bv=metrics.get(b.id)?.[sort];const valid=v=>typeof v==='number'&&Number.isFinite(v);return valid(av)&&valid(bv)?bv-av:valid(av)?-1:valid(bv)?1:0;});
 return result;
}
export function tablePage(rows,page,size=25){const pages=Math.max(1,Math.ceil(rows.length/size)),current=Math.min(Math.max(1,page),pages);return {rows:rows.slice((current-1)*size,current*size),page:current,pages,total:rows.length};}
