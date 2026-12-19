export type WallInput={method:'rankine'|'fluid';H:number;t:number;toe:number;heel:number;hf:number;gamma:number;gc:number;phi:number;efp:number;q:number;mu:number;qa:number;fc:number;fy:number;d:number;As:number;factor:number};
export const wallDefault:WallInput={method:'rankine',H:3,t:.3,toe:.6,heel:1.2,hf:.3,gamma:19,gc:24,phi:30,efp:6.333333333333333,q:0,mu:.5,qa:200,fc:25,fy:420,d:240,As:1200,factor:1.6};
export function retainingWall31819(i:WallInput){
 const {method,H,t,toe,heel,hf,gamma,gc,phi,efp,q,mu,qa,fc,fy,d,As,factor}=i;
 if(![H,t,toe,heel,hf,gamma,gc,phi,efp,q,mu,qa,fc,fy,d,As,factor].every(Number.isFinite)||!['rankine','fluid'].includes(method)||[H,t,toe,heel,hf,gamma,gc,qa,fc,fy,d,As,factor].some(v=>v<=0)||q<0||mu<0||mu>1||d>=1000*t||fc>69||fy>420||factor>3||(method==='rankine'&&(phi<=0||phi>=60))||(method==='fluid'&&efp<=0))throw Error('Invalid geometry, soil, material or load input. Check scope and positive dimensions.');
 const K=method==='rankine'?Math.tan(Math.PI/4-phi*Math.PI/360)**2:efp/gamma,B=toe+t+heel,Hv=H+hf,k=K*gamma;
 const Ws=gc*t*H,Wf=gc*B*hf,Wh=gamma*heel*H,N=Ws+Wf+Wh,Mr=Ws*(toe+t/2)+Wf*B/2+Wh*(toe+t+heel/2);
 const Pa=k*Hv**2/2,Pq=K*q*Hv,Fh=Pa+Pq,Mo=Pa*Hv/3+Pq*Hv/2,FSot=Mr/Mo,FSsl=mu*N/Fh;
 const Wq=q*heel,Nb=N+Wq,x=(Mr+Wq*(toe+t+heel/2)-Mo)/Nb,e=x-B/2;
 if(x<=0||x>=B)throw Error('Service resultant outside base; no compression-only equilibrium.');
 let qtoe=Nb/B*(1-6*e/B),qheel=Nb/B*(1+6*e/B),contact=B;
 if(Math.abs(e)>B/6){contact=3*(B/2-Math.abs(e));qtoe=e<0?2*Nb/contact:0;qheel=e>0?2*Nb/contact:0;}
 const Mu=factor*(k*H**3/6+K*q*H**2/2),Vu=factor*(k*H**2/2+K*q*H),psi=.006894757293168,a=As*fy/(.85*fc*1000),beta=Math.max(.65,.85-.05*Math.max(0,(fc/psi-4000)/1000)),eps=.003*(d-a/beta)/(a/beta);
 if(eps<fy/(29000000*psi)+.003)throw Error('Only tension-controlled stem flexure is implemented.');
 const phiMn=.9*As*fy*(d-a/2)/1e6,ls=Math.min(1,Math.sqrt(2/(1+d/254))),phiVc=.75*Math.min(5,8*ls*(As/(1000*d))**(1/3))*Math.sqrt(fc/psi)*psi*d;
 const r={K,B,Hv,Ws,Wf,Wh,N,Mr,Pa,Pq,Fh,Mo,FSot,FSsl,Nb,x,e,qtoe,qheel,contactRatio:contact/B,bearingRatio:Math.max(qtoe,qheel)/qa,Mu,Vu,phiMn,phiVc,flexRatio:Mu/phiMn,shearRatio:Vu/phiVc};
 if(!Object.values(r).every(Number.isFinite))throw Error('Nonfinite calculation.');return r;
}
