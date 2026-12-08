export const number=v=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:2}):'—';
export const money=v=>Number.isFinite(v)?'$'+v.toFixed(2):'—';
export const cpa=m=>Number.isFinite(m?.spend)&&Number.isFinite(m?.purchases)&&m.purchases>0?m.spend/m.purchases:null;
