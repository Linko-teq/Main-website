export const bars = [{name:'10M',area:100,diameter:11.3},{name:'15M',area:200,diameter:16},{name:'20M',area:300,diameter:19.5},{name:'25M',area:500,diameter:25.2},{name:'30M',area:700,diameter:29.9},{name:'35M',area:1000,diameter:35.7}] as const;
export type Edition='CSA A23.3-19'|'CSA A23.3-24';
export type Action={id:string;V:number;H:number;e:number;eh:number};
export type Layer={width:number;cover:number;clear:number;minArea:number;available:number[];required:number};
export type CanadianLedgeInput={edition:Edition;fc:number;fy:number;phiC24?:number;phiS24?:number;projection:number;length:number;h:number;padWidth:number;padLength:number;a:number;y:number;d:number;z:number;strutArea:number;nodeArea:number;bearingFactor:number;strutFactor:number;nodeFactor:number;shearArea:number;punchingPerimeter:number;shearDesignStress:number;punchingDesignStress:number;torsionCapacity:number;tie:Layer;hanger:Layer;actions:Action[];evidence:string};
const finite=(...v:number[])=>v.every(Number.isFinite);
export function selectCanadianBars(required:number,l:Layer){
 if(!finite(required,l.width,l.cover,l.clear,l.minArea,l.required,...l.available)||required<0||l.width<=0||l.cover<0||l.clear<=0||l.minArea<0||l.required<=0||l.available.length!==2||l.available.some(v=>v<0))throw Error('Invalid reinforcement layer or anchorage data.');
 const area=Math.max(required,l.minArea),anchorage=l.available.map(v=>({available:v,required:l.required,adequate:v>=l.required}));
 const choices=bars.flatMap(b=>{const count=Math.max(1,Math.ceil(area/b.area)),occupied=count*b.diameter+(count-1)*l.clear+2*l.cover;return count<=20&&occupied<=l.width?[{...b,count,totalArea:count*b.area,occupied}]:[];}).sort((a,b)=>a.totalArea-b.totalArea||a.count-b.count||a.diameter-b.diameter);
 return {required:area,anchorage,areaCandidate:choices[0]??null,anchorageScreen:anchorage.every(v=>v.adequate),options:choices};
}
export function canadianLedge(i:CanadianLedgeInput){
 const {fc,fy,edition,projection:p,length:L,h,padWidth:w,padLength:l,a,y,d,z}=i;
 if(!['CSA A23.3-19','CSA A23.3-24'].includes(edition)||!finite(fc,fy,p,L,h,w,l,a,y,d,z,i.strutArea,i.nodeArea,i.bearingFactor,i.strutFactor,i.nodeFactor,i.shearArea,i.punchingPerimeter,i.shearDesignStress,i.punchingDesignStress,i.torsionCapacity)||fc<20||fc>60||fy!==400||Math.min(p,L,h,w,l,a,d,z,i.strutArea,i.nodeArea,i.bearingFactor,i.strutFactor,i.nodeFactor,i.shearArea,i.punchingPerimeter,i.shearDesignStress,i.punchingDesignStress,i.torsionCapacity)<=0||d>=h||z>d||a-w/2<0||a+w/2>p||y-l/2<0||y+l/2>L||i.shearArea>L*d||Math.max(i.bearingFactor,i.strutFactor,i.nodeFactor)>1||!i.evidence.trim())throw Error('Invalid geometry, material range, or missing independent Canadian design basis.');
 const phiC=edition==='CSA A23.3-19'?.65:i.phiC24,phiS=edition==='CSA A23.3-19'?.85:i.phiS24;
 if(phiC===undefined||phiS===undefined||!finite(phiC,phiS)||Math.min(phiC,phiS)<=0||Math.max(phiC,phiS)>1)throw Error('2024 factors must be independently established; no 2019 fallback.');
 if(!i.actions.length||i.actions.length>50||new Set(i.actions.map(v=>v.id)).size!==i.actions.length||i.actions.some(v=>!v.id.trim()||!finite(v.V,v.H,v.e,v.eh)||v.V<0||v.H<0))throw Error('Supply 1–50 distinct simultaneous downward/outward load combinations.');
 const designSteel=phiS*fy,capacity={bearing:phiC*fc*i.bearingFactor*w*l/1000,strut:phiC*fc*i.strutFactor*i.strutArea/1000,node:phiC*fc*i.nodeFactor*i.nodeArea/1000,shear:i.shearDesignStress*i.shearArea/1000,punching:i.punchingDesignStress*i.punchingPerimeter*d/1000,torsion:i.torsionCapacity};
 const cases=i.actions.map(v=>({id:v.id,V:v.V,H:v.H,M:v.V*a/1000,T:(v.V*v.e+v.H*v.eh)/1000,tie:v.V*a/z+v.H,hanger:v.V,strut:v.V*Math.hypot(1,a/z),pressure:v.V*1000/(w*l)}));
 const governing=(f:(c:typeof cases[number])=>number)=>cases.reduce((a,b)=>f(a)>=f(b)?a:b);
 const check=(name:keyof typeof capacity,f:(c:typeof cases[number])=>number)=>{const c=governing(f);return {name,id:c.id,demand:f(c),capacity:capacity[name],ratio:f(c)/capacity[name]};};
 const checks=[check('bearing',c=>c.V),check('strut',c=>c.strut),check('node',c=>c.strut),check('shear',c=>c.V),check('punching',c=>c.V),check('torsion',c=>Math.abs(c.T))];
 const tc=governing(c=>c.tie),hc=governing(c=>c.hanger),tie=selectCanadianBars(tc.tie*1000/designSteel,i.tie),hanger=selectCanadianBars(hc.hanger*1000/designSteel,i.hanger);
 if(!finite(designSteel,...Object.values(capacity),...cases.flatMap(c=>[c.M,c.T,c.tie,c.hanger,c.strut,c.pressure]),...checks.map(c=>c.ratio)))throw Error('Nonfinite result.');
 return {edition,source:edition==='CSA A23.3-19'?'INTERNAL_2019_CANDIDATE':'EXTERNAL_2024_FACTORS',status:'NOT_VERIFIED_CODE_TEXT' as const,phiC,phiS,designSteel,theta:Math.atan2(z,a)*180/Math.PI,cases,checks,tie:{...tie,loadId:tc.id},hanger:{...hanger,loadId:hc.id}};
}
