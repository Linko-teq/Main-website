import {weldGroup,weldGroupICR,weldDefault,type WeldInput,type IcrBranch} from './steel-weld-group.ts';
export type {Segment,IcrBranch} from './steel-weld-group.ts';
export type CsaWeldInput=WeldInput&{phiW:number;weldCoeff:number};
export const csaWeldDefault:CsaWeldInput={...weldDefault,Fexx:490,phiW:.67,weldCoeff:.67};
function strength(i:CsaWeldInput){
 if(![i.phiW,i.weldCoeff].every(Number.isFinite)||i.phiW<=0||i.phiW>1||i.weldCoeff<=0||i.weldCoeff>1)throw Error('Invalid candidate weld strength factors.');
 return i.phiW*i.weldCoeff*i.Fexx*i.leg/Math.SQRT2;
}
/** Canadian candidate strength profile; shared elastic geometry only. */
export function csaWeldGroup(i:CsaWeldInput){
 const e=weldGroup(i),R=strength(i);
 if(!Number.isFinite(R)||R<=0)throw Error('Invalid Canadian weld resistance.');
 const ratio=e.critical.demand/R,required=e.critical.demand*Math.SQRT2/(i.phiW*i.weldCoeff*i.Fexx);
 if(![ratio,required].every(Number.isFinite))throw Error('Nonfinite candidate result.');
 return {...e,R,ratio,required};
}
/** Research-only ICR transfer: uniform scaling preserves equilibrium direction and centre. Not a CSA method verification. */
export function csaWeldICR(i:CsaWeldInput,directional=false,branch:IcrBranch='pre-peak'){
 const e=weldGroup(i),c=csaWeldGroup(i),r=weldGroupICR(i,directional,branch),k=c.R/e.R;
 return {...r,ratio:r.ratio===null?null:r.ratio/k,loadFactor:r.loadFactor===null?null:r.loadFactor*k,peakLine:r.peakLine===null?null:r.peakLine*k};
}
export type CsaBaseMetalInput={enabled:boolean;Fy:number;Fu:number;phiY:number;phiU:number;shearY:number;shearU:number;localAreaPerLength:number;localDemand:number;shearDemand:number;Agv:number;Anv:number;tensionDemand:number;Ag:number;An:number;U:number;blockDemand:number;Abgv:number;Abnv:number;Abnt:number;Ut:number};
export const csaBaseMetalDefault:CsaBaseMetalInput={enabled:false,Fy:350,Fu:450,phiY:.9,phiU:.75,shearY:.66,shearU:.6,localAreaPerLength:0,localDemand:0,shearDemand:0,Agv:0,Anv:0,tensionDemand:0,Ag:0,An:0,U:1,blockDemand:0,Abgv:0,Abnv:0,Abnt:0,Ut:1};
export function csaWeldBaseMetal(d:CsaBaseMetalInput){
 if(typeof d.enabled!=='boolean')throw Error('Invalid base metal mode.');
 if(!d.enabled)return null;
 if(Object.values(d).some(v=>typeof v==='number'&&!Number.isFinite(v))||d.Fy<=0||d.Fu<d.Fy||[d.phiY,d.phiU,d.shearY,d.shearU,d.U,d.Ut].some(x=>x<=0||x>1)||[d.localAreaPerLength,d.localDemand,d.shearDemand,d.Agv,d.Anv,d.tensionDemand,d.Ag,d.An,d.blockDemand,d.Abgv,d.Abnv,d.Abnt].some(x=>x<0)||d.An>d.Ag||d.Anv>d.Agv||d.Abnv>d.Abgv)throw Error('Invalid verified base metal areas, demands or factors.');
 const check=(name:string,R:number|null,demand:number,unit:string)=>({name,resistance:R,demand,unit,ratio:R!==null&&R>0?demand/R:null,exceeded:R!==null&&demand>R});
 const checks=[
  check('Local shear yielding per length',d.localAreaPerLength>0?d.phiY*d.shearY*d.Fy*d.localAreaPerLength:null,d.localDemand,'N/mm'),
  check('Local shear rupture per length',d.localAreaPerLength>0?d.phiU*d.shearU*d.Fu*d.localAreaPerLength:null,d.localDemand,'N/mm'),
  check('Gross shear yielding',d.Agv>0?d.phiY*d.shearY*d.Fy*d.Agv/1000:null,d.shearDemand,'kN'),
  check('Net shear rupture',d.Anv>0?d.phiU*d.shearU*d.Fu*d.Anv/1000:null,d.shearDemand,'kN'),
  check('Gross tension yielding',d.Ag>0?d.phiY*d.Fy*d.Ag/1000:null,d.tensionDemand,'kN'),
  check('Net tension rupture',d.An>0?d.phiU*d.Fu*d.U*d.An/1000:null,d.tensionDemand,'kN'),
  check('Block shear candidate',d.Abgv>0&&d.Abnv>0&&d.Abnt>0?d.phiU*(d.Ut*d.Fu*d.Abnt+Math.min(.6*(d.Fy+d.Fu)/2*d.Abgv,.6*d.Fu*d.Abnv))/1000:null,d.blockDemand,'kN')
 ];
 if(checks.some(c=>c.resistance!==null&&(!Number.isFinite(c.resistance)||c.resistance<=0||!Number.isFinite(c.ratio))))throw Error('Nonfinite base metal resistance or ratio.');
 return {checks,complete:checks.every(c=>c.ratio!==null),exceeded:checks.some(c=>c.exceeded)};
}
