export type MasonryPierInput={L:number;t:number;h:number;An:number;N:number;V:number;momentMode:'direct'|'top';M:number;mu:number;fvDesign:number;fbDesign:number};
export const masonryPierDefault:MasonryPierInput={L:1200,t:200,h:2400,An:180000,N:180,V:45,momentMode:'top',M:0,mu:.5,fvDesign:.35,fbDesign:2};
/** Independent mechanics screen. Design stresses and friction coefficient are externally verified inputs, not code defaults. */
export function masonryPier(i:MasonryPierInput){
 const {L,t,h,An,N,V,momentMode,M,mu,fvDesign,fbDesign}=i;
 if(![L,t,h,An,N,V,mu,fvDesign,fbDesign].every(Number.isFinite)||![L,t,h,An,fvDesign,fbDesign].every(v=>v>0)||An>L*t||N<0||mu<0||mu>1||!['direct','top'].includes(momentMode)||(momentMode==='direct'&&!Number.isFinite(M)))throw Error('Invalid dimensions, effective shear area, factored loads or externally verified resistance inputs.');
 const moment=momentMode==='direct'?M:V*h/1000,absM=Math.abs(moment),absV=Math.abs(V),e=N>0?absM*1000/N:null;
 const contact=e===null?'no compression':e>=L/2?'no equilibrium':e<=L/6?'full':'partial';
 const equilibrium=contact==='full'||contact==='partial';
 const contactLength=contact==='full'?L:contact==='partial'?3*(L/2-e!):0;
 const peakPressure=contact==='full'?1000*N/(t*L)*(1+6*e!/L):contact==='partial'?2000*N/(t*contactLength):null;
 const minPressure=contact==='full'?Math.max(0,1000*N/(t*L)*(1-6*e!/L)):contact==='partial'?0:null;
 const shearResistance=fvDesign*An/1000,slidingResistance=equilibrium?mu*N:0,shearStress=1000*absV/An;
 const ratio=(d:number,c:number)=>c>0?d/c:d===0?0:null;
 const shearRatio=ratio(absV,shearResistance),slidingRatio=ratio(absV,slidingResistance),bearingRatio=peakPressure===null?null:peakPressure/fbDesign;
 const ratios=[{name:'Masonry section shear (entered stress)',ratio:shearRatio},{name:'Base sliding (friction only)',ratio:slidingRatio},{name:'Base contact pressure',ratio:bearingRatio}];
 const governing=equilibrium&&ratios.every(r=>r.ratio!==null)?ratios.reduce((a,b)=>a.ratio!>=b.ratio!?a:b):null;
 if(![moment,contactLength,shearResistance,slidingResistance,shearStress,...[e,peakPressure,minPressure,shearRatio,slidingRatio,bearingRatio].filter(v=>v!==null)].every(Number.isFinite)||shearResistance<=0)throw Error('Nonfinite or degenerate result.');
 return {moment,e,contact,contactLength,peakPressure,minPressure,shearResistance,slidingResistance,shearStress,shearRatio,slidingRatio,bearingRatio,governing,compressionEdge:moment>0?'right':moment<0?'left':'uniform'};
}
