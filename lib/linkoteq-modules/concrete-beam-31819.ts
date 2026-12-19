export type ConcreteBeamInput={shape:"rect"|"tee";L:number;b:number;h:number;bf:number;hf:number;fc:number;fy:number;fyt:number;Ec:number;cover:number;db:number;Ab:number;n:number;ds:number;Av:number;s:number;agg:number;wu:number;Pu:number;ws:number;Ps:number};
export const concreteBeamDefault:ConcreteBeamInput={shape:"rect",L:6,b:300,h:600,bf:900,hf:100,fc:28,fy:420,fyt:400,Ec:25000,cover:40,db:25,Ab:490,n:3,ds:10,Av:157,s:200,agg:20,wu:40,Pu:0,ws:25,Ps:0};
export function concreteBeam31819(i:ConcreteBeamInput){
 const {shape,L,b,h,bf,hf,fc,fy,fyt,Ec,cover,db,Ab,n,ds,Av,s,agg,wu,Pu,ws,Ps}=i;
 if(![L,b,h,bf,hf,fc,fy,fyt,Ec,cover,db,Ab,n,ds,Av,s,agg,wu,Pu,ws,Ps].every(Number.isFinite))throw Error("All numeric inputs must be finite.");
 if(!["rect","tee"].includes(shape)||[L,b,h,fc,fy,fyt,Ec,cover,db,Ab,agg].some(v=>v<=0)||[ds,Av,s,wu,Pu,ws,Ps].some(v=>v<0)||!Number.isInteger(n)||n<2||n>30||fc<17||fc>69||fy>550||fyt>413.7||(Av>0&&(s<=0||ds<=0))||(Av===0&&(ds!==0||s!==0))||(shape==="tee"&&(bf<b||hf<=0||hf>=h)))throw Error("Outside limited normal-weight section/material or reinforcement input range.");
 const d=h-cover-ds-db/2,clear=(b-2*(cover+ds)-n*db)/(n-1),clearMin=Math.max(25.4,db,4*agg/3),As=n*Ab;
 if(d<=0||clear<0||Ab>Math.PI*db**2/4*1.1||Ab<Math.PI*db**2/4*.75)throw Error("Bar layer does not fit or entered bar area and diameter are inconsistent.");
 const psi=.006894757293168,fcpsi=fc/psi,sq=Math.min(Math.sqrt(fcpsi),100),beta=Math.max(.65,.85-.05*Math.max(0,fcpsi-4000)/1000);
 const B=shape==="tee"?bf:b,t=shape==="tee"?hf:0,T=As*fy,blockArea=T/(.85*fc),a=shape==="tee"&&blockArea>B*t?t+(blockArea-B*t)/b:blockArea/B,c=a/beta;
 const eps=.003*(d-c)/c,ey=fy/(29000000*psi);
 if(!(eps>=ey+.003)||a>=d)throw Error("Outside tension-controlled singly reinforced section scope; strain compatibility review required.");
 const flangeArea=B*Math.min(a,t),webArea=b*Math.max(0,a-t),yBlock=shape==="rect"?a/2:(flangeArea*Math.min(a,t)/2+webArea*(t+Math.max(0,a-t)/2))/blockArea;
 const Mn=T*(d-yBlock)/1e6,phiMn=.9*Mn,Mu=wu*L**2/8+Pu*L/4,Vu=(wu*L+Pu)/2;
 const rho=As/(b*d),lambdaS=Math.min(1,Math.sqrt(2/(1+d/254))),AvMin=Av>0?Math.max(.75*sq,50)*psi*b*s/fyt:0,hasMin=Av>0&&Av>=AvMin;
 const Vc=Math.min(hasMin?2*sq:8*lambdaS*Math.cbrt(rho)*sq,5*sq)*psi*b*d/1000,Vs=Av>0?Av*fyt*d/s/1000:0,VsMax=8*sq*psi*b*d/1000,phiVn=.75*(Vc+Math.min(Vs,VsMax));
 const sMax=Av>0?Math.min(Vs<=4*sq*psi*b*d/1000?d/2:d/4,Vs<=4*sq*psi*b*d/1000?609.6:304.8):null;
 const AsMin=Math.max(3*Math.sqrt(fcpsi),200)*psi*b*d/fy,AvRequired=Vu>.75*sq*psi*b*d/1000;
 const A1=B*t,A2=b*(h-t),Ag=A1+A2,y=(A1*t/2+A2*(t+(h-t)/2))/Ag,Ig=B*t**3/12+A1*(y-t/2)**2+b*(h-t)**3/12+A2*(t+(h-t)/2-y)**2;
 const modular=29000000*psi/Ec;
 const compression=(k:number)=>B*Math.min(k,t)**2/2 + B*Math.min(k,t)*Math.max(0,k-t)+b*Math.max(0,k-t)**2/2;
 let lo=0,hi=d;for(let j=0;j<80;j++){const k=(lo+hi)/2;if(compression(k)>modular*As*(d-k))hi=k;else lo=k;}
 const kd=(lo+hi)/2,Icr=B*(kd**3-Math.max(0,kd-t)**3)/3+b*Math.max(0,kd-t)**3/3+modular*As*(d-kd)**2;
 const Mcr=7.5*Math.sqrt(fcpsi)*psi*Ig/(h-y)/1e6,Ma=ws*L**2/8+Ps*L/4,Ie=Ma<=2*Mcr/3?Ig:Math.min(Ig,Icr/(1-((2*Mcr/3)/Ma)**2*(1-Icr/Ig)));
 const delta=5*ws*(1000*L)**4/(384*Ec*Ie)+1000*Ps*(1000*L)**3/(48*Ec*Ie);
 const r={d,As,clear,clearMin,beta,a,c,eps,ey,Mn,phiMn,Mu,Vu,rho,lambdaS,AvMin,Vc,Vs,VsMax,phiVn,AsMin,Ag,Ig,kd,Icr,Mcr,Ma,Ie,delta,flexRatio:Mu/phiMn,shearRatio:Vu/phiVn};
 if(!Object.values(r).every(Number.isFinite)||[phiMn,phiVn,Ig,Icr,Ie].some(v=>v<=0))throw Error("Calculation outside finite numeric range.");
 return {...r,hasMin,AvRequired,sMax};
}
