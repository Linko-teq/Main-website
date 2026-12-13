export type WoodBeamInput={L:number;b:number;d:number;w:number;P:number;ws:number;Ps:number;lb:number;Fb:number;Fv:number;Fcp:number;E:number;Emin:number;le:number};
export const woodBeamDefault:WoodBeamInput={"L":3.6576,"b":38.1,"d":234.95,"w":3,"P":0,"ws":2,"Ps":0,"lb":89,"Fb":8,"Fv":1.2,"Fcp":3,"E":11000,"Emin":4000,"le":0};
export function woodBeam2024(i:WoodBeamInput){
 const {L,b,d,w,P,ws,Ps,lb,Fb,Fv,Fcp,E,Emin,le}=i;
 if(!Object.values(i).every(Number.isFinite))throw Error("Every input must be finite.");
 if([L,b,d,lb,Fb,Fv,Fcp,E,Emin].some(v=>v<=0)||[w,P,ws,Ps,le].some(v=>v<0)||2*lb>1000*L)throw Error("Use positive geometry and material values, nonnegative loads and effective length, and bearing length no more than half span.");
 const A=b*d,S=b*d**2/6,I=b*d**3/12,RB=Math.sqrt(1000*le*d/b**2);
 if(RB>50)throw Error("Outside source beam slenderness scope: RB exceeds 50.");
 const FbE=le===0?null:1.2*Emin/RB**2;
 let CL=1;
 if(FbE!==null){const x=FbE/Fb,a=(1+x)/1.9;CL=Math.min(1,(x/.95)/(a+Math.sqrt(Math.max(0,a*a-x/.95))));}
 const M=w*L**2/8+P*L/4,V=(w*L+P)/2,fb=1e6*M/S,fv=1500*V/A,fcp=1000*V/(b*lb),Fbp=Fb*CL;
 const delta=5*ws*(1000*L)**4/(384*E*I)+1000*Ps*(1000*L)**3/(48*E*I);
 const r={A,S,I,RB,CL,M,V,fb,fv,fcp,Fbp,delta,bendingRatio:fb/Fbp,shearRatio:fv/Fv,bearingRatio:fcp/Fcp,requiredBearing:1000*V/(b*Fcp)};
 if(!Object.values(r).every(Number.isFinite)||[A,S,I,Fbp].some(v=>v<=0)||(FbE!==null&&!Number.isFinite(FbE)))throw Error("Calculation outside finite numeric range.");
 return {...r,FbE};
}
