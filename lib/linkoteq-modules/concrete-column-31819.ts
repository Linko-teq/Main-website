export type ColumnShape="rect-tied"|"circle-tied"|"circle-spiral";
export type ConcreteColumnInput={shape:ColumnShape;b:number;h:number;D:number;fc:number;fy:number;db:number;Ab:number;cover:number;tie:number;nx:number;ny:number;n:number;Pu:number;Mu:number};
export const concreteColumnDefault:ConcreteColumnInput={shape:"rect-tied",b:406.4,h:406.4,D:508,fc:27.579029172672,fy:413.68543759008,db:28.6512,Ab:645.16,cover:38.1,tie:9.525,nx:3,ny:3,n:8,Pu:1000,Mu:100};
export function concreteColumn31819(i:ConcreteColumnInput){
 const {shape,b,h,D,fc,fy,db,Ab,cover,tie,nx,ny,n,Pu,Mu}=i;
 if(![b,h,D,fc,fy,db,Ab,cover,tie,nx,ny,n,Pu,Mu].every(Number.isFinite)||!["rect-tied","circle-tied","circle-spiral"].includes(shape)||[b,h,D,fc,fy,db,Ab,cover,tie].some(v=>v<=0)||Pu<0||Mu<0||fc<17||fc>70||fy<275||fy>550)throw Error("Use positive finite geometry, nonnegative demand, fc 17–70 MPa and fy 275–550 MPa.");
 const circular=shape!=="rect-tied",spiral=shape==="circle-spiral",B=circular?D:b,H=circular?D:h,edge=cover+tie+db/2;
 if(2*edge>=Math.min(B,H))throw Error("Bars do not fit inside section.");
 if(circular?(!Number.isInteger(n)||n<(spiral?6:4)||n>64||n%2!==0):(![nx,ny].every(v=>Number.isInteger(v)&&v>=2&&v<=32)))throw Error("Use 2–32 bars per rectangular face or even 4–64 circular bars (spiral at least 6).");
 const bars:{x:number;y:number}[]=[];
 if(circular){for(let k=0;k<n;k++){const t=Math.PI/2+Math.PI/n+2*Math.PI*k/n;bars.push({x:(D/2-edge)*Math.cos(t),y:H/2-(D/2-edge)*Math.sin(t)});}}
 else {for(let k=0;k<nx;k++){const x=-B/2+edge+k*(B-2*edge)/(nx-1);bars.push({x,y:edge},{x,y:H-edge});}for(let k=1;k<ny-1;k++){const y=edge+k*(H-2*edge)/(ny-1);bars.push({x:-B/2+edge,y},{x:B/2-edge,y});}}
 const clear=circular?2*(D/2-edge)*Math.sin(Math.PI/n)-db:Math.min((B-2*edge)/(nx-1),(H-2*edge)/(ny-1))-db;
 const Ag=circular?Math.PI*D**2/4:b*h,Ast=bars.length*Ab,rho=Ast/Ag;
 if(clear<=0||rho<.01||rho>.08)throw Error("Overlapping bars or longitudinal ratio outside 1–8% scope.");
 const Es=29000000*.006894757293168,beta1=Math.max(.65,.85-.05*Math.max(0,fc/.006894757293168-4000)/1000),phic=spiral?.75:.65,Po=(.85*fc*(Ag-Ast)+fy*Ast)/1000,Pmax=phic*(spiral?.85:.8)*Po;
 const state=(c:number)=>{if(!Number.isFinite(c)||c<=0)throw Error("Neutral-axis depth must be positive and finite.");const a=Math.min(H,beta1*c);let area=B*a,first=area*(H/2-a/2);if(circular){const R=D/2,z=Math.max(-R,Math.min(R,R-a)),q=Math.sqrt(Math.max(0,R*R-z*z));area=R*R*Math.acos(z/R)-z*q;first=2*q**3/3;}
 let P=.85*fc*area,M=.85*fc*first,et=0;for(const bar of bars){const eps=.003*(c-bar.y)/c,fs=Math.max(-fy,Math.min(fy,Es*eps)),F=Ab*(fs-(bar.y<=a?.85*fc:0));P+=F;M+=F*(H/2-bar.y);et=Math.max(et,-eps);}
 const phi=phic+(.9-phic)*Math.min(1,Math.max(0,(et-fy/Es)/.003));return {c,a,et,phi,Pn:P/1000,Mn:M/1e6,P:Math.min(Pmax,phi*P/1000),M:phi*M/1e6};};
 const rawCurve=[{P:-.9*fy*Ast/1000,M:0},...Array.from({length:801},(_,k)=>state(H*10**(-3+5*k/800))).map(s=>({P:s.phi*s.Pn,M:s.M})),{P:phic*Po,M:0}];
 const curve=rawCurve.flatMap((s,k)=>{const prev=rawCurve[k-1],point={P:Math.min(Pmax,s.P),M:s.M};if(prev&&prev.P<Pmax&&s.P>Pmax){const t=(Pmax-prev.P)/(s.P-prev.P);return [{P:Pmax,M:prev.M+t*(s.M-prev.M)},point];}return [point];});
 let Mc=0;for(let k=1;Pu<=Pmax&&k<rawCurve.length;k++){const p=rawCurve[k-1],q=rawCurve[k];if(Pu>=Math.min(p.P,q.P)&&Pu<=Math.max(p.P,q.P)){const m=p.P===q.P?Math.max(p.M,q.M):p.M+(q.M-p.M)*(Pu-p.P)/(q.P-p.P);Mc=Math.max(Mc,m);}}
 if(![Ag,Ast,rho,Po,Pmax,Mc,clear,...curve.flatMap(s=>[s.P,s.M])].every(Number.isFinite))throw Error("Calculation outside finite numeric range.");
 return {B,H,bars,Ag,Ast,rho,clear,beta1,Es,Po,Pmax,Mc,axialRatio:Pu/Pmax,momentRatio:Mc>0?Mu/Mc:null,curve,state};
}

/** Candidate ACI 318-19 section/member extension; independent code and benchmark review required. */
export type ColumnAxisInput={lu:number;k:number;braced:boolean;endMomentRatio:number};
export type ColumnMemberInput={My:number;x:ColumnAxisInput;y:ColumnAxisInput;sustainedRatio:number;externalSecondOrder:boolean};
export const concreteColumnMemberDefault:ColumnMemberInput={My:0,x:{lu:3000,k:1,braced:true,endMomentRatio:1},y:{lu:3000,k:1,braced:true,endMomentRatio:1},sustainedRatio:0.5,externalSecondOrder:false};
export type ColumnPoint={Mx:number;My:number};
type XY={x:number;y:number};
function rectangleBlock(B:number,H:number,nx:number,ny:number,z:number){
 const vertices:XY[]=[{x:-B/2,y:-H/2},{x:B/2,y:-H/2},{x:B/2,y:H/2},{x:-B/2,y:H/2}], clipped:XY[]=[];
 const d=(p:XY)=>nx*p.x+ny*p.y-z;
 for(let j=0;j<vertices.length;j++){const p=vertices[j],q=vertices[(j+1)%vertices.length],dp=d(p),dq=d(q);if(dp>=0)clipped.push(p);if((dp>=0)!==(dq>=0)){const t=dp/(dp-dq);clipped.push({x:p.x+t*(q.x-p.x),y:p.y+t*(q.y-p.y)});}}
 let area=0,sx=0,sy=0;
 for(let j=0;j<clipped.length;j++){const p=clipped[j],q=clipped[(j+1)%clipped.length],cross=p.x*q.y-q.x*p.y;area+=cross/2;sx+=(p.x+q.x)*cross/6;sy+=(p.y+q.y)*cross/6;}
 return {area:Math.max(0,area),sx,sy};
}
function memberAxis(a:ColumnAxisInput,Ig:number,Ag:number,depth:number,fc:number,Pu:number,M:number,beta:number,external:boolean){
 if(![a.lu,a.k,a.endMomentRatio].every(Number.isFinite)||a.lu<=0||a.k<=0||Math.abs(a.endMomentRatio)>1||typeof a.braced!=="boolean")throw Error("Each axis requires positive unsupported length and k, a restraint classification and moment ratio between -1 and 1.");
 const radius=Math.sqrt(Ig/Ag),slenderness=a.k*a.lu/radius,limit=a.braced?Math.min(40,34-12*a.endMomentRatio):22;
 const Ec=4700*Math.sqrt(fc),EI=.4*Ec*Ig/(1+beta),Pc=Math.PI**2*EI/(a.k*a.lu)**2/1000,denominator=1-Pu/(.75*Pc);
 if(![radius,slenderness,limit,Ec,EI,Pc,denominator].every(Number.isFinite)||Pc<=0)throw Error("Member stiffness outside finite numerical range.");
 const slender=slenderness>limit,minimumMoment=Pu*(15+.03*depth)/1000;
 const base={radius,slenderness,limit,slender,Ec,EI,Pc,minimumMoment,firstOrderMoment:M};
 if(external)return {...base,status:"external" as const,delta:null,designMoment:M};
 if(!slender)return {...base,status:"exempt" as const,delta:1,designMoment:M};
 if(!a.braced)return {...base,status:"sway-analysis-required" as const,delta:null,designMoment:null};
 if(denominator<=0)return {...base,status:"stability-limit" as const,delta:null,designMoment:null};
 // Cm=1 is deliberately conservative for this limited no-sway candidate.
 const delta=Math.max(1,1/denominator),designMoment=delta*Math.max(M,minimumMoment);
 if(![delta,designMoment].every(Number.isFinite))throw Error("Moment magnification outside finite numerical range.");
 if(delta>1.4)return {...base,status:"high-magnification-review" as const,delta,designMoment:null};
 return {...base,status:"magnified" as const,delta,designMoment};
}
export function concreteColumnBiaxial31819(i:ConcreteColumnInput,m:ColumnMemberInput){
 if(!Number.isFinite(m.My)||m.My<0||!Number.isFinite(m.sustainedRatio)||m.sustainedRatio<0||m.sustainedRatio>1||typeof m.externalSecondOrder!=="boolean")throw Error("Use nonnegative moment magnitudes, sustained ratio 0–1 and an explicit second-order mode.");
 const section=concreteColumn31819(i),{B,H,Ag,Ast,bars,Es,beta1,Pmax}=section,circular=i.shape!=="rect-tied",spiral=i.shape==="circle-spiral",phic=spiral?.75:.65;
 const Ix=circular?Math.PI*B**4/64:B*H**3/12,Iy=circular?Ix:H*B**3/12;
 const x=memberAxis(m.x,Ix,Ag,H,i.fc,i.Pu,i.Mu,m.sustainedRatio,m.externalSecondOrder),y=memberAxis(m.y,Iy,Ag,B,i.fc,i.Pu,m.My,m.sustainedRatio,m.externalSecondOrder);
 const empty={section,x,y,contour:[] as ColumnPoint[],capacity:null as number|null,ratio:null as number|null};
 if(i.Pu>Pmax)return {...empty,status:"axial-cap-exceeded" as const};
 if(x.designMoment===null||y.designMoment===null)return {...empty,status:"second-order-unresolved" as const};
 const demand={Mx:x.designMoment,My:y.designMoment};
 function state(theta:number,c:number){
  const nx=Math.sin(theta),ny=Math.cos(theta),top=circular?B/2:(nx*B+ny*H)/2,a=Math.min(2*top,beta1*c),z=top-a;
  let area:number,sx:number,sy:number;
  if(circular){const R=B/2,zz=Math.max(-R,Math.min(R,z)),q=Math.sqrt(Math.max(0,R*R-zz*zz));area=R*R*Math.acos(zz/R)-zz*q;const first=2*q**3/3;sx=first*nx;sy=first*ny;}
  else ({area,sx,sy}=rectangleBlock(B,H,nx,ny,z));
  let P=.85*i.fc*area,Mx=.85*i.fc*sy,My=.85*i.fc*sx,et=0;
  for(const bar of bars){const yy=H/2-bar.y,depth=top-nx*bar.x-ny*yy,eps=.003*(c-depth)/c,fs=Math.max(-i.fy,Math.min(i.fy,Es*eps)),F=i.Ab*(fs-(depth<=a?.85*i.fc:0));P+=F;Mx+=F*yy;My+=F*bar.x;et=Math.max(et,-eps);}
  const phi=phic+(.9-phic)*Math.min(1,Math.max(0,(et-i.fy/Es)/.003));
  return {P:phi*P/1000,Mx:phi*Mx/1e6,My:phi*My/1e6};
 }
 const contour:ColumnPoint[]=[];
 for(let j=0;j<=180;j++){
  const theta=j*Math.PI/360,scale=Math.max(B,H);let lo=scale*1e-7,hi=scale*1e5,p=state(theta,lo),q=state(theta,hi);
  if(p.P>i.Pu||q.P<i.Pu)throw Error("Could not bracket the requested axial-force contour.");
  for(let k=0;k<60;k++){const mid=(lo+hi)/2,s=state(theta,mid);if(s.P<i.Pu){lo=mid;p=s;}else{hi=mid;q=s;}}
  // Interpolate across the discrete bar-centre displaced-concrete convention.
  const t=q.P===p.P?0:Math.min(1,Math.max(0,(i.Pu-p.P)/(q.P-p.P)));
  const Mx=p.Mx+t*(q.Mx-p.Mx),My=p.My+t*(q.My-p.My);
  if(![Mx,My].every(Number.isFinite)||Mx< -1e-6||My< -1e-6)throw Error("Invalid quadrant contour.");
  contour.push({Mx:j===180?0:Math.max(0,Mx),My:j===0?0:Math.max(0,My)});
 }
 const magnitude=Math.hypot(demand.Mx,demand.My);
 if(!Number.isFinite(magnitude))throw Error("Demand outside finite numerical range.");
 if(magnitude===0)return {...empty,demand,contour,capacity:null,ratio:0,status:"section-preview" as const};
 const ux=demand.Mx/magnitude,uy=demand.My/magnitude;
 let capacity=Infinity;
 for(let j=1;j<contour.length;j++){const p=contour[j-1],q=contour[j],cp=p.Mx*uy-p.My*ux,cq=q.Mx*uy-q.My*ux;if((cp<=0&&cq>=0)||(cp>=0&&cq<=0)){const t=cp===cq?0:cp/(cp-cq),radial=(p.Mx+t*(q.Mx-p.Mx))*ux+(p.My+t*(q.My-p.My))*uy;if(radial>0)capacity=Math.min(capacity,radial);}}
 if(!Number.isFinite(capacity)||capacity<=0)return {...empty,demand,contour,status:"contour-unresolved" as const};
 return {...empty,demand,contour,capacity,ratio:magnitude/capacity,status:"section-preview" as const};
}
