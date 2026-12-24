export type SlabInput={mode:'section'|'span';profile:'SI'|'US';b:number;h:number;cover:number;db:number;s:number;fc:number;fy:number;Mu:number;Vu:number;L:number;wu:number};
export const slabDefault:SlabInput={mode:'section',profile:'SI',b:1000,h:200,cover:25,db:12,s:200,fc:25,fy:420,Mu:20,Vu:30,L:4,wu:12};
const psi=.006894757293168;
export function slab31819(i:SlabInput){
 const {mode,profile,b,h,cover,db,s,fc,fy,Mu,Vu,L,wu}=i;
 if(!['section','span'].includes(mode)||!['SI','US'].includes(profile)||![b,h,cover,db,s,fc,fy].every(Number.isFinite)||[b,h,cover,db,s,fc,fy].some(x=>x<=0)||s<=db||cover+db>=h||fc<17||fc>69||fy<275||fy>420)throw Error('Invalid section, spacing or material. Scope: fc 17–69 MPa, fy 275–420 MPa.');
 if(mode==='section'?(![Mu,Vu].every(Number.isFinite)||Mu<0||Vu<0):(![L,wu].every(Number.isFinite)||L<=0||wu<0))throw Error('Invalid active loads or span.');
 const d=h-cover-db/2,As=Math.PI*db*db/4*b/s,Asmin=.0018*b*h,rho=As/(b*d),a=As*fy/(.85*fc*b),beta=Math.max(.65,.85-.05*Math.max(0,(fc-(profile==='US'?4000*psi:28))/(profile==='US'?1000*psi:7))),strain=.003*(d-a/beta)/(a/beta),ey=fy/(profile==='US'?29000000*psi:200000);
 if(strain<ey+.003)throw Error('Only tension-controlled single-layer sections are implemented.');
 const phiMn=.9*As*fy*(d-a/2)/1e6,lambdaS=Math.min(1,Math.sqrt(2/(1+d/(profile==='US'?254:250)))),root=profile==='US'?Math.min(Math.sqrt(fc/psi),100)*psi:Math.min(Math.sqrt(fc),8.3),phiVc=.75*Math.min(profile==='US'?5:.42,(profile==='US'?8:.66)*lambdaS*Math.cbrt(rho))*root*b*d/1000;
 const fs=2*fy/3,smax=profile==='US'?Math.min(3*h,18*25.4,15*25.4*(40000*psi/fs)-2.5*cover,12*25.4*(40000*psi/fs)):Math.min(3*h,450,380*280/fs-2.5*cover,300*280/fs);
 if(smax<=0)throw Error('Crack-control spacing expression is nonpositive.');
 const moment=mode==='span'?wu*(b/1000)*L*L/8:Mu,shear=mode==='span'?wu*(b/1000)*L/2:Vu;
 const r={d,As,Asmin,rho,a,strain,lambdaS,phiMn,phiVc,smax,moment,shear,flexRatio:moment/phiMn,shearRatio:shear/phiVc,steelRatio:Asmin/As,spacingRatio:s/smax};
 if(!Object.values(r).every(Number.isFinite)||phiMn<=0||phiVc<=0)throw Error('Nonfinite or nonpositive resistance.');return r;
}
