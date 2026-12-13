export type WoodMaterialType="sawn"|"glulam"|"lvl"|"psl";

export type WoodBeamInput={
  materialType:WoodMaterialType;sourceVerified:boolean;
  L:number;b:number;d:number;w:number;P:number;ws:number;Ps:number;lb:number;
  Fb:number;Fv:number;Fcp:number;E:number;Emin:number;le:number;
  CD:number;CMb:number;CMv:number;CMcp:number;CME:number;
  Ctb:number;Ctv:number;Ctcp:number;CtE:number;
  CF:number;Cib:number;Civ:number;CiE:number;Cr:number;Cb:number;
  volumeExponent:number;
};

export const woodBeamDefault:WoodBeamInput={
  materialType:"sawn",sourceVerified:true,
  L:3.6576,b:38.1,d:234.95,w:3,P:0,ws:2,Ps:0,lb:89,
  Fb:8,Fv:1.2,Fcp:3,E:11000,Emin:4000,le:0,
  CD:1,CMb:1,CMv:1,CMcp:1,CME:1,Ctb:1,Ctv:1,Ctcp:1,CtE:1,
  CF:1,Cib:1,Civ:1,CiE:1,Cr:1,Cb:1,volumeExponent:.1,
};

export function woodBeam2024(i:WoodBeamInput){
 const {materialType,L,b,d,w,P,ws,Ps,lb,Fb,Fv,Fcp,E,Emin,le}=i;
 const numeric=Object.entries(i).filter(([,v])=>typeof v==="number").map(([,v])=>v as number);
 if(!numeric.every(Number.isFinite))throw Error("Every numeric input must be finite.");
 if(!["sawn","glulam","lvl","psl"].includes(materialType))throw Error("Select a supported material type.");
 if([L,b,d,lb,Fb,Fv,Fcp,E,Emin].some(v=>v<=0)||[w,P,ws,Ps,le].some(v=>v<0)||2*lb>1000*L)throw Error("Use positive geometry and material values, nonnegative loads and effective length, and bearing length no more than half span.");
 const factors=[i.CD,i.CMb,i.CMv,i.CMcp,i.CME,i.Ctb,i.Ctv,i.Ctcp,i.CtE,i.CF,i.Cib,i.Civ,i.CiE,i.Cr,i.Cb];
 if(factors.some(v=>v<=0||v>3))throw Error("Adjustment factors must be greater than zero and no more than 3.0.");
 if(i.volumeExponent<=0||i.volumeExponent>1)throw Error("The glulam volume exponent must be greater than zero and no more than 1.0.");
 const A=b*d,S=b*d**2/6,I=b*d**3/12,RB=Math.sqrt(1000*le*d/b**2);
 if(RB>50)throw Error("Outside source beam slenderness scope: RB exceeds 50.");
 const FbStar=Fb*i.CD*i.CMb*i.Ctb*i.CF*i.Cib*i.Cr;
 const FvAdjusted=Fv*i.CD*i.CMv*i.Ctv*i.Civ;
 const FcpAdjusted=Fcp*i.CMcp*i.Ctcp*i.Cb;
 const EAdjusted=E*i.CME*i.CtE*i.CiE;
 const EminAdjusted=Emin*i.CME*i.CtE*i.CiE;
 const FbE=le===0?null:1.2*EminAdjusted/RB**2;
 let CL=1;
 if(FbE!==null){const x=FbE/FbStar,a=(1+x)/1.9;CL=Math.min(1,a-Math.sqrt(Math.max(0,a*a-x/.95)));}
 const Lft=L/.3048,din=d/25.4,bin=b/25.4;
 const CV=materialType==="glulam"?Math.min(1,((21/Lft)*(12/din)*(5.125/bin))**i.volumeExponent):1;
 const stabilityFactor=materialType==="glulam"?Math.min(CL,CV):CL;
 const Fbp=FbStar*stabilityFactor;
 const M=w*L**2/8+P*L/4,V=(w*L+P)/2,fb=1e6*M/S,fv=1500*V/A,fcp=1000*V/(b*lb);
 const delta=5*ws*(1000*L)**4/(384*EAdjusted*I)+1000*Ps*(1000*L)**3/(48*EAdjusted*I);
 const sourceStatus=(materialType==="lvl"||materialType==="psl")&&!i.sourceVerified?"PRELIMINARY / UNVERIFIED":"FORMULA PREVIEW / REVIEW";
 const r={A,S,I,RB,CL,CV,stabilityFactor,M,V,fb,fv,fcp,FbStar,FvAdjusted,FcpAdjusted,EAdjusted,EminAdjusted,Fbp,delta,bendingRatio:fb/Fbp,shearRatio:fv/FvAdjusted,bearingRatio:fcp/FcpAdjusted,requiredBearing:1000*V/(b*FcpAdjusted),sourceStatus};
 if(!Object.entries(r).filter(([,v])=>typeof v==="number").every(([,v])=>Number.isFinite(v))||[A,S,I,Fbp,FvAdjusted,FcpAdjusted,EAdjusted].some(v=>v<=0)||(FbE!==null&&!Number.isFinite(FbE)))throw Error("Calculation outside finite numeric range.");
 return {...r,FbE};
}
