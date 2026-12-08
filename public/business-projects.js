// Business grouping is a display filter, never an advertising account boundary.
export const businessProjects=Object.freeze({
 demobrand:Object.freeze({id:'demobrand',name:'DemoBrand',title:'DemoBrand · 网站广告',domain:'shop.example.org',accountIds:['900000000000001'],platforms:['meta','google'],googleAccountId:'9000000001',hints:['shop.example.org']}),
 cr:Object.freeze({id:'cr',name:'CR · DemoStudio',title:'CR · 独立站广告',domain:'studio.example.org',accountIds:['900000000000129'],platforms:['meta'],hints:['studio.example.org','demostudio']})
});
export function businessProject(id='demobrand'){const p=Object.hasOwn(businessProjects,id)?businessProjects[id]:null;if(!p)throw Object.assign(new Error('独立站项目无效'),{status:400});return p;}
export function isBusinessDestination(value,id='demobrand'){const project=businessProject(id);try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password&&!u.searchParams.has('access_token')&&(u.hostname===project.domain||u.hostname.endsWith('.'+project.domain));}catch{return false;}}
