// Official Lingxing read-only API inventory and scoped browser exports.
export const DATASETS=Object.freeze([
  {
    "key": "SPcampaign",
    "label": "SP广告活动报表",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/spCampaignReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spCampaignReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": true
  },
  {
    "key": "campaignPlacementReports",
    "label": "SP广告位报告",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/campaignPlacementReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/campaignPlacementReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spAdGroupReports",
    "label": "SP广告组报表",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/spAdGroupReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spAdGroupReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "SP",
    "label": "SP广告商品报表",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/spProductAdReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spProductAdReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": true
  },
  {
    "key": "spKeywordReports",
    "label": "SP关键词报表",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/spKeywordReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spKeywordReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spTargetReports",
    "label": "SP商品定位报表",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/spTargetReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spTargetReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "asinReports",
    "label": "SP已购买商品报表",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/asinReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/asinReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "queryWordReports",
    "label": "SP用户搜索词报表",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/queryWordReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/queryWordReports/",
    "params": {
      "target_type": "keyword"
    },
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "queryWordReports_target",
    "label": "SP用户搜索词报表 · 商品投放",
    "family": "SP",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/queryWordReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/queryWordReports/",
    "params": {
      "target_type": "target"
    },
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "SBcampaign",
    "label": "SB广告活动报表",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/hsaCampaignReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/hsaCampaignReports/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": true
  },
  {
    "key": "hsaCampaignPlacementReports",
    "label": "SB广告活动 - 广告位报告",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/hsaCampaignPlacementReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/hsaCampaignPlacementReports/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaAdGroupReports",
    "label": "SB广告组报表",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/hsaAdGroupReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/hsaAdGroupReports/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "listHsaTargetingReport",
    "label": "SB广告的投放报告",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/listHsaTargetingReport",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/listHsaTargetingReport/",
    "params": {
      "sponsored_type": "ALL",
      "target_type": "ALL"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaQueryWordReports",
    "label": "SB用户搜索词报表",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/hsaQueryWordReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/hsaQueryWordReports/",
    "params": {
      "target_type": "keyword"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaQueryWordReports_target",
    "label": "SB用户搜索词报表 · 商品投放",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/hsaQueryWordReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/hsaQueryWordReports/",
    "params": {
      "target_type": "target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaPurchasedAsinReports",
    "label": "SB广告归因于广告的购买报告",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/hsaPurchasedAsinReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/hsaPurchasedAsinReports/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "SB",
    "label": "SB广告创意报告",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/listHsaProductAdReport",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/listHsaProductAdReport/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": true
  },
  {
    "key": "listHsaKeywordPlacementReport",
    "label": "SB关键词 - 广告位报告",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/listHsaKeywordPlacementReport",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/listHsaKeywordPlacementReport/",
    "params": {
      "sponsored_type": "ALL",
      "target_type": "keyword"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "SDcampaign",
    "label": "SD广告活动报表",
    "family": "SD",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/sdCampaignReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdCampaignReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": true
  },
  {
    "key": "sdAdGroupReports",
    "label": "SD广告组报表",
    "family": "SD",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/sdAdGroupReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdAdGroupReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "SD",
    "label": "SD广告商品报表",
    "family": "SD",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/sdProductAdReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdProductAdReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": true
  },
  {
    "key": "sdTargetReports",
    "label": "SD商品定位报表",
    "family": "SD",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/sdTargetReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdTargetReports/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdAsinReports",
    "label": "SD已购买商品报表",
    "family": "SD",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/sdAsinReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdAsinReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdMatchTargetReports",
    "label": "SD匹配的目标报表",
    "family": "SD",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/sdMatchTargetReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdMatchTargetReports/",
    "params": {},
    "detail": true,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spCampaignHourData",
    "label": "SP广告活动小时数据",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spCampaignHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spCampaignHourData/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spAdPlacementHourData",
    "label": "SP广告位小时数据",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spAdPlacementHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spAdPlacementHourData/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spAdGroupHourData",
    "label": "SP广告组小时数据",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spAdGroupHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spAdGroupHourData/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spAdvertiseHourData",
    "label": "SP广告小时数据",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spAdvertiseHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spAdvertiseHourData/",
    "params": {
      "agg_dimension": "ad"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spTargetHourData",
    "label": "SP投放小时数据",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spTargetHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spTargetHourData/",
    "params": {
      "agg_dimension": "all_ad_target_placement"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sbCampaignHourData",
    "label": "SB广告活动小时数据",
    "family": "SB",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sbCampaignHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sbCampaignHourData/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sbAdGroupHourData",
    "label": "SB广告组小时数据",
    "family": "SB",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sbAdGroupHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sbAdGroupHourData/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sbTargetHourData",
    "label": "SB投放小时数据",
    "family": "SB",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sbTargetHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sbTargetHourData/",
    "params": {
      "agg_dimension": "target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sbAdPlacementHourData",
    "label": "SB广告位小时数据",
    "family": "SB",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sbAdPlacementHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sbAdPlacementHourData/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdCampaignHourData",
    "label": "SD广告活动小时数据",
    "family": "SD",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sdCampaignHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdCampaignHourData/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdAdGroupHourData",
    "label": "SD广告组小时数据",
    "family": "SD",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sdAdGroupHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdAdGroupHourData/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdAdvertiseHourData",
    "label": "SD广告小时数据",
    "family": "SD",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sdAdvertiseHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdAdvertiseHourData/",
    "params": {
      "agg_dimension": "ad"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdTargetHourData",
    "label": "SD投放小时数据",
    "family": "SD",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sdTargetHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdTargetHourData/",
    "params": {
      "agg_dimension": "target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sbDivideAsinReports",
    "label": "SB分摊",
    "family": "SB",
    "mode": "daily",
    "endpoint": "/pb/openapi/newad/sbDivideAsinReports",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/newadsbDivideAsinReports/",
    "params": {},
    "detail": false,
    "needsProfile": true,
    "existing": false
  },
  {
    "key": "portfolios",
    "label": "广告组合",
    "family": "ALL",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/portfolios",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/portfolios/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spCampaigns",
    "label": "SP广告活动",
    "family": "SP",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/spCampaigns",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/spCampaigns/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spAdGroups",
    "label": "SP广告组",
    "family": "SP",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/spAdGroups",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/spAdGroups/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spProductAds",
    "label": "SP广告商品",
    "family": "SP",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/spProductAds",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/spProductAds/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spKeywords",
    "label": "SP关键词",
    "family": "SP",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/spKeywords",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/spKeywords/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spTargets",
    "label": "SP商品定位",
    "family": "SP",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/spTargets",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/spTargets/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spNegativeTargetsOrKeywords",
    "label": "SP否定投放",
    "family": "SP",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/spNegativeTargetsOrKeywords",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/spNegativeTargetsOrKeywords/",
    "params": {
      "target_type": "keyword"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spNegativeTargetsOrKeywords_target",
    "label": "SP否定投放 · 商品投放",
    "family": "SP",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/spNegativeTargetsOrKeywords",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/spNegativeTargetsOrKeywords/",
    "params": {
      "target_type": "target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaCampaigns",
    "label": "SB广告活动",
    "family": "SB",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/hsaCampaigns",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/hsaCampaigns/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaAdGroups",
    "label": "SB广告组",
    "family": "SB",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/hsaAdGroups",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/hsaAdGroups/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sbTargeting",
    "label": "SB广告的投放",
    "family": "SB",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/sbTargeting",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/sbTargeting/",
    "params": {
      "ads_type": "ALL",
      "targeting_type": "ALL"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaProductAds",
    "label": "SB广告创意",
    "family": "SB",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/hsaProductAds",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/sbAdHasProductAds/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaNegativeKeywords",
    "label": "SB否定关键词",
    "family": "SB",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/hsaNegativeKeywords",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/hsaNegativeKeywords/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "hsaNegativeTargets",
    "label": "SB否定商品投放",
    "family": "SB",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/hsaNegativeTargets",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/hsaNegativeTargets/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdCampaigns",
    "label": "SD广告活动",
    "family": "SD",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/sdCampaigns",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/sdCampaigns/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdAdGroups",
    "label": "SD广告组",
    "family": "SD",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/sdAdGroups",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/sdAdGroups/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdProductAds",
    "label": "SD广告商品",
    "family": "SD",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/sdProductAds",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/sdProductAds/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdTargets",
    "label": "SD商品定位",
    "family": "SD",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/sdTargets",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/sdTargets/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdNegativeTargets",
    "label": "SD否定商品定位",
    "family": "SD",
    "mode": "config",
    "endpoint": "/pb/openapi/newad/sdNegativeTargets",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/baseData/sdNegativeTargets/",
    "params": {},
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "UI_storePerformance",
    "label": "店铺业绩 · 页面补齐",
    "family": "ALL",
    "mode": "browser",
    "endpoint": null,
    "doc": "https://ads.lingxing.com/amazon/store-performance",
    "params": {},
    "detail": false,
    "existing": false
  },
  {
    "key": "spAdvertiseHourData_ad_target",
    "label": "SP广告小时数据 · 广告与投放",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spAdvertiseHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spAdvertiseHourData/",
    "params": {
      "agg_dimension": "both_ad_target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spTargetHourData_target",
    "label": "SP投放小时数据 · 投放",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spTargetHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spTargetHourData/",
    "params": {
      "agg_dimension": "target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spTargetHourData_both_ad_target",
    "label": "SP投放小时数据 · 广告与投放",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spTargetHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spTargetHourData/",
    "params": {
      "agg_dimension": "both_ad_target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "spTargetHourData_both_target_placement",
    "label": "SP投放小时数据 · 投放与广告位",
    "family": "SP",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/spTargetHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/spTargetHourData/",
    "params": {
      "agg_dimension": "both_target_placement"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdAdvertiseHourData_ad_target",
    "label": "SD广告小时数据 · 广告与投放",
    "family": "SD",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sdAdvertiseHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdAdvertiseHourData/",
    "params": {
      "agg_dimension": "both_ad_target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "sdTargetHourData_ad_target",
    "label": "SD投放小时数据 · 广告与投放",
    "family": "SD",
    "mode": "hour",
    "endpoint": "/pb/openapi/newad/sdTargetHourData",
    "doc": "https://apidoc.lingxing.com/new/api-docs/newAd/report/sdTargetHourData/",
    "params": {
      "agg_dimension": "both_ad_target"
    },
    "detail": false,
    "needsProfile": false,
    "existing": false
  },
  {
    "key": "UI_campaignExport",
    "label": "活动日报 · 领星全部指标导出",
    "family": "ALL",
    "mode": "browser",
    "endpoint": null,
    "doc": "https://ads.lingxing.com/amazon/download-list",
    "params": {},
    "detail": false,
    "existing": false
  }
]);
