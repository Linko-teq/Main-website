export type WoodColumnMaterial="sawn"|"glulam"|"lvl"|"psl";
export type WoodColumnInput={materialType:WoodColumnMaterial;sourceVerified:boolean;P:number;H:number;b:number;d:number;Kx:number;Ky:number;Fc:number;Emin:number;CD:number;CMc:number;Ctc:number;CF:number;Cic:number;CME:number;CtE:number;CiE:number;Fplate:number};
export const woodColumnDefault:WoodColumnInput={materialType:"sawn",sourceVerified:false,...{"P":40,"H":3.6576,"b":139.7,"d":139.7,"Kx":1,"Ky":1,"Fc":7,"Emin":4000,"CD":1,"CMc":1,"Ctc":1,"CF":1,"Cic":1,"CME":1,"CtE":1,"CiE":1,"Fplate":3}};
export function woodColumn2024(i:WoodColumnInput){
 const {materialType,P,H,b,d,Kx,Ky,Fc,Emin,CD,CMc,Ctc,CF,Cic,CME,CtE,CiE,Fplate}=i;
 const numbers=[P,H,b,d,Kx,Ky,Fc,Emin,CD,CMc,Ctc,CF,Cic,CME,CtE,CiE,Fplate];
 if(!numbers.every(Number.isFinite))throw Error("All numeric inputs must be finite.");
 if(!["sawn","glulam","lvl","psl"].includes(materialType)||P<0||[H,b,d,Kx,Ky,Fc,Emin,Fplate].some(v=>v<=0)||b>d||[CD,CMc,Ctc,CF,Cic,CME,CtE,CiE].some(v=>v<=0||v>3))throw Error("Check material, positive geometry and properties, b ≤ d, nonnegative compression and factors in (0,3].");
 const A=b*d,lex=Kx*H,ley=Ky*H,sx=1000*lex/d,sy=1000*ley/b;
 if(Math.max(sx,sy)>50)throw Error("Outside limited NDS column slenderness scope: le/d exceeds 50.");
 const FcStar=Fc*CD*CMc*Ctc*CF*Cic,EminAdjusted=Emin*CME*CtE*CiE,c=materialType==="sawn"?.8:.9;
 const FcEx=.822*EminAdjusted/sx**2,FcEy=.822*EminAdjusted/sy**2;
 const stability=(Fe:number)=>{const x=Fe/FcStar,a=(1+x)/(2*c);return Math.min(1,(x/c)/(a+Math.sqrt(Math.max(0,a*a-x/c))));};
 const CPx=stability(FcEx),CPy=stability(FcEy),CP=Math.min(CPx,CPy),Fcp=FcStar*CP,capacity=Fcp*A/1000,fc=1000*P/A;
 const r={A,lex,ley,sx,sy,FcStar,EminAdjusted,c,FcEx,FcEy,CPx,CPy,CP,Fcp,capacity,fc,axialRatio:fc/Fcp,bearingRatio:fc/Fplate};
 if(!Object.values(r).every(Number.isFinite)||[A,sx,sy,FcEx,FcEy,CP,Fcp,capacity].some(v=>v<=0))throw Error("Calculation outside finite positive numeric range.");
 return {...r,mode:sx===sy?"Equal axes":CPx<=CPy?"Strong-axis buckling":"Weak-axis buckling",sourceStatus:(materialType==="lvl"||materialType==="psl")&&!i.sourceVerified?"PRELIMINARY / UNVERIFIED":"FORMULA PREVIEW / REVIEW"};
}
