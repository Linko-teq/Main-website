import {boltGroup,rectangular,type Point} from "./steel-bolt-group.ts";
export {rectangular};
export type CsaBoltInput={points:Point[];D:number;Fub:number;phiB:number;threadFactor:number;planes:1|2;Vx:number;Vy:number;Mz:number;Tu:number;slip:boolean;mu:number;pretension:number;slipPlanes:1|2;slipFactor:number;clampFactor:number;slipVx:number;slipVy:number;slipMz:number;plate:boolean;t:number;Fy:number;Fu:number;Dh:number;edgeLeft:number;edgeRight:number;edgeBottom:number;edgeTop:number;phiBr:number;bearingCoeff:number;tearCoeff:number;phiY:number;phiU:number;Ag:number;An:number;U:number;plateDemand:number;Agv:number;Anv:number;Ant:number;Ut:number;blockDemand:number};
export const csaBoltDefault:CsaBoltInput={points:rectangular(2,3,75,75),D:19.05,Fub:830,phiB:.8,threadFactor:.7,planes:1,Vx:0,Vy:150,Mz:15,Tu:20,slip:false,mu:.3,pretension:125,slipPlanes:1,slipFactor:1,clampFactor:1,slipVx:0,slipVy:120,slipMz:0,plate:true,t:12,Fy:350,Fu:450,Dh:22,edgeLeft:40,edgeRight:40,edgeBottom:40,edgeTop:40,phiBr:.8,bearingCoeff:3,tearCoeff:0,phiY:.9,phiU:.75,Ag:0,An:0,U:1,plateDemand:0,Agv:0,Anv:0,Ant:0,Ut:1,blockDemand:0};
const ratio=(d:number,r:number|null)=>r!==null&&r>0?d/r:null;
/** CSA S16:19 candidate, not normative verification. No AISC strength factors reused. */
export function csaBoltGroup(i:CsaBoltInput){
 if(Object.values(i).some(v=>typeof v==="number"&&!Number.isFinite(v))||i.D<=0||i.Fub<=0||i.phiB<=0||i.phiB>1||i.threadFactor<=0||i.threadFactor>1||i.Tu<0||![1,2].includes(i.planes)||typeof i.slip!=="boolean"||typeof i.plate!=="boolean")throw Error("Invalid bolt properties or loads.");
 // Reuse only the elastic force equilibrium algorithm, not its AISC resistance.
 const g=boltGroup({points:i.points,D:i.D,Fnv:1,planes:i.planes,Vx:i.Vx,Vy:i.Vy,Mz:i.Mz});
 const Ab=g.Ab,Vr=.6*i.phiB*i.threadFactor*i.planes*Ab*i.Fub/1000,Tr=.75*i.phiB*Ab*i.Fub/1000;
 const bolts=g.bolts.map(({index,x,y,fx,fy,F})=>{const shearRatio=F/Vr,tensionRatio=i.Tu/Tr,interaction=shearRatio**2+tensionRatio**2;return {index,x,y,fx,fy,F,shearRatio,tensionRatio,interaction,exceeded:interaction>1};});
 const critical=bolts.reduce((a,b)=>a.interaction>=b.interaction?a:b);
 let slip:null|{resistance:number;unreduced:number;demand:number;ratio:number|null;criticalIndex:number;exceeded:boolean}=null;
 if(i.slip){
  if(i.mu<=0||i.mu>.5||i.pretension<=0||i.slipFactor<=0||i.slipFactor>1||i.clampFactor<0||i.clampFactor>1||![1,2].includes(i.slipPlanes))throw Error("Invalid slip parameters. Supply independently verified combined slip and clamping factors.");
  const q=boltGroup({points:i.points,D:i.D,Fnv:1,planes:i.planes,Vx:i.slipVx,Vy:i.slipVy,Mz:i.slipMz});
  const unreduced=i.mu*i.pretension*i.slipPlanes*i.slipFactor,resistance=unreduced*i.clampFactor;
  slip={resistance,unreduced,demand:q.critical.F,ratio:ratio(q.critical.F,resistance),criticalIndex:q.critical.index,exceeded:q.critical.F>resistance};
 }
 let plate:null|{width:number;height:number;clear:number;bearing:number;tear:number|null;localRatio:number|null;bearingRatio:number|null;tearRatio:number|null;yielding:number|null;rupture:number|null;block:number|null;yieldRatio:number|null;ruptureRatio:number|null;blockRatio:number|null;pathsProvided:boolean}=null;
 if(i.plate){
  const {t,Fy,Fu,Dh}=i;
  if(t<=0||Fy<=0||Fu<Fy||Dh<i.D||[i.edgeLeft,i.edgeRight,i.edgeBottom,i.edgeTop].some(x=>x<=Dh/2)||[i.phiBr,i.phiY,i.phiU,i.U,i.Ut].some(x=>x<=0||x>1)||i.bearingCoeff<=0||i.tearCoeff<0||[i.Ag,i.An,i.Agv,i.Anv,i.Ant,i.plateDemand,i.blockDemand].some(x=>x<0)||i.An>i.Ag||i.Anv>i.Agv)throw Error("Invalid plate or independently established path inputs.");
  let pitch=Infinity;for(let a=0;a<i.points.length;a++)for(let b=a+1;b<i.points.length;b++)pitch=Math.min(pitch,Math.hypot(i.points[a].x-i.points[b].x,i.points[a].y-i.points[b].y));
  if(pitch<=Dh)throw Error("Holes touch or overlap.");
  const width=Math.max(...i.points.map(p=>p.x))-Math.min(...i.points.map(p=>p.x))+i.edgeLeft+i.edgeRight,height=Math.max(...i.points.map(p=>p.y))-Math.min(...i.points.map(p=>p.y))+i.edgeBottom+i.edgeTop,clear=Math.min(i.edgeLeft-Dh/2,i.edgeRight-Dh/2,i.edgeBottom-Dh/2,i.edgeTop-Dh/2,pitch-Dh);
  const bearing=i.bearingCoeff*i.phiBr*t*i.D*Fu/1000,tear=i.tearCoeff>0?i.tearCoeff*i.phiBr*t*clear*Fu/1000:null;
  const yielding=i.Ag>0?i.phiY*Fy*i.Ag/1000:null,rupture=i.An>0?i.phiU*Fu*i.U*i.An/1000:null;
  // Candidate Canadian average shear stress expression. Additional net shear cap is a conservative screen, not a claimed CSA clause.
  const block=i.Agv>0&&i.Anv>0&&i.Ant>0?i.phiU*(i.Ut*Fu*i.Ant+Math.min(.6*(Fy+Fu)/2*i.Agv,.6*Fu*i.Anv))/1000:null;
  plate={width,height,clear,bearing,tear,localRatio:tear===null?null:ratio(critical.F,Math.min(bearing,tear)),bearingRatio:ratio(critical.F,bearing),tearRatio:ratio(critical.F,tear),yielding,rupture,block,yieldRatio:ratio(i.plateDemand,yielding),ruptureRatio:ratio(i.plateDemand,rupture),blockRatio:ratio(i.blockDemand,block),pathsProvided:tear!==null&&yielding!==null&&rupture!==null&&block!==null};
 }
 if(![Vr,Tr,critical.interaction].every(Number.isFinite)||Vr<=0||Tr<=0)throw Error("Nonfinite bolt resistance.");
 return {Ab,Vr,Tr,cx:g.cx,cy:g.cy,J:g.J,sumX:g.sumX,sumY:g.sumY,sumM:g.sumM,bolts,critical,slip,plate};
}
