export type PunchInput={position:'interior'|'edge'|'corner';cx:number;cy:number;h:number;dx:number;dy:number;fc:number;Vu:number};
export const punchDefault:PunchInput={position:'interior',cx:400,cy:400,h:250,dx:210,dy:190,fc:30,Vu:500};
const psi=.006894757293168;
export function slabPunch(i:PunchInput){
 const {position,cx,cy,h,dx,dy,fc,Vu}=i;
 if(!['interior','edge','corner'].includes(position)||![cx,cy,h,dx,dy,fc,Vu].every(Number.isFinite)||Math.min(cx,cy,h,dx,dy)<=0||dx>=h||dy>=h||fc<17||fc>69||Vu<0)throw Error('Invalid geometry, effective depths, concrete or net shear.');
 const d=(dx+dy)/2,x=cx+(position==='interior'?d:d/2),y=cy+(position==='corner'?d/2:d),bo=position==='interior'?2*(x+y):position==='edge'?2*x+y:x+y;
 const beta=Math.max(cx,cy)/Math.min(cx,cy),alpha=position==='interior'?40:position==='edge'?30:20,ls=Math.min(1,Math.sqrt(2/(1+d/254))),sq=Math.min(Math.sqrt(fc/psi),100)*psi;
 const stresses=[4,2+4/beta,2+alpha*d/bo].map(k=>.75*ls*sq*k),vc=Math.min(...stresses),capacity=vc*bo*d/1000,stress=Vu*1000/(bo*d),ratio=Vu/capacity,shortfall=Math.max(0,Vu-capacity);
 if(![d,x,y,bo,beta,ls,vc,capacity,stress,ratio,shortfall].every(Number.isFinite)||capacity<=0)throw Error('Nonfinite or nonpositive resistance.');
 return {d,x,y,bo,beta,alpha,ls,stresses,vc,capacity,stress,ratio,shortfall,governing:stresses.indexOf(vc)+1};
}
