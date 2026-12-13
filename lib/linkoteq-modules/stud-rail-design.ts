// Independent, bounded interior direct-shear layout search. NOT an ACI/CSA code verification.
export const studProducts = {
 srl: {name:'SRL PSR',report:'ICC-ES ESR-2938',url:'https://icc-es.org/wp-content/uploads/report-directory/ESR-2938.pdf',revision:'April 2026 reissue; renewal March 2027',scope:'US IBC/ACI 318-19 references; Canadian acceptance not established',fy:350,headThickness:[.26,.33,.40,.47]},
 decon: {name:'DECON Studrails',report:'ICC-ES ESR-2494',url:'https://pohlconusa.com/fileadmin/user_upload/jordahl-group-usa_canada/jordahl-usa-documents/Approvals/ESR-2494_01.pdf',revision:'April 2026 revision; renewal September 2027',scope:'US evaluation scope; ACI 318-19 applicability must be separately established',fy:350,headThickness:[.21,.28,.35,.42]}
} as const;
export type ProductId=keyof typeof studProducts;
const diameters=[.375,.5,.625,.75],areas=[.110,.196,.307,.442],heads=[1.19,1.58,1.98,2.37];
export function studSize(product:ProductId,index:number){
 if(!Object.hasOwn(studProducts,product)||!Number.isInteger(index)||index<0||index>=4)throw Error('Unknown product or size.');
 const p=studProducts[product];return {index,diameter:diameters[index]*25.4,area:areas[index]*25.4**2,head:heads[index]*25.4,headThickness:p.headThickness[index]*25.4,fy:p.fy};
}
export type StudInput={product:ProductId;size:'auto'|number;edition:'ACI 318-19';cx:number;cy:number;h:number;d:number;Vu:number;topCover:number;bottomCover:number;assemblyHeight:number;minAssemblyHeight:number;first:number;spacing:number;minClear:number;maxFirst:number;maxSpacing:number;maxFirstGap:number;maxOtherGap:number;designFy:number;concreteStress:number;maxStress:number;outerStress:number;minAvOverS:number;maxRailsPerFace:number;maxRows:number;basis:string};
export type StudPoint={x:number;y:number;rail:number;row:number};
function points(cx:number,cy:number,nx:number,ny:number,first:number,s:number,rows:number){
 const out:StudPoint[]=[];let rail=0;for(const side of [-1,1])for(let j=0;j<ny;j++){rail++;for(let k=0;k<rows;k++)out.push({x:side*(cx/2+first+k*s),y:-cy/2+(j+.5)*cy/ny,rail,row:k+1});}
 for(const side of [-1,1])for(let j=0;j<nx;j++){rail++;for(let k=0;k<rows;k++)out.push({x:-cx/2+(j+.5)*cx/nx,y:side*(cy/2+first+k*s),rail,row:k+1});}return out;
}
function hullLength(cx:number,cy:number,nx:number,ny:number,r:number){
 const a=cx/nx/2,b=cy/ny/2;return 2*(cx-2*a+cy-2*b)+4*Math.hypot(r+a,r+b);
}
function gap(cx:number,cy:number,nx:number,ny:number,r:number){return Math.max(cx/nx,cy/ny,2*r+cx/(2*nx)+cy/(2*ny));}
export function designStudRails(i:StudInput){
 if(i.edition!=='ACI 318-19'||!Object.hasOwn(studProducts,i.product)||!i.basis.trim())throw Error('Select the US workflow and supply design basis evidence.');
 const {cx,cy,h,d,Vu,topCover,bottomCover,assemblyHeight,minAssemblyHeight,first,spacing,minClear,maxFirst,maxSpacing,maxFirstGap,maxOtherGap,designFy,concreteStress,maxStress,outerStress,minAvOverS,maxRailsPerFace,maxRows}=i;
 const vals=[cx,cy,h,d,Vu,topCover,bottomCover,assemblyHeight,minAssemblyHeight,first,spacing,minClear,maxFirst,maxSpacing,maxFirstGap,maxOtherGap,designFy,concreteStress,maxStress,outerStress,minAvOverS,maxRailsPerFace,maxRows];
 if(!vals.every(Number.isFinite)||Math.min(cx,cy,h,d,assemblyHeight,minAssemblyHeight,first,spacing,maxFirst,maxSpacing,maxFirstGap,maxOtherGap,designFy,outerStress)<=0||Math.min(Vu,topCover,bottomCover,minClear,concreteStress,minAvOverS)<0||maxStress<=concreteStress||d>=h||assemblyHeight<minAssemblyHeight||assemblyHeight>h-topCover-bottomCover||first>maxFirst||spacing>maxSpacing||designFy>studProducts[i.product].fy||!Number.isInteger(maxRailsPerFace)||maxRailsPerFace<1||maxRailsPerFace>12||!Number.isInteger(maxRows)||maxRows<1||maxRows>20)throw Error('Invalid dimensions, external design limits, product stress cap, evidence or search bounds.');
 const bo=2*(cx+cy+2*d),demand=Vu*1000/(bo*d),requiredAvOverS=Math.max(minAvOverS,Math.max(0,demand-concreteStress)*bo/designFy);
 const sizes=i.size==='auto'?[0,1,2,3]:[i.size];for(const k of sizes)studSize(i.product,k);
 type Candidate={size:ReturnType<typeof studSize>;nx:number;ny:number;rows:number;rails:number;total:number;last:number;firstGap:number;otherGap:number;minimumHeadCenterDistance:number;outerLowerBound:number;outerStressDemand:number;innerStressResistance:number;innerRatio:number;outerRatio:number;avOverS:number;steelIndex:number};
 let best:Candidate|null=null,feasible=0,evaluated=0;
 if(demand<=maxStress){for(const k of sizes){const size=studSize(i.product,k),clear=size.head+minClear;if(spacing<clear||assemblyHeight<=2*size.headThickness)continue;
 for(let nx=1;nx<=maxRailsPerFace;nx++)for(let ny=1;ny<=maxRailsPerFace;ny++){
 const rails=2*(nx+ny),avOverS=rails*size.area/spacing,firstGap=gap(cx,cy,nx,ny,first),minimumHeadCenterDistance=Math.min(nx>1?cx/nx:Infinity,ny>1?cy/ny:Infinity,Math.hypot(first+cx/(2*nx),first+cy/(2*ny)),spacing, cx+2*first,cy+2*first);
 if(firstGap>maxFirstGap||minimumHeadCenterDistance<clear||avOverS<requiredAvOverS)continue;
 const innerStressResistance=Math.min(maxStress,concreteStress+avOverS*designFy/bo);if(innerStressResistance<=0||demand>innerStressResistance)continue;
 for(let rows=1;rows<=maxRows;rows++){evaluated++;const last=first+(rows-1)*spacing,otherGap=gap(cx,cy,nx,ny,last),outerLowerBound=hullLength(cx,cy,nx,ny,last);if(otherGap>maxOtherGap||last<d/2||outerLowerBound<bo)continue;
 const outerStressDemand=Vu*1000/(outerLowerBound*d);if(outerStressDemand>outerStress)continue;
 const total=rails*rows,steelIndex=total*size.area,c:Candidate={size,nx,ny,rows,rails,total,last,firstGap,otherGap,minimumHeadCenterDistance,outerLowerBound,outerStressDemand,innerStressResistance,innerRatio:demand/innerStressResistance,outerRatio:outerStressDemand/outerStress,avOverS,steelIndex};feasible++;
 if(!best||steelIndex<best.steelIndex-1e-9||Math.abs(steelIndex-best.steelIndex)<1e-9&&total<best.total)best=c;
 }}}}
 if(![bo,demand,requiredAvOverS].every(Number.isFinite))throw Error('Nonfinite calculation.');
 return {bo,demand,requiredAvOverS,evaluated,feasible,reason:best?'Candidate found within entered limits':demand>maxStress?'Demand exceeds entered maximum reinforced stress':'No candidate in bounded search',candidate:best?{...best,points:points(cx,cy,best.nx,best.ny,first,spacing,best.rows)}:null};
}
