import {punchingPerimeter,punchingDemand,type Geometry} from './punching-perimeter.ts';
export type CsaPunchInput=Geometry&{Vu:number;Mx:number;My:number;gx:number;gy:number;designConcreteStress:number};
/** CSA workflow uses externally verified design resistance, never ACI resistance coefficients. */
export function csaPunch(i:CsaPunchInput){
 if(!Number.isFinite(i.designConcreteStress)||i.designConcreteStress<=0)throw Error('Supply verified CSA design stress including resistance factors.');
 const perimeter=punchingPerimeter(i),demand=punchingDemand(perimeter,i.Vu,i.Mx,i.My,i.gx,i.gy);return {perimeter,demand,capacity:i.designConcreteStress*perimeter.bo*i.d/1000,ratio:demand.peak/i.designConcreteStress};
}
