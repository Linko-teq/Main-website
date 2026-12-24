export type Edition = 'CSA A23.3-19' | 'CSA A23.3-24';
export type Position = 'interior' | 'edge' | 'corner';
export type Section = {bo:number; d:number; X:number; Y:number; Ixx:number; Iyy:number; Ixy:number; det:number; segments:{a:{x:number;y:number};b:{x:number;y:number}}[]};
export type Load = {id:string; Vu:number; Mx:number; My:number; gx:number; gy:number; refX:number; refY:number};
const finite = (...v:number[]) => v.every(Number.isFinite);
export function csaConcreteResearch(i:{edition:Edition;position:Position;cx:number;cy:number;d:number;bo:number;fc:number;lambda:number;phiC:number;external2019Stress?:number}) {
 const {edition,position,cx,cy,d,bo,fc,lambda,phiC}=i;
 if(!['CSA A23.3-19','CSA A23.3-24'].includes(edition)||!['interior','edge','corner'].includes(position)||!finite(cx,cy,d,bo,fc,lambda,phiC)||Math.min(cx,cy,d,bo,fc,lambda,phiC)<=0||lambda>1||phiC>1)throw Error('Invalid CSA research inputs.');
 if(edition==='CSA A23.3-19'){
  const stress=i.external2019Stress;
  if(stress===undefined||!finite(stress)||stress<=0)throw Error('CSA 2019: independently established design stress required; no 2024 fallback.');
  return {stress,capacityKN:stress*bo*d/1000,sizeEffect:null,terms:null,source:'EXTERNAL_2019' as const};
 }
 const beta=Math.max(cx,cy)/Math.min(cx,cy),alpha=position==='interior'?4:position==='edge'?3:2,sizeEffect=Math.min(1,1300/(1000+d)),q=sizeEffect*lambda*phiC*Math.sqrt(fc);
 const terms=[.19*(1+2/beta),.19+alpha*d/bo,.38].map(v=>v*q),stress=Math.min(...terms);
 return {stress,capacityKN:stress*bo*d/1000,sizeEffect,terms,source:'SECONDARY_2024_UNVERIFIED' as const};
}
/** Physical right-hand moments about reference; +Vu in +z. Fractions applied after translation. Thin-line diagnostic, not CSA-defined J or gamma. */
export function csaMomentResearch(p:Section,l:Load){
 if(!l.id.trim()||!finite(l.Vu,l.Mx,l.My,l.gx,l.gy,l.refX,l.refY,p.bo,p.d,p.X,p.Y,p.Ixx,p.Iyy,p.Ixy,p.det)||l.Vu<0||Math.min(p.bo,p.d,p.Ixx,p.Iyy,p.det)<=0||p.det<=1e-12*p.Ixx*p.Iyy||l.gx<0||l.gx>1||l.gy<0||l.gy>1||!p.segments.length)throw Error('Invalid section or load combination.');
 const mxG=l.Mx*1e6+(l.refY-p.Y)*l.Vu*1000,myG=l.My*1e6-(l.refX-p.X)*l.Vu*1000;
 const mx=l.gx*mxG,my=-l.gy*myG,ky=(mx*p.Iyy-my*p.Ixy)/p.det,kx=(my*p.Ixx-mx*p.Ixy)/p.det,avg=l.Vu*1000/(p.bo*p.d);
 const points=p.segments.flatMap(s=>[s.a,s.b]).map(v=>({...v,stress:avg+kx*(v.x-p.X)+ky*(v.y-p.Y)}));
 const peak=Math.max(...points.map(v=>Math.abs(v.stress))),min=Math.min(...points.map(v=>v.stress));if(!finite(peak,min,avg,kx,ky,mxG,myG))throw Error('Nonfinite demand.');
 return {avg,peak,min,kx,ky,mx,my,points,mxG,myG,loadId:l.id};
}
export function csaEnvelope(p:Section,loads:Load[]){
 if(!loads.length||loads.length>50||new Set(loads.map(l=>l.id)).size!==loads.length)throw Error('Supply 1–50 distinct simultaneous load combinations.');
 const cases=loads.map(l=>csaMomentResearch(p,l));return {cases,governing:cases.reduce((a,b)=>a.peak>=b.peak?a:b)};
}
export type Head={diameter:number;thickness:number;mechanical:boolean;designN:number;nominalProofN:number};
export type Anchorage={diameter:number;fy:number;assemblyHeight:number;h:number;topCover:number;bottomCover:number;minHeight:number;minThickness:number;minRatio:number;astmRequired:boolean;top:Head;bottom:Head;steelDesignN:number;railDesignN:number;productEvidence:string;proofEvidence:string};
export function csaAnchorageResearch(i:Anchorage){
 const {diameter,fy,assemblyHeight,h,topCover,bottomCover,minHeight,minThickness,minRatio,top,bottom,steelDesignN,railDesignN}=i;
 const dims=[diameter,fy,assemblyHeight,h,minHeight,minThickness,minRatio,top.diameter,top.thickness,bottom.diameter,bottom.thickness];
 if(!finite(...dims,topCover,bottomCover,steelDesignN,railDesignN,top.designN,bottom.designN,top.nominalProofN,bottom.nominalProofN)||Math.min(...dims)<=0||Math.min(topCover,bottomCover,steelDesignN,railDesignN,top.designN,bottom.designN,top.nominalProofN,bottom.nominalProofN)<0)throw Error('Invalid head or assembly data.');
 const area=Math.PI*diameter**2/4,yieldN=area*fy,ratioLimit=Math.max(minRatio,i.astmRequired?10:0),head=(v:Head)=>({ratio:(v.diameter/diameter)**2,geometry:v.diameter>diameter&&(v.diameter/diameter)**2>=ratioLimit&&v.thickness>=minThickness,mechanical:v.mechanical,proof:v.nominalProofN>=yieldN,designN:v.designN});
 const t=head(top),b=head(bottom),heightFit=assemblyHeight>=minHeight&&assemblyHeight<=h-topCover-bottomCover&&assemblyHeight>top.thickness+bottom.thickness;
 const force=Math.min(steelDesignN,railDesignN,t.designN,b.designN),evidence=!!i.productEvidence.trim()&&!!i.proofEvidence.trim();
 const eligible=heightFit&&t.geometry&&b.geometry&&t.mechanical&&b.mechanical&&t.proof&&b.proof&&force>0&&evidence;
 return {area,yieldN,ratioLimit,top:t,bottom:b,heightFit,force,evidence,eligible,status:'NOT_VERIFIED_CODE_TEXT' as const};
}
