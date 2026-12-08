// Report evidence boundaries. Configuration association never establishes historical performance.
export function associationReason(e){
 const date=e.nativeDate,period=e.period;let status,reason;
 if(!e.hasNative){
  status=e.hasHistorical?'historical_only':e.hasOtherConfig?'configuration_other_snapshot':'current_config_unavailable';
  const evidence=e.hasHistorical?`广告区间${period}已有同日历史词关联；`:e.hasOtherConfig?'来源配置快照存在确认词关联，具体日期见每条词；':`广告区间${period}未取得该MSKU的可靠词关联；`;
  reason=evidence+'当前完整商品配置权限待补，且紫鸟无此店入口，不能据此确定当前投放。';
 }else if(e.hasExactProduct){
  status=e.hasConfiguredTerms?'configuration_verified':'product_without_exported_terms';
  reason=e.hasConfiguredTerms?`${date}紫鸟配置导出中有该MSKU的商品广告及同组投放词／商品定向；配置关联不等于当前启用、实际曝光或SKU独占业绩。`:`${date}紫鸟配置导出中有该MSKU商品广告，但对应组未见导出范围内的投放词／定向；需核查空组及被过滤的归档投放。`;
 }else if(e.hasOtherSkuSameAsin){
  status='other_msku_only';reason=`${date}紫鸟配置导出只见同ASIN的其它MSKU，不能把它们的投放词确认为本MSKU；需核对报价及FBA／FBM身份。`;
 }else{
  status=e.hasHistorical?'historical_only':e.hasOtherConfig?'configuration_other_snapshot':'no_product_in_export';
  reason=e.hasHistorical?`广告区间${period}有历史词关联，但${date}紫鸟SP配置导出未见该MSKU的商品广告；不当作当前投放。`:e.hasOtherConfig?`其它配置快照存在确认词关联，具体日期见每条词；${date}紫鸟SP配置导出未见该MSKU的商品广告，不能当作该日当前投放。`:`${date}紫鸟SP配置导出未见该MSKU的商品广告；本期历史报表也未建立可靠词关联，不等于历史从未投放。`;
 }
 if(e.asinCandidate)reason+=' SB等来源另有ASIN级候选，未提供可确认的MSKU，FBA／FBM归属仍待补。';
 return {status,reason,sourceDate:date||period};
}
