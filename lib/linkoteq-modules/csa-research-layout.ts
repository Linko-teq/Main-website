import {punchingPerimeter,type Geometry} from './punching-perimeter.ts';
import {layoutScreen,type LayoutInput} from './stud-layout-screen.ts';
import {csaConcreteResearch,csaEnvelope,csaAnchorageResearch,type Edition,type Load,type Anchorage} from './csa-punching-research.ts';
export type ResearchInput=Geometry&{edition:Edition;h:number;available:number;fc:number;lambda:number;phiC:number;external2019Stress?:number;loads:Load[];anchorage?:Anchorage;layout?:Pick<LayoutInput,'clear'|'endAllowance'|'first'|'spacing'|'outerOffset'|'maxFirst'|'maxSpacing'|'maxGap'|'maxEdgeGap'|'minAvOverS'|'concreteStress'|'maxStress'|'outerStress'|'maxRails'|'maxRows'>;evidence:string};
export function csaResearchLayout(i:ResearchInput){
 if(!Number.isFinite(i.h)||!Number.isFinite(i.available)||i.d>=i.h||i.available<i.d/2)throw Error('Invalid slab thickness or available distance.');
 const xmin=-i.cx/2-(i.position==='interior'?i.available:0),xmax=i.cx/2+i.available,ymin=-i.cy/2-(i.position==='corner'?0:i.available),ymax=i.cy/2+i.available;
 if(i.openings.some(o=>o.x-o.w/2<xmin||o.x+o.w/2>xmax||o.y-o.h/2<ymin||o.y+o.h/2>ymax))throw Error('Opening outside represented slab.');
 const inner=punchingPerimeter(i),envelope=csaEnvelope(inner,i.loads),concrete=csaConcreteResearch({...i,bo:inner.bo});
 const anchor=i.anchorage?csaAnchorageResearch(i.anchorage):null;
 if(i.anchorage&&i.anchorage.h!==i.h)throw Error('Anchor slab thickness differs.');
 const l=i.loads[0],a=i.anchorage;
 const layout=anchor?.eligible&&a&&i.layout&&i.evidence.trim()?layoutScreen({...i,...i.layout,Vu:l.Vu,Mx:l.Mx,My:l.My,gx:l.gx,gy:l.gy,topCover:a.topCover,bottomCover:a.bottomCover,minHeight:a.minHeight,minHeadRatio:anchor.ratioLimit,minHeadThickness:a.minThickness,profile:{name:a.productEvidence,diameter:a.diameter,headDiameter:Math.max(a.top.diameter,a.bottom.diameter),headThickness:Math.min(a.top.thickness,a.bottom.thickness),assemblyHeight:a.assemblyHeight,steelN:a.steelDesignN,headN:Math.min(a.top.designN,a.bottom.designN),weldN:a.railDesignN,developmentN:anchor.force}},s=>csaEnvelope(s,i.loads).governing):null;
 return {status:'NOT_VERIFIED_CODE_TEXT' as const,inner,envelope,concrete,ratio:envelope.governing.peak/concrete.stress,anchor,layout};
}
