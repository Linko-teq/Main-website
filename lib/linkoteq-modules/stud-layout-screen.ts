import {punchingPerimeter,punchingDemand,type Geometry,type Point,type Segment} from './punching-perimeter.ts';
export type StudProfile={name:string;diameter:number;headDiameter:number;headThickness:number;assemblyHeight:number;steelN:number;headN:number;weldN:number;developmentN:number};
export type LayoutInput=Geometry&{h:number;Vu:number;Mx:number;My:number;gx:number;gy:number;available:number;topCover:number;bottomCover:number;minHeight:number;minHeadRatio:number;minHeadThickness:number;clear:number;endAllowance:number;first:number;spacing:number;outerOffset:number;maxFirst:number;maxSpacing:number;maxGap:number;maxEdgeGap:number;minAvOverS:number;concreteStress:number;maxStress:number;outerStress:number;maxRails:number;maxRows:number;profile:StudProfile;evidence:string};
export type Stud=Point&{rail:number;row:number;face:number;effective:boolean};
const len=(s:Segment)=>Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y);
const on=(p:Point,s:Segment)=>Math.abs((s.b.x-s.a.x)*(p.y-s.a.y)-(s.b.y-s.a.y)*(p.x-s.a.x))<=1e-6*len(s)&&p.x>=Math.min(s.a.x,s.b.x)-1e-6&&p.x<=Math.max(s.a.x,s.b.x)+1e-6&&p.y>=Math.min(s.a.y,s.b.y)-1e-6&&p.y<=Math.max(s.a.y,s.b.y)+1e-6;
export function layoutScreen(i:LayoutInput, demandOverride?: (section:ReturnType<typeof punchingPerimeter>)=>ReturnType<typeof punchingDemand>){
 const {profile:p,cx,cy,d,h,first,spacing,available,outerOffset}=i;
 const nums=[cx,cy,d,h,i.Vu,i.Mx,i.My,i.gx,i.gy,available,i.topCover,i.bottomCover,i.minHeight,i.minHeadRatio,i.minHeadThickness,i.clear,i.endAllowance,first,spacing,outerOffset,i.maxFirst,i.maxSpacing,i.maxGap,i.maxEdgeGap,i.minAvOverS,i.concreteStress,i.maxStress,i.outerStress,i.maxRails,i.maxRows,p.diameter,p.headDiameter,p.headThickness,p.assemblyHeight,p.steelN,p.headN,p.weldN,p.developmentN];
 if(!nums.every(Number.isFinite)||Math.min(cx,cy,d,h,available,i.minHeight,i.minHeadRatio,i.minHeadThickness,first,spacing,outerOffset,i.maxFirst,i.maxSpacing,i.maxGap,i.maxEdgeGap,i.outerStress,p.diameter,p.headDiameter,p.headThickness,p.assemblyHeight,p.steelN,p.headN,p.weldN,p.developmentN)<=0||Math.min(i.Vu,i.topCover,i.bottomCover,i.clear,i.endAllowance,i.minAvOverS,i.concreteStress)<0||d>=h||i.maxStress<=i.concreteStress||!Number.isInteger(i.maxRails)||i.maxRails<1||i.maxRails>8||!Number.isInteger(i.maxRows)||i.maxRows<1||i.maxRows>12||!i.evidence.trim()||!p.name.trim())throw Error('Invalid inputs or missing design evidence.');
 const area=Math.PI*p.diameter**2/4,headRatio=(p.headDiameter/p.diameter)**2,force=Math.min(p.steelN,p.headN,p.weldN,p.developmentN),anchor={area,headRatio,force,governing:['steel','head','weld/rail','development'][[p.steelN,p.headN,p.weldN,p.developmentN].indexOf(force)],fit:p.assemblyHeight>=i.minHeight&&p.assemblyHeight<=h-i.topCover-i.bottomCover&&p.assemblyHeight>2*p.headThickness&&p.headDiameter>p.diameter&&headRatio>=i.minHeadRatio&&p.headThickness>=i.minHeadThickness};
 const inner=punchingPerimeter(i),load=(s:ReturnType<typeof punchingPerimeter>)=>demandOverride?demandOverride(s):punchingDemand(s,i.Vu,i.Mx,i.My,i.gx,i.gy),demand=load(inner),radius=p.headDiameter/2+i.clear,margin=radius+i.endAllowance;
 const xMin=-cx/2-(i.position==='interior'?available:0),xMax=cx/2+available,yMin=-cy/2-(i.position==='corner'?0:available),yMax=cy/2+available;
 const allowed=(a:Point,b:Point)=>{const loX=Math.min(a.x,b.x)-margin,hiX=Math.max(a.x,b.x)+margin,loY=Math.min(a.y,b.y)-margin,hiY=Math.max(a.y,b.y)+margin;return loX>=xMin&&hiX<=xMax&&loY>=yMin&&hiY<=yMax&&!i.openings.some(o=>loX<=o.x+o.w/2&&hiX>=o.x-o.w/2&&loY<=o.y+o.h/2&&hiY>=o.y-o.h/2);};
 type Candidate={nx:number;ny:number;rows:number;rails:number;total:number;points:Stud[];last:number;outerOffset:number;outerRatio:number;innerRatio:number;worstInnerRatio:number;maxForce:number;minAvOverS:number;outerBo:number;outerPeak:number;sections:{offset:number;bo:number;peak:number;ratio:number}[]};
 let best:Candidate|null=null,evaluated=0,feasible=0;
 if(anchor.fit&&first<=i.maxFirst&&spacing<=i.maxSpacing&&spacing>=p.headDiameter+i.clear&&demand.peak<=i.maxStress){
 for(let rows=1;rows<=i.maxRows;rows++){
 const last=first+(rows-1)*spacing,out=last+outerOffset;if(last<d/2||out>available)continue;
 const outer=punchingPerimeter(i,out),od=load(outer),outerRatio=od.peak/i.outerStress;if(outerRatio>1)continue;
 const rings=Array.from({length:rows},(_,j)=>punchingPerimeter(i,first+j*spacing));
 for(let nx=1;nx<=i.maxRails;nx++)for(let ny=1;ny<=i.maxRails;ny++){
 evaluated++;const pts:Stud[]=[];let rails=0;
 // Face order follows the existing full rectangular path; omit represented free faces.
 const faceIndices=i.position==='interior'?[0,1,2,3]:i.position==='edge'?[0,1,2]:[1,2];
 for(let f=0;f<faceIndices.length;f++){const side=faceIndices[f],n=side%2===0?nx:ny;
 for(let k=0;k<n;k++){const t=(k+.5)/n,coords=rings.map((r,j)=>{const off=first+j*spacing;return side===0?{x:-cx/2+t*cx,y:-cy/2-off}:side===1?{x:cx/2+off,y:-cy/2+t*cy}:side===2?{x:cx/2-t*cx,y:cy/2+off}:{x:-cx/2-off,y:cy/2-t*cy};});
 if(!allowed(coords[0],coords[rows-1]))continue;rails++;coords.forEach((v,j)=>pts.push({...v,rail:rails,row:j+1,face:f,effective:rings[j].segments.some(s=>on(v,s))}));}}
 if(!rails)continue;let clash=false;for(let a=0;a<pts.length&&!clash;a++)for(let b=a+1;b<pts.length;b++)if(Math.hypot(pts[a].x-pts[b].x,pts[a].y-pts[b].y)<p.headDiameter+i.clear-1e-8){clash=true;break;}if(clash)continue;
 let minDensity=Infinity,minAvOverS=Infinity,ok=true;
 for(let j=0;j<rows&&ok;j++){const ring=rings[j],rp=pts.filter(v=>v.row===j+1&&v.effective),total=rp.length;minAvOverS=Math.min(minAvOverS,total*area/spacing);let base=0;const path:number[]=[];
 for(let f=0;f<ring.full.length;f++){const seg=ring.full[f],L=len(seg),onFace=rp.filter(v=>v.face===f);minDensity=Math.min(minDensity,onFace.length/(L*spacing));for(const v of onFace)path.push(base+Math.hypot(v.x-seg.a.x,v.y-seg.a.y));base+=L;}
 path.sort((a,b)=>a-b);if(!path.length){ok=false;break;}const gaps=path.slice(1).map((x,k)=>x-path[k]);if(i.position==='interior')gaps.push(base-path[path.length-1]+path[0]);else if(path[0]>i.maxEdgeGap||base-path[path.length-1]>i.maxEdgeGap)ok=false;if(gaps.some(g=>g>i.maxGap))ok=false;}
 if(!ok||minDensity<=0||minAvOverS<i.minAvOverS)continue;
 const resistance=Math.min(i.maxStress,i.concreteStress+minDensity*force),sections=[inner,...rings.filter(r=>r.offset>d/2)].map(r=>{const peak=load(r).peak;return {offset:r.offset,bo:r.bo,peak,ratio:peak/resistance};}),worstInnerRatio=Math.max(...sections.map(s=>s.ratio)),maxForce=Math.max(0,...sections.map(s=>(s.peak-i.concreteStress)/minDensity));if(worstInnerRatio>1||maxForce>force)continue;
 const c:Candidate={nx,ny,rows,rails,total:pts.length,points:pts,last,outerOffset:out,outerRatio,innerRatio:sections[0].ratio,worstInnerRatio,maxForce,minAvOverS,outerBo:outer.bo,outerPeak:od.peak,sections};feasible++;if(!best||c.total<best.total||c.total===best.total&&c.rails<best.rails)best=c;
 }}}
 return {anchor,inner,demand,evaluated,feasible,candidate:best,reason:best?'Candidate within entered screening limits':!anchor.fit?'Assembly/head geometry outside entered limits':demand.peak>i.maxStress?'Demand above entered maximum':'No candidate in bounded search'};
}
