export type ColumnInput={P:number;H:number;Kx:number;Ky:number;Kz:number;E:number;G:number;Fy:number;A:number;Ix:number;Iy:number;J:number;Cw:number;d:number;bf:number;tf:number;tw:number;h:number};
export const columnDefault:ColumnInput={"P":500,"H":4,"Kx":1,"Ky":1,"Kz":1,"E":200000,"G":77000,"Fy":345,"A":10000,"Ix":200000000,"Iy":50000000,"J":500000,"Cw":1500000000000,"d":350,"bf":250,"tf":20,"tw":12,"h":300};
export function steelColumn722(i:ColumnInput){
 const {P,H,Kx,Ky,Kz,E,G,Fy,A,Ix,Iy,J,Cw,d,bf,tf,tw,h}=i;
 if(!Object.values(i).every(Number.isFinite))throw Error("All inputs must be finite.");
 if(P<0||[H,Kx,Ky,Kz,E,G,Fy,A,Ix,Iy,J,Cw,d,bf,tf,tw,h].some(v=>v<=0)||Ix<Iy||2*tf>=d||tw>=bf||h>d-2*tf)throw Error("Check nonnegative compression, positive dimensions and properties, Ix ≥ Iy, and W geometry.");
 const flangeRatio=bf/(2*tf),webRatio=h/tw,root=Math.sqrt(E/Fy);
 if(flangeRatio>0.56*root||webRatio>1.49*root)throw Error("Outside non-slender W section scope; E7 not implemented.");
 const rx=Math.sqrt(Ix/A),ry=Math.sqrt(Iy/A),Lcx=Kx*H,Lcy=Ky*H,Lcz=Kz*H;
 const slx=1000*Lcx/rx,sly=1000*Lcy/ry;
 const Fex=Math.PI**2*E/slx**2,Fey=Math.PI**2*E/sly**2,Fez=(Math.PI**2*E*Cw/(1000*Lcz)**2+G*J)/(Ix+Iy);
 const Fe=Math.min(Fex,Fey,Fez),mode=Fe===Fex?"Flexural x":Fe===Fey?"Flexural y":"Torsional z";
 const Fcr=Fy/Fe<=2.25?0.658**(Fy/Fe)*Fy:0.877*Fe;
 const Pn=Fcr*A/1000,phiPn=0.9*Pn,ratio=P/phiPn;
 const r={flangeRatio,webRatio,rx,ry,Lcx,Lcy,Lcz,slx,sly,Fex,Fey,Fez,Fe,Fcr,Pn,phiPn,ratio};
 if(!Object.values(r).every(Number.isFinite)||Math.min(Fex,Fey,Fez,Fcr,phiPn)<=0)throw Error("Result outside finite positive range.");
 return {...r,mode,branch:Fy/Fe<=2.25?"Inelastic":"Elastic"};
}
