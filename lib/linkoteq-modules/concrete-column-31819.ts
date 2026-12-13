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
 const curve=[{P:-.9*fy*Ast/1000,M:0},...Array.from({length:801},(_,k)=>state(H*10**(-3+5*k/800))).map(s=>({P:s.P,M:s.M})),{P:Pmax,M:0}];
 let Mc=0;for(let k=1;k<curve.length;k++){const p=curve[k-1],q=curve[k];if(Pu>=Math.min(p.P,q.P)&&Pu<=Math.max(p.P,q.P)){const m=p.P===q.P?Math.max(p.M,q.M):p.M+(q.M-p.M)*(Pu-p.P)/(q.P-p.P);Mc=Math.max(Mc,m);}}
 if(![Ag,Ast,rho,Po,Pmax,Mc,clear,...curve.flatMap(s=>[s.P,s.M])].every(Number.isFinite))throw Error("Calculation outside finite numeric range.");
 return {B,H,bars,Ag,Ast,rho,clear,beta1,Es,Po,Pmax,Mc,axialRatio:Pu/Pmax,momentRatio:Mc>0?Mu/Mc:null,curve,state};
}
