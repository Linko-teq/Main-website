export type ReinforcementInput={b:number;h:number;bf:number;hf:number;shape:'rect'|'tee';fc:number;fy:number;cover:number;stirrup:number;agg:number;gap:number;db:number;Ab:number;n1:number;n2:number;topDb:number;topAb:number;nt:number;Mu:number};
export const reinforcementDefault:ReinforcementInput={b:300,h:600,bf:900,hf:100,shape:'rect',fc:28,fy:420,cover:40,stirrup:10,agg:20,gap:30,db:25,Ab:490,n1:3,n2:0,topDb:20,topAb:314,nt:0,Mu:180};
const psi=.006894757293168,Es=29000000*psi;
function validate(i:ReinforcementInput){const {b,h,bf,hf,shape,fc,fy,cover,stirrup,agg,gap,db,Ab,nt,topDb,topAb,Mu}=i;
 if(!['rect','tee'].includes(shape)||![b,h,fc,fy,cover,stirrup,agg,gap,db,Ab,Mu].every(Number.isFinite)||Math.min(b,h,fy,cover,agg,db,Ab)<=0||stirrup<0||gap<0||Mu<0||fc<17||fc>69||fy>550||cover+stirrup>=Math.min(b,h)/2||Ab<.75*Math.PI*db**2/4||Ab>1.1*Math.PI*db**2/4||(shape==='tee'&&(![bf,hf].every(Number.isFinite)||bf<b||hf<=0||hf>=h))||!Number.isInteger(nt)||nt<0||nt===1||nt>30||(nt>0&&(![topDb,topAb].every(Number.isFinite)||topDb<=0||topAb<.75*Math.PI*topDb**2/4||topAb>1.1*Math.PI*topDb**2/4)))throw Error('Invalid geometry or outside normal-weight ACI preview range.');
}
export function reinforcementCheck(i:ReinforcementInput){validate(i);const {b,h,bf,hf,shape,fc,fy,cover,stirrup,agg,gap,db,Ab,n1,n2,nt,topDb,topAb,Mu}=i;
 if(!Number.isInteger(n1)||n1<2||n1>30||!Number.isInteger(n2)||n2<0||n2===1||n2>n1||(n2>0&&(n1-1)%(n2-1)!==0))throw Error('Use 2–30 bottom bars; second layer must be an evenly spaced subset aligned above bottom bars.');
 const z=cover+stirrup,width=b-2*z,minimum=(diam:number)=>Math.max(25.4,diam,4*agg/3),rows=[{kind:'bottom',n:n1,db,Ab,y:h-z-db/2}];
 if(n2)rows.push({kind:'second',n:n2,db,Ab,y:h-z-1.5*db-gap});
 if(nt)rows.push({kind:'top',n:nt,db:topDb,Ab:topAb,y:z+topDb/2});
 const layout=rows.map(r=>({...r,area:r.n*r.Ab,clear:(width-r.n*r.db)/(r.n-1),minClear:minimum(r.db)}));
 if(layout.some(r=>r.clear<0||r.y-r.db/2<z||r.y+r.db/2>h-z))throw Error('Bars do not fit section.');
 const verticalClear=nt?layout[n2?1:0].y-db/2-(layout[layout.length-1].y+topDb/2):null;
 if(verticalClear!==null&&verticalClear<0)throw Error('Top and bottom bars overlap.');
 const spacingOK=layout.every(r=>r.clear>=r.minClear)&&(n2===0||gap>=25.4)&&(verticalClear===null||verticalClear>=25.4);
 const beta=Math.max(.65,.85-.05*Math.max(0,fc/psi-4000)/1000),B=shape==='tee'?bf:b,t=shape==='tee'?hf:0;
 const at=(c:number)=>{const a=Math.min(beta*c,h),af=B*Math.min(a,t),aw=b*Math.max(0,a-t),Cc=.85*fc*(af+aw),Mc=.85*fc*(af*Math.min(a,t)/2+aw*(t+Math.max(0,a-t)/2));const steel=layout.map(r=>{const strain=.003*(c-r.y)/c,stress=Math.max(-fy,Math.min(fy,Es*strain)),force=r.area*(stress-(r.y<=a?.85*fc:0));return {...r,strain,stress,force};});return {a,Cc,Mc,steel,N:Cc+steel.reduce((s,r)=>s+r.force,0)};};
 let lo=h*1e-12,hi=h;for(let k=0;k<100;k++){const c=(lo+hi)/2;if(at(c).N>0)hi=c;else lo=c;}const c=(lo+hi)/2,r=at(c),As=(n1+n2)*Ab,d=(layout[0].y*n1+(n2?layout[1].y*n2:0))/(n1+n2),epsT=.003*(layout[0].y-c)/c,ey=fy/Es;
 if(Math.abs(r.N)>1e-7*Math.max(1,r.Cc,As*fy)||r.steel.some(s=>s.kind==='top'?s.strain<=0:s.strain>=0)||epsT<ey+.003)throw Error('Outside tension-controlled scope or unresolved compression-block transition; revise section.');
 const Mn=-(r.Mc+r.steel.reduce((s,v)=>s+v.force*v.y,0))/1e6,phiMn=.9*Mn,AsMin=Math.max(3*Math.sqrt(fc/psi),200)*psi*b*d/fy;
 if(![Mn,phiMn,AsMin,c,epsT,d].every(Number.isFinite)||phiMn<=0)throw Error('Invalid flexural resistance.');
 return {layout:r.steel,beta,c,a:r.a,d,As,AsMin,epsT,Mn,phiMn,ratio:Mu/phiMn,spacingOK,minimumOK:As>=AsMin,verticalClear,forceResidual:r.N};
}
// Single-layer required area at fixed depth; no compression steel. Nonlinear T block supported.
export function referenceArea(i:ReinforcementInput){validate(i);const d=i.h-i.cover-i.stirrup-i.db/2,beta=Math.max(.65,.85-.05*Math.max(0,i.fc/psi-4000)/1000),cmax=.003*d/(.003+i.fy/Es+.003),amax=beta*cmax,B=i.shape==='tee'?i.bf:i.b,t=i.shape==='tee'?i.hf:0;
 if(!Number.isFinite(d)||d<=0)throw Error('Invalid reference effective depth.');
 const at=(a:number)=>{const af=B*Math.min(a,t),aw=i.b*Math.max(0,a-t),A=af+aw,C=.85*i.fc*A,M=.9*.85*i.fc*(af*(d-Math.min(a,t)/2)+aw*(d-t-Math.max(0,a-t)/2))/1e6;return {As:C/i.fy,M};};
 const max=at(amax),min=Math.max(3*Math.sqrt(i.fc/psi),200)*psi*i.b*d/i.fy;if(i.Mu>max.M||min>max.As)return {required:null,min,max:max.As};let lo=0,hi=amax;for(let k=0;k<80;k++){const a=(lo+hi)/2;if(at(a).M<i.Mu)lo=a;else hi=a;}return {required:Math.max(min,at((lo+hi)/2).As),min,max:max.As};
}
export type BarOption={db:number;Ab:number};
export function reinforcementDesign(i:ReinforcementInput,options:BarOption[],twoLayers:boolean){validate(i);if(!options.length||options.length>12||typeof twoLayers!=='boolean')throw Error('Use 1–12 verified bar sizes.');const candidates:({input:ReinforcementInput}&ReturnType<typeof reinforcementCheck>)[]=[];let examined=0;
 for(const opt of options){validate({...i,...opt});const clear=Math.max(25.4,opt.db,4*i.agg/3),max=Math.min(30,Math.floor((i.b-2*(i.cover+i.stirrup)+clear)/(opt.db+clear)));for(let n1=2;n1<=max;n1++){for(const n2 of [0,...(twoLayers?Array.from({length:n1-1},(_,k)=>k+2):[])]){const input={...i,...opt,n1,n2};examined++;try{const r=reinforcementCheck(input);if(r.spacingOK&&r.minimumOK&&r.ratio<=1)candidates.push({input,...r});}catch{/* rejected outside geometry or tension-controlled scope */}}}}
 candidates.sort((a,b)=>a.As-b.As||a.input.n2-b.input.n2||a.input.n1+a.input.n2-b.input.n1-b.input.n2||a.ratio-b.ratio);return {examined,candidates:candidates.slice(0,12),eligible:candidates.length};
}
