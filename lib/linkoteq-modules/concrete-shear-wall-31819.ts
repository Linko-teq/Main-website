export type WallInput={lw:number;hw:number;t:number;fc:number;fy:number;dh:number;sh:number;dv:number;sv:number;Vu:number;Nu:number};
export const wallDefault:WallInput={lw:4000,hw:3500,t:250,fc:25,fy:420,dh:12,sh:200,dv:12,sv:150,Vu:1200,Nu:0};
export function wall31819(i:WallInput){
 const {lw,hw,t,fc,fy,dh,sh,dv,sv,Vu,Nu}=i;
 if(!Object.values(i).every(Number.isFinite)||[lw,hw,t,fc,fy,dh,sh,dv,sv].some(v=>v<=0)||fc<17||fc>69||fy<275||fy>420||sh<=dh||sv<=dv||2*(dh+dv)>=t||Vu<0)throw Error('Invalid geometry, mesh or material; fc 17–69 MPa, fy 275–420 MPa, nonnegative shear.');
 const A=lw*t,aspect=hw/lw,rhoH=2*Math.PI*dh*dh/4/(t*sh),rhoV=2*Math.PI*dv*dv/4/(t*sv);
 const alpha=Nu<0?Math.max(0,.17*(1+Nu*1000/(3.45*A))):Math.max(.17,Math.min(.25,.25-.16*(aspect-1.5)));
 const Vc=alpha*Math.sqrt(fc)*A/1000,Vs=rhoH*fy*A/1000,Vmax=.66*Math.sqrt(fc)*A/1000,phiV=.75*Math.min(Vc+Vs,Vmax),phiMax=.75*Vmax;
 const rhoReq=Math.max(.0025,(Vu/.75-Vc)*1000/(fy*A)),rhoVmin=Math.max(.0025,Math.min(rhoReq,.0025+.5*(2.5-Math.max(.5,Math.min(2.5,aspect)))*(rhoH-.0025)));
 const base=Math.min(3*t,450),shMax=Vu>.75*Vc?Math.min(base,lw/5):base,svMax=Vu>.75*Vc?Math.min(base,lw/3):base;
 const r={A,aspect,alpha,rhoH,rhoV,Vc,Vs,phiV,phiMax,rhoReq,rhoVmin,shMax,svMax,shearRatio:Vu/phiV,capRatio:Vu/phiMax,hRatio:rhoReq/rhoH,vRatio:rhoVmin/rhoV,hSpacingRatio:sh/shMax,vSpacingRatio:sv/svMax};
 if(!Object.values(r).every(Number.isFinite)||phiV<=0)throw Error('Invalid numerical result.');return r;
}

/** Independent candidate extension. Licensed ACI 318-19 applicability and external benchmarks pending. */
export type WallDesignInput={Mu:number;cover:number;endArea:number;endCentroid:number;maxEndArea:number;seismic:boolean;boundaryMethod:"stress"|"displacement";drift:number;clearHeight:number;seismicShear:number;providedBoundaryLength:number;outMu:number;outVu:number;outNu:number;outLength:number;outK:number;outSustained:number;outExternal:boolean;outBraced:boolean};
export const wallDesignDefault:WallDesignInput={Mu:3000,cover:40,endArea:2000,endCentroid:150,maxEndArea:10000,seismic:false,boundaryMethod:"stress",drift:.01,clearHeight:3500,seismicShear:1200,providedBoundaryLength:400,outMu:30,outVu:20,outNu:100,outLength:3500,outK:1,outSustained:.5,outExternal:true,outBraced:true};
type Layer={z:number;area:number};
function flexSection(B:number,H:number,fc:number,fy:number,layers:Layer[],N:number,M:number){
 const Ag=B*H,Ast=layers.reduce((s,b)=>s+b.area,0),Es=200000,beta1=Math.max(.65,.85-.05*Math.max(0,(fc/.006894757293168-4000)/1000)),Pmax=.8*.65*(.85*fc*(Ag-Ast)+fy*Ast)/1000,Pmin=-.9*fy*Ast/1000;
 if(Ast<=0||Ast>=Ag*.08||layers.some(b=>b.z<=0||b.z>=H||b.area<=0))throw Error("Section reinforcement outside numerical scope.");
 const state=(c:number)=>{
  const a=Math.min(H,beta1*c);let P=.85*fc*B*a,Mn=P*(H-a)/2,et=0;
  for(const b of layers){const eps=.003*(c-b.z)/c,fs=Math.max(-fy,Math.min(fy,Es*eps)),F=b.area*(fs-(b.z<=a?.85*fc:0));P+=F;Mn+=F*(H/2-b.z);et=Math.max(et,-eps);}
  const phi=.65+.25*Math.max(0,Math.min(1,(et-fy/Es)/.003));return {c,phi,Pn:P/1000,Mn:Mn/1e6,P:phi*P/1000,M:phi*Mn/1e6};
 };
 type S=ReturnType<typeof state>;
 // Include both sides of material transition depths to avoid missing nearby equilibrium roots.
 const events=[H/beta1,...layers.flatMap(b=>[b.z/beta1,b.z/(1+fy/(Es*.003)),b.z/(1-fy/(Es*.003))]),Math.max(...layers.map(b=>b.z))/(2+fy/(Es*.003))];
 const depths=[...Array.from({length:601},(_,k)=>H*10**(-5+10*k/600)),...events.flatMap(c=>[c*(1-1e-11),c,c*(1+1e-11)])].sort((a,b)=>a-b);
 const samples=depths.map(state);
 const at=(nominal:boolean)=>{
  let best:S|null=null;
  const key=nominal?"Pn":"P",moment=nominal?"Mn":"M";
  for(let j=1;j<samples.length;j++){
   let p=samples[j-1],q=samples[j];if((p[key]-N)*(q[key]-N)>0)continue;
   for(let k=0;k<32;k++){const m=state((p.c+q.c)/2);if((p[key]-N)*(m[key]-N)>0)p=m;else q=m;}
   const u=p[key]===q[key]?0:Math.max(0,Math.min(1,(N-p[key])/(q[key]-p[key])));
   const s={c:p.c+u*(q.c-p.c),phi:p.phi+u*(q.phi-p.phi),Pn:p.Pn+u*(q.Pn-p.Pn),Mn:p.Mn+u*(q.Mn-p.Mn),P:p.P+u*(q.P-p.P),M:p.M+u*(q.M-p.M)};
   if(!best||s[moment]>best[moment])best=s;
  }
  return best;
 };
 const status=N>Pmax||N<Pmin?"axial-outside-preview": "section-preview";
 const strength=status==="section-preview"?at(false):null,nominal=status==="section-preview"?at(true):null;
 const capacity=strength?Math.max(0,strength.M):null,ratio=capacity!==null&&capacity>0?M/capacity:null;
 return {Ag,Ast,beta1,Pmax,Pmin,capacity,ratio,c:strength?.c??null,cNominal:nominal?.c??null,phi:strength?.phi??null,status:status==="axial-outside-preview"?status:strength?status:"section-unresolved",state};
}
export function wallDesign31819(i:WallInput,d:WallDesignInput){
 const shear=wall31819(i);
 if(![d.Mu,d.cover,d.endArea,d.endCentroid,d.maxEndArea,d.drift,d.clearHeight,d.seismicShear,d.providedBoundaryLength,d.outMu,d.outVu,d.outNu,d.outLength,d.outK,d.outSustained].every(Number.isFinite)||[d.Mu,d.endArea,d.maxEndArea,d.drift,d.seismicShear,d.providedBoundaryLength,d.outMu,d.outVu].some(v=>v<0)||d.cover<=0||d.endCentroid<=0||d.clearHeight<=0||d.outLength<=0||d.outK<=0||d.outSustained<0||d.outSustained>1||d.maxEndArea<d.endArea||typeof d.seismic!=="boolean"||typeof d.outExternal!=="boolean"||typeof d.outBraced!=="boolean"||!["stress","displacement"].includes(d.boundaryMethod))throw Error("Invalid extended wall inputs.");
 const {lw,hw,t,fc,fy,dv,sv,dh,Nu}=i,edge=d.cover+dh+dv/2,barArea=Math.PI*dv**2/4;
 if(2*edge>=Math.min(t,lw)||d.endCentroid<edge||d.endCentroid>=lw/2||d.providedBoundaryLength>lw/2)throw Error("Vertical mesh or end reinforcement centroid does not fit.");
 const n=Math.ceil((lw-2*edge)/sv)+1;
 if(n<2||n>300||(lw-2*edge)/(n-1)<=dv)throw Error("In-plane layout requires 2–300 non-overlapping vertical bars per curtain.");
 const mesh=Array.from({length:n},(_,k)=>({z:edge+k*(lw-2*edge)/(n-1),area:2*barArea}));
 if((2*n*barArea+2*d.maxEndArea)>=.08*lw*t)throw Error("Maximum trial end reinforcement exceeds numerical section steel limit (8%, not detailing approval).");
 const solve=(A:number)=>flexSection(t,lw,fc,fy,A===0?mesh:[...mesh,{z:d.endCentroid,area:A},{z:lw-d.endCentroid,area:A}],Nu,d.Mu);
 const flex=solve(d.endArea),base=solve(0);
 let requiredEndArea:number|null=null;
 const adequate=(r:ReturnType<typeof solve>)=>r.capacity!==null&&r.capacity>=d.Mu;
 if(adequate(base))requiredEndArea=0;
 else if(d.maxEndArea>0&&adequate(solve(d.maxEndArea))){
  let lo=0,hi=d.maxEndArea;
  for(let k=0;k<24;k++){const mid=(lo+hi)/2;if(adequate(solve(mid)))hi=mid;else lo=mid;}
  requiredEndArea=hi;
 }
 const stress=Nu*1000/(lw*t)+d.Mu*1e6/(t*lw**2/6),oppositeStress=Nu*1000/(lw*t)-d.Mu*1e6/(t*lw**2/6);
 const c=flex.c!==null&&flex.cNominal!==null?Math.max(flex.c,flex.cNominal):null,driftUsed=Math.max(.005,d.drift),cLimit=lw/(600*1.5*driftUsed);
 const displacementEligible=hw/lw>=2; // geometry prerequisite only; critical-section and displacement applicability also need review
 const stressTrigger=stress>.2*fc,oppositeStressTrigger=oppositeStress>.2*fc;
 const displacementTrigger=c===null||!displacementEligible?null:c>=cLimit;
 const trigger=d.boundaryMethod==="stress"?stressTrigger:displacementTrigger;
 const boundaryLength=trigger&&c!==null?Math.max(c-.1*lw,c/2):null;
 const verticalExtent=trigger&&d.boundaryMethod==="displacement"&&displacementEligible&&d.seismicShear>0?Math.max(lw,d.Mu*1000/(4*d.seismicShear)):null;
 const minThickness=trigger?Math.max(d.clearHeight/16,c!==null&&c/lw>=.375&&displacementEligible?300:0):null;
 const seismicAlpha=Math.max(.17,Math.min(.25,.25-.16*(hw/lw-1.5)));
 const seismicCap=.75*.66*Math.sqrt(fc)*lw*t/1000;
 const seismicResistance=Nu<0?null:Math.min(seismicCap,.75*(seismicAlpha*Math.sqrt(fc)+shear.rhoH*fy)*lw*t/1000);
 const boundary={enabled:d.seismic,method:d.boundaryMethod,stress,oppositeStress,stressLimit:.2*fc,discontinueStress:.15*fc,stressTrigger,oppositeStressTrigger,c,cLimit,driftUsed,displacementEligible,displacementTrigger,trigger:d.seismic?trigger:null,boundaryLength:d.seismic?boundaryLength:null,providedBoundaryLength:d.providedBoundaryLength,boundaryLengthRatio:d.seismic&&boundaryLength!==null&&d.providedBoundaryLength>0?boundaryLength/d.providedBoundaryLength:null,verticalExtent:d.seismic?verticalExtent:null,minThickness:d.seismic?minThickness:null,thicknessRatio:d.seismic&&minThickness!==null?minThickness/t:null,seismicResistance:d.seismic?seismicResistance:null,seismicShearRatio:d.seismic&&seismicResistance!==null?d.seismicShear/seismicResistance:null};
 const stripWidth=1000,stripArea=barArea*stripWidth/sv,stripLayers=[{z:edge,area:stripArea},{z:t-edge,area:stripArea}],Ig=stripWidth*t**3/12,radius=Math.sqrt(Ig/(stripWidth*t)),slenderness=d.outK*d.outLength/radius;
 const Ec=4700*Math.sqrt(fc),EI=.4*Ec*Ig/(1+d.outSustained),Pc=Math.PI**2*EI/(d.outK*d.outLength)**2/1000,denom=1-Math.max(0,d.outNu)/(.75*Pc);
 if(![Pc,slenderness,EI].every(Number.isFinite)||Pc<=0)throw Error("Out-of-plane stiffness outside numerical scope.");
 const delta=d.outExternal?null:denom>0&&d.outBraced?Math.max(1,1/denom):null;
 const minMoment=Math.max(0,d.outNu)*(15+.03*t)/1000;
 const moment=d.outExternal?d.outMu:delta!==null&&delta<=1.4?delta*Math.max(d.outMu,minMoment):null;
 const outSection=flexSection(stripWidth,t,fc,fy,stripLayers,d.outNu,moment??0);
 // Candidate one-way out-of-plane shear, no transverse shear reinforcement credited. Verify 22.5.5.1 and wall applicability.
 const effectiveDepth=t-edge,rho=stripArea/(stripWidth*effectiveDepth),sizeFactor=Math.min(1,Math.sqrt(2/(1+.004*effectiveDepth))),axialStressTerm=Math.min(.05*fc,d.outNu*1000/(6*stripWidth*t)),Vc=Math.max(0,Math.min(.42*Math.sqrt(fc),.66*sizeFactor*Math.cbrt(rho)*Math.sqrt(fc)+axialStressTerm))*stripWidth*effectiveDepth/1000,shearResistance=.75*Vc,shearRatio=shearResistance>0?d.outVu/shearResistance:null;
 const out={effectiveDepth,rho,sizeFactor,axialStressTerm,Vc,shearResistance,shearRatio,stripWidth,stripArea,radius,slenderness,Ec,EI,Pc,delta,minMoment,moment,section:outSection,ratio:moment!==null?outSection.ratio:null,status:moment===null?"second-order-unresolved":outSection.status};
 return {shear,flex,meshBarsPerFace:n,actualSpacing:(lw-2*edge)/(n-1),requiredEndArea,boundary,out};
}
