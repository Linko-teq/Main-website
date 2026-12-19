import {punchingPerimeter,punchingDemand,type Geometry} from './punching-perimeter.ts';
export type AdvancedPunchInput=Geometry&{fc:number;Vu:number;Mx:number;My:number;gx:number;gy:number};
export function advancedPunch(i:AdvancedPunchInput){
 if(!Number.isFinite(i.fc)||i.fc<17||i.fc>69)throw Error('Outside normal weight candidate strength range.');
 const p=punchingPerimeter(i),demand=punchingDemand(p,i.Vu,i.Mx,i.My,i.gx,i.gy),psi=.006894757293168,beta=Math.max(i.cx,i.cy)/Math.min(i.cx,i.cy),alpha=i.position==='interior'?40:i.position==='edge'?30:20,ls=Math.min(1,Math.sqrt(2/(1+i.d/254)));
 const vc=.75*ls*Math.min(Math.sqrt(i.fc/psi),100)*psi*Math.min(4,2+4/beta,2+alpha*i.d/p.bo);
 return {perimeter:p,demand,vc,capacity:vc*p.bo*i.d/1000,ratio:demand.peak/vc};
}
