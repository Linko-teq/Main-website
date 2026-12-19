import {momentConnection,momentDefault} from './steel-moment-connection.ts';
export type MomentFamily='4E'|'4ES'|'8ES'|'BFP'|'RBS'|'WUF-W';
export type FamilyInput={family:MomentFamily;M:number;V:number;N:number;h:number;beamDepth:number;bf:number;tf:number;Fy:number;Fu:number;d:number;dh:number;dn:number;Fnv:number;Fnt:number;plateWidth:number;plateHeight:number;plateT:number;plateFy:number;plateFu:number;gage:number;offset:number;pitch:number;c:number;prying:number;flangeRows:number;endDistance:number;blockR:number;flangeCompressionR:number;webR:number;flangeWeldR:number;webWeldR:number;Zx:number;a:number;b:number;cut:number;Ry:number;Cpr:number;hingeShear:number;hingeDemand:number;probableReviewed:boolean};
export const familyDefault:FamilyInput={family:'4E',M:200,V:100,N:0,h:400,beamDepth:416,bf:200,tf:16,Fy:345,Fu:450,d:22,dh:24,dn:26,Fnv:372,Fnt:620,plateWidth:260,plateHeight:720,plateT:25,plateFy:345,plateFu:450,gage:140,offset:35,pitch:60,c:180,prying:0,flangeRows:3,endDistance:40,blockR:0,flangeCompressionR:0,webR:0,flangeWeldR:0,webWeldR:0,Zx:1400000,a:100,b:280,cut:40,Ry:1.1,Cpr:1.15,hingeShear:100,hingeDemand:0,probableReviewed:false};
/** Family geometry and selected mechanical screens, never AISC 358 prequalification. */
export function momentFamily(i:FamilyInput){
 if(!['4E','4ES','8ES','BFP','RBS','WUF-W'].includes(i.family)||Object.values(i).some(x=>typeof x==='number'&&!Number.isFinite(x))||typeof i.probableReviewed!=='boolean'||i.h<=0||i.beamDepth<=2*i.tf||i.bf<=0||i.tf<=0||i.Fy<=0||i.Fu<i.Fy||i.h>i.beamDepth||[i.blockR,i.flangeCompressionR,i.webR,i.flangeWeldR,i.webWeldR,i.prying].some(x=>x<0))throw Error('Invalid family, beam, load or external resistance.');
 const top=i.N/2+1000*i.M/i.h,bottom=i.N/2-1000*i.M/i.h,T=Math.max(0,top,bottom),C=Math.max(0,-top,-bottom),A=Math.max(T,C);
 const check=(name:string,demand:number,resistance:number|null,unit='kN')=>{if(!Number.isFinite(demand)||resistance!==null&&(!Number.isFinite(resistance)||resistance<=0))throw Error('Invalid resistance.');return {name,demand,resistance,unit,ratio:resistance===null?null:demand/resistance,exceeded:resistance!==null&&demand>resistance};};
 const ext=(name:string,demand:number,R:number)=>check(name,demand,R>0?R:null);
 const checks=[ext('Web shear path (external)',Math.abs(i.V),i.webR),ext('Flange compression path incl. stability (external)',C,i.flangeCompressionR),ext('Flange weld path (external)',A,i.flangeWeldR),ext('Web weld path (external)',Math.abs(i.V),i.webWeldR)];
 let endPlate:null|{rows:number[];count:number;minClear:number;stiffened:boolean;analysis:ReturnType<typeof momentConnection>}=null;
 let bfp:null|{boltCount:number;netPlate:number;netBeam:number;minClear:number;boltShear:number;bearing:number;flangeForce:number}=null;
 let rbs:null|{Znet:number;radius:number;hingeDistance:number;Mpr:number|null;faceMoment:number|null;faceFlangeForce:number|null}=null;
 const bolted=['4E','4ES','8ES','BFP'].includes(i.family);
 if(bolted&&(i.d<=0||i.dh<i.d||i.dn<i.dh||i.Fnv<=0||i.plateWidth<=0||i.plateT<=0||i.plateFy<=0||i.plateFu<i.plateFy||i.gage<=i.dh||i.plateWidth-i.gage<=i.dh))throw Error('Invalid bolt, hole, plate or gage geometry.');
 if(i.family==='4E'||i.family==='4ES'||i.family==='8ES'){
  if(i.offset<=i.dh/2||i.pitch<=i.dh||i.plateHeight<=i.beamDepth||i.plateWidth<i.bf||i.Fnt<=0||i.c<=0||i.c>i.beamDepth/2)throw Error('Invalid end-plate offsets or compression location.');
  const offsets=i.family==='8ES'?[i.offset,i.offset+i.pitch]:[i.offset];
  const ys=offsets.flatMap(o=>[i.h/2+i.tf/2+o,i.h/2-i.tf/2-o]);
  if(ys.some(y=>y<=0))throw Error('Interior rows cross beam centre.');
  const rows=ys.flatMap(y=>[-y,y]).sort((a,b)=>a-b);
  const verticalPitch=Math.min(...rows.slice(1).map((y,k)=>y-rows[k]));
  const minClear=Math.min(i.plateHeight/2-Math.max(...ys)-i.dh/2,verticalPitch-i.dh,(i.plateWidth-i.gage-i.dh)/2,i.gage-i.dh);
  if(minClear<=0)throw Error('Holes overlap or extend beyond plate.');
  const analysis=momentConnection({...momentDefault,M:i.M,V:i.V,N:i.N,h:i.h,rows,perRow:2,c:i.c,prying:i.prying,d:i.d,dh:i.dh,Fnv:i.Fnv,Fnt:i.Fnt,plateT:i.plateT,plateFy:i.plateFy,plateFu:i.plateFu,minClear,webShearR:i.webR,flangeCompressionR:i.flangeCompressionR,flangeWeldR:i.flangeWeldR,webWeldR:i.webWeldR});
  endPlate={rows,count:rows.length*2,minClear,stiffened:i.family!=='4E',analysis};
  checks.push(...analysis.checks.filter(x=>x.name.startsWith('Bolt direct')||x.name.startsWith('End plate bearing')||x.name.startsWith('Row ')).map(x=>({...x})));
 }else if(i.family==='BFP'){
  if(!Number.isInteger(i.flangeRows)||i.flangeRows<1||i.flangeRows>40||i.pitch<=i.dh||i.endDistance<=i.dh/2||i.bf-i.gage<=i.dh||i.plateWidth<=2*i.dn||i.bf<=2*i.dn)throw Error('Invalid two-column flange plate geometry.');
  const count=2*i.flangeRows,netPlate=(i.plateWidth-2*i.dn)*i.plateT,netBeam=(i.bf-2*i.dn)*i.tf,Ab=Math.PI*i.d*i.d/4;
  const minClear=Math.min(i.endDistance-i.dh/2,i.flangeRows>1?i.pitch-i.dh:Infinity,(Math.min(i.bf,i.plateWidth)-i.gage-i.dh)/2,i.gage-i.dh);
  const bearing=Math.min(.75*Math.min(1.2*minClear*i.plateT*i.plateFu,2.4*i.d*i.plateT*i.plateFu),.75*Math.min(1.2*minClear*i.tf*i.Fu,2.4*i.d*i.tf*i.Fu))/1000;
  const boltShear=.75*i.Fnv*Ab/1000;
  bfp={boltCount:count,netPlate,netBeam,minClear,boltShear,bearing,flangeForce:A};
  checks.push(check('Flange bolt direct shear (per bolt)',A/count,boltShear),check('Flange plate and beam flange bearing (per bolt)',A/count,bearing),check('Flange plate gross tensile yield',T,.9*i.plateFy*i.plateWidth*i.plateT/1000),check('Flange plate net rupture ceiling',T,.75*i.plateFu*netPlate/1000),check('Beam flange net rupture ceiling',T,.75*i.Fu*netBeam/1000),ext('Flange block shear path (external)',A,i.blockR));
 }else if(i.family==='RBS'){
  if(i.Zx<=0||i.a<0||i.b<=0||i.cut<=0||2*i.cut>=i.bf||i.Ry<1||i.Cpr<=0||i.hingeShear<0||i.hingeDemand<0)throw Error('Invalid RBS cut geometry or strength inputs.');
  const Znet=i.Zx-2*i.cut*i.tf*(i.beamDepth-i.tf),radius=(i.b*i.b+4*i.cut*i.cut)/(8*i.cut),hingeDistance=i.a+i.b/2;
  if(Znet<=0)throw Error('Reduced plastic modulus nonpositive.');
  const Mpr=i.probableReviewed?i.Ry*i.Cpr*i.Fy*Znet/1e6:null,faceMoment=Mpr===null?null:Mpr+i.hingeShear*hingeDistance/1000;
  rbs={Znet,radius,hingeDistance,Mpr,faceMoment,faceFlangeForce:faceMoment===null?null:faceMoment*1000/i.h+Math.abs(i.N)/2};
  checks.push(check('Reduced section plastic-yield ceiling (not member design)',i.hingeDemand,i.hingeDemand>0?.9*i.Fy*Znet/1e6:null,'kN·m'));
  if(rbs.faceFlangeForce!==null)checks.push(ext('Flange weld at illustrative probable face moment',rbs.faceFlangeForce,i.flangeWeldR));
 }else{
  checks.push(check('Beam flange gross tensile yielding',T,.9*i.Fy*i.bf*i.tf/1000));
 }
 return {top,bottom,T,C,checks,endPlate,bfp,rbs,exceeded:checks.some(x=>x.exceeded),unresolved:true,status:'REVIEW PENDING — NOT PREQUALIFIED'};
}
