// Validate the complete derived manifest before any archive or database write.
export function validateManifest(m){
 const date=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
 if(!date(m.since)||!date(m.until)||m.since>m.until||!Array.isArray(m.groups)||!m.groups.length||!Number.isSafeInteger(m.rowCount)||m.rowCount<1||!Array.isArray(m.columns)||!m.columns.length||new Set(m.columns).size!==m.columns.length||!Number.isFinite(Date.parse(m.capturedAt)))throw Error('manifest_invalid');
 const seen=new Set();let n=0;
 for(const g of m.groups){
  if(!date(g.date)||g.date<m.since||g.date>m.until||seen.has(g.date)||!Array.isArray(g.rows)||!g.rows.length)throw Error('manifest_groups_invalid');seen.add(g.date);
  for(const r of g.rows)if(!r||typeof r!=='object'||Array.isArray(r)||r['日期']!==g.date||r['店铺名称']!==m.shop||m.columns.some(k=>!Object.hasOwn(r,k)))throw Error('manifest_row_invalid');
  n+=g.rows.length;
 }
 if(n!==m.rowCount)throw Error('manifest_row_count_invalid');
 return{dates:seen.size,rows:n};
}
