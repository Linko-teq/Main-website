// CSA A23.3:19 candidate. Material assumptions and all code applicability require licensed-text review.
export type WallCsaInput={lw:number;hw:number;t:number;fc:number;fy:number;dh:number;sh:number;dv:number;sv:number;cover:number;N:number;M:number;V:number;endArea:number;endCentroid:number;maxEndArea:number;beta:number;theta:number;seismic:boolean;ductility:"conventional"|"moderate"|"ductile";seismicV:number;curvature:number;seismicC:number;strainLimit:number;boundaryLength:number;boundaryThickness:number;requiredThickness:number;tieSpacing:number;requiredTieSpacing:number;tieArea:number;requiredTieArea:number;outN:number;outM:number;outV:number;outBeta:number;outL:number;outK:number;sustained:number;external:boolean;braced:boolean};
export const wallCsaDefault:WallCsaInput={lw:4000,hw:3500,t:250,fc:30,fy:400,dh:11.3,sh:200,dv:16,sv:200,cover:40,N:0,M:3000,V:1200,endArea:2000,endCentroid:150,maxEndArea:10000,beta:.18,theta:35,seismic:false,ductility:"ductile",seismicV:1200,curvature:0,seismicC:0,strainLimit:0,boundaryLength:400,boundaryThickness:250,requiredThickness:0,tieSpacing:100,requiredTieSpacing:0,tieArea:200,requiredTieArea:0,outN:100,outM:30,outV:20,outBeta:.18,outL:3500,outK:1,sustained:.5,external:true,braced:true};
type Layer={z:number;area:number};
export function csaWallSection(B:number,H:number,fc:number,fy:number,layers:Layer[],N:number,M:number){
 const Ag=B*H,Ast=layers.reduce((s,b)=>s+b.area,0),Es=200000,alpha1=Math.max(.67,.85-.0015*fc),beta1=Math.max(.67,.97-.0025*fc),phic=.65,phis=.85,ecu=.0035,stress=alpha1*phic*fc;
 const Pr0=(stress*(Ag-Ast)+phis*fy*Ast)/1000,Pmax=.8*Pr0,Pmin=-phis*fy*Ast/1000;
 if(![B,H,fc,fy,N,M,Ag,Ast].every(Number.isFinite)||B<=0||H<=0||fc<20||fc>60||fy!==400||M<0||Ast<=0||Ast>=.08*Ag||layers.some(b=>!Number.isFinite(b.z)||!Number.isFinite(b.area)||b.z<=0||b.z>=H||b.area<=0))throw Error("Section outside candidate numerical scope.");
 const state=(c:number)=>{
  if(!Number.isFinite(c)||c<=0)throw Error("Invalid neutral axis.");
  const a=Math.min(H,beta1*c);let P=stress*B*a,Mr=P*(H-a)/2;
  for(const b of layers){const fs=Math.max(-fy,Math.min(fy,Es*ecu*(c-b.z)/c)),F=b.area*(phis*fs-(b.z<=a?stress:0));P+=F;Mr+=F*(H/2-b.z);}
  return {c,P:P/1000,M:Mr/1e6};
 };
 type S=ReturnType<typeof state>;
 let best:S|null=null;
 if(N>=Pmin&&N<=Pmax){
  const events=[H/beta1,...layers.flatMap(b=>[b.z/beta1,b.z/(1+fy/(Es*ecu)),b.z/(1-fy/(Es*ecu))])];
  const depths=[...Array.from({length:301},(_,k)=>H*10**(-5+10*k/300)),...events.flatMap(c=>[c*(1-1e-11),c,c*(1+1e-11)])].sort((a,b)=>a-b);
  const samples=depths.map(state);
  for(let j=1;j<samples.length;j++){
   let p=samples[j-1],q=samples[j];if((p.P-N)*(q.P-N)>0)continue;
   for(let k=0;k<40;k++){const m=state((p.c+q.c)/2);if((p.P-N)*(m.P-N)>0)p=m;else q=m;}
   const u=p.P===q.P?0:Math.max(0,Math.min(1,(N-p.P)/(q.P-p.P))),s={c:p.c+u*(q.c-p.c),P:N,M:p.M+u*(q.M-p.M)};
   if(!best||s.M>best.M)best=s;
  }
 }
 const capacity=best?Math.max(0,best.M):null;
 return {Ag,Ast,alpha1,beta1,phic,phis,ecu,Pr0,Pmax,Pmin,capacity,c:best?.c??null,ratio:capacity!==null&&capacity>0?M/capacity:null,status:N<Pmin||N>Pmax?"axial-outside-preview":best?"section-preview":"section-unresolved",state};
}
function shear(B:number,depth:number,fc:number,fy:number,AvPerS:number,beta:number,theta:number,V:number){
 const Vc=.65*beta*Math.sqrt(fc)*B*depth/1000,Vs=.85*AvPerS*fy*depth/Math.tan(theta*Math.PI/180)/1000,cap=.25*.65*fc*B*depth/1000,Vr=Math.min(cap,Vc+Vs);
 return {depth,Vc,Vs,cap,Vr,ratio:Vr>0?V/Vr:null,requiredAvPerS:V>cap?null:Math.max(0,(V-Vc)*1000*Math.tan(theta*Math.PI/180)/(.85*fy*depth))};
}
export function wallCsa2019(i:WallCsaInput){
 const {lw,hw,t,fc,fy,dh,sh,dv,sv,cover,N,M,V,endArea,endCentroid,maxEndArea}=i;
 if(Object.values(i).some(v=>typeof v==="number"&&!Number.isFinite(v))||[lw,hw,t,dh,sh,dv,sv,cover,endCentroid,i.outL,i.outK,i.beta,i.outBeta,i.boundaryThickness,i.tieSpacing].some(v=>v<=0)||[M,V,endArea,maxEndArea,i.seismicV,i.curvature,i.seismicC,i.strainLimit,i.boundaryLength,i.requiredThickness,i.requiredTieSpacing,i.tieArea,i.requiredTieArea,i.outM,i.outV].some(v=>v<0)||fc<20||fc>60||fy!==400||sh<=dh||sv<=dv||endArea>maxEndArea||i.beta>.4||i.outBeta>.4||i.theta<25||i.theta>45||i.sustained<0||i.sustained>1||i.boundaryLength>lw/2||typeof i.external!=="boolean"||typeof i.braced!=="boolean"||typeof i.seismic!=="boolean"||!["conventional","moderate","ductile"].includes(i.ductility))throw Error("Invalid geometry, load or candidate material/shear parameters.");
 const edge=cover+dh+dv/2,Ab=Math.PI*dv**2/4;
 if(2*edge>=Math.min(t,lw)||endCentroid<edge||endCentroid>=lw/2)throw Error("Reinforcement centroid does not fit.");
 const n=Math.ceil((lw-2*edge)/sv)+1,spacing=(lw-2*edge)/(n-1);
 if(n<2||n>300||spacing<=dv||2*n*Ab+2*maxEndArea>=.08*lw*t)throw Error("Trial reinforcement outside numerical scope.");
 const mesh=Array.from({length:n},(_,k)=>({z:edge+k*spacing,area:2*Ab}));
 const solve=(A:number)=>csaWallSection(t,lw,fc,fy,A>0?[...mesh,{z:endCentroid,area:A},{z:lw-endCentroid,area:A}]:mesh,N,M);
 const flex=solve(endArea),adequate=(r:ReturnType<typeof solve>)=>r.capacity!==null&&r.capacity>=M;
 let requiredEndArea:number|null=null;
 if(adequate(solve(0)))requiredEndArea=0;
 else if(maxEndArea>0&&adequate(solve(maxEndArea))){let lo=0,hi=maxEndArea;for(let k=0;k<22;k++){const mid=(lo+hi)/2;if(adequate(solve(mid)))hi=mid;else lo=mid;}requiredEndArea=hi;}
 const rhoH=2*Math.PI*dh**2/4/(t*sh),rhoV=2*Ab/(t*spacing);
 const inDepth=Math.max(.9*(lw-edge),.72*lw),inShear=shear(t,inDepth,fc,fy,rhoH*t,i.beta,i.theta,V);
 // Seismic provisions are category- and clause-dependent. No ACI stress/drift thresholds are imported.
 // The strain and dimensional limits are externally established inputs, not CSA defaults.
 const strain=i.seismic&&i.curvature>0&&i.seismicC>0?i.curvature*i.seismicC/1000:null;
 const trigger=strain!==null&&i.strainLimit>0?strain>=i.strainLimit:null;
 const strainZone=trigger?Math.max(0,Math.min(lw,i.seismicC-i.strainLimit*1000/i.curvature)):null;
 const boundary={strain,trigger,strainZone,zoneRatio:strainZone!==null&&i.boundaryLength>0?strainZone/i.boundaryLength:null,thicknessRatio:i.seismic&&i.requiredThickness>0?i.requiredThickness/i.boundaryThickness:null,tieSpacingRatio:i.seismic&&i.requiredTieSpacing>0?i.tieSpacing/i.requiredTieSpacing:null,tieAreaRatio:i.seismic&&i.requiredTieArea>0&&i.tieArea>0?i.requiredTieArea/i.tieArea:null,seismicShear:i.seismic?shear(t,inDepth,fc,fy,rhoH*t,i.beta,i.theta,i.seismicV):null};
 const stripArea=Ab*1000/sv,Ig=1000*t**3/12,radius=Math.sqrt(Ig/(1000*t)),Ec=4500*Math.sqrt(fc),EI=.4*.65*Ec*Ig/(1+i.sustained),Pc=Math.PI**2*EI/(i.outK*i.outL)**2/1000,denom=1-Math.max(0,i.outN)/Pc;
 if(![Pc,EI,radius].every(Number.isFinite)||Pc<=0)throw Error("Invalid strip stiffness.");
 const delta=i.external?null:i.braced&&denom>0?Math.max(1,1/denom):null;
 const moment=i.external?i.outM:delta!==null&&delta<=1.4?delta*i.outM:null;
 const outSection=csaWallSection(1000,t,fc,fy,[{z:edge,area:stripArea},{z:t-edge,area:stripArea}],i.outN,moment??0);
 const outShear=shear(1000,Math.max(.9*(t-edge),.72*t),fc,fy,0,i.outBeta,i.theta,i.outV);
 return {flex,requiredEndArea,n,spacing,rhoH,rhoV,inShear,boundary,out:{stripArea,radius,slenderness:i.outK*i.outL/radius,Ec,EI,Pc,delta,moment,section:outSection,ratio:moment!==null?outSection.ratio:null,status:moment===null?"second-order-unresolved":outSection.status,shear:outShear}};
}
