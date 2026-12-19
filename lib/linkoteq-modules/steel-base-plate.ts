export type BaseInput={confinement:'none'|'similar';B:number;N:number;d:number;bf:number;tp:number;fc:number;fy:number;supportB:number;supportN:number;Pu:number};
export const baseDefault:BaseInput={confinement:'none',B:450,N:450,d:310,bf:305,tp:32,fc:28,fy:250,supportB:900,supportN:900,Pu:2000};
export function basePlate(i:BaseInput){
 const {confinement,B,N,d,bf,tp,fc,fy,supportB,supportN,Pu}=i;
 if(!['none','similar'].includes(confinement)||![B,N,d,bf,tp,fc,fy,Pu].every(Number.isFinite)||[B,N,d,bf,tp,fc,fy,Pu].some(v=>v<=0)||B<bf||N<d||fc<17||fc>69||fy<235||fy>450)throw Error('Positive concentric compression, plate enclosing W-section, fc 17–69 MPa and Fy 235–450 MPa required.');
 if(confinement==='similar'&&(![supportB,supportN].every(Number.isFinite)||supportB<B||supportN<N))throw Error('Centered support must enclose plate.');
 const A1=B*N,scale=confinement==='similar'?Math.min(supportB/B,supportN/N):1,A2=A1*scale**2,conf=Math.min(scale,2),fp=Pu*1000/A1,phiFp=.65*.85*fc*conf,phiPn=phiFp*A1/1000;
 const m=(N-.95*d)/2,n=(B-.8*bf)/2,nPrime=Math.sqrt(d*bf)/4,l=Math.max(m,n,nPrime),required=l*Math.sqrt(2*fp/(.9*fy)),bearingRatio=Pu/phiPn,thicknessRatio=(required/tp)**2,plateResistance=.9*fy/2*(tp/l)**2*A1/1000;
 const r={A1,A2,conf,fp,phiFp,phiPn,m,n,nPrime,l,required,bearingRatio,thicknessRatio,plateResistance};
 if(!Object.values(r).every(Number.isFinite)||required<=0||phiPn<=0||plateResistance<=0)throw Error('Nonfinite or nonpositive result.');return r;
}
