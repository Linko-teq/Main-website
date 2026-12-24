export type SteelBeamInput={L:number;wu:number;ws:number;Pu:number;Ps:number;Fy:number;E:number;d:number;bf:number;tf:number;tw:number;h:number;Sx:number;Zx:number;Ix:number;ry:number;rts:number;J:number;ho:number;Lb:number;Cb:number};
export const steelBeamDefault:SteelBeamInput={L:6,wu:20,ws:15,Pu:10,Ps:5,Fy:345,E:200000,d:400,bf:180,tf:16,tw:10,h:350,Sx:1200000,Zx:1350000,Ix:240000000,ry:45,rts:55,J:550000,ho:384,Lb:3,Cb:1};
export function steelBeam722(i:SteelBeamInput){
 const {L,wu,ws,Pu,Ps,Fy,E,d,bf,tf,tw,h,Sx,Zx,Ix,ry,rts,J,ho,Lb,Cb}=i;
 if(!Object.values(i).every(Number.isFinite))throw Error("Every input must be finite.");
 if([L,Fy,E,d,bf,tf,tw,h,Sx,Zx,Ix,ry,rts,J,ho].some(v=>v<=0)||[wu,ws,Pu,Ps,Lb].some(v=>v<0)||2*tf>=d||tw>=bf||h>d-2*tf||ho>=d||Zx<Sx||Lb>L||Cb<1||Cb>3)throw Error("Check positive dimensions and properties, nonnegative loads, section geometry, 0 ≤ Lb ≤ L and 1 ≤ Cb ≤ 3.");
 const root=Math.sqrt(E/Fy),flangeRatio=bf/(2*tf),webRatio=h/tw;
 if(flangeRatio>0.38*root||webRatio>3.76*root||webRatio>2.24*root)throw Error("Outside limited compact rolled-W flexure and shear scope.");
 const Mp=Fy*Zx/1e6,Mr=0.7*Fy*Sx/1e6,jc=J/(Sx*ho),Lp=1.76*ry*root/1000,Lr=1.95*rts*E/(0.7*Fy)*Math.sqrt(jc+Math.sqrt(jc**2+6.76*(0.7*Fy/E)**2))/1000;
 if(!(Lr>Lp))throw Error("Section properties give invalid LTB transition lengths.");
 let Mn=Mp,branch="Yielding / short unbraced length";
 if(Lb>Lr){const slender=1000*Lb/rts;const Fcr=Cb*Math.PI**2*E/slender**2*Math.sqrt(1+0.078*jc*slender**2);Mn=Math.min(Mp,Fcr*Sx/1e6);branch="Elastic LTB";}
 else if(Lb>Lp){Mn=Math.min(Mp,Cb*(Mp-(Mp-Mr)*(Lb-Lp)/(Lr-Lp)));branch="Inelastic LTB";}
 const Mu=wu*L**2/8+Pu*L/4,Vu=(wu*L+Pu)/2,delta=5*ws*(1000*L)**4/(384*E*Ix)+1000*Ps*(1000*L)**3/(48*E*Ix),phiMn=0.9*Mn,phiVn=0.6*Fy*d*tw/1000;
 const r={Mp,Lp,Lr,Mn,Mu,Vu,delta,phiMn,phiVn,flexRatio:Mu/phiMn,shearRatio:Vu/phiVn,flangeRatio,webRatio};
 if(!Object.values(r).every(Number.isFinite)||phiMn<=0||phiVn<=0)throw Error("Calculation outside finite numeric range.");
 return {...r,branch};
}
