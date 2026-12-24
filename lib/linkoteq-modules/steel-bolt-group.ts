export type Point={x:number;y:number};
export type GroupInput={points:Point[];D:number;Fnv:number;planes:1|2;Vx:number;Vy:number;Mz:number};
export function rectangular(nx:number,ny:number,sx:number,sy:number):Point[]{
 if(!Number.isInteger(nx)||!Number.isInteger(ny)||nx<1||ny<1||nx*ny>100||!Number.isFinite(sx)||!Number.isFinite(sy)||sx<=0||sy<=0)throw Error('Invalid grid. Use 1–100 bolts and positive spacing.');
 return Array.from({length:nx*ny},(_,k)=>({x:(k%nx)*sx,y:Math.floor(k/nx)*sy}));
}
export const groupDefault:GroupInput={points:rectangular(2,3,75,75),D:19.05,Fnv:372,planes:1,Vx:0,Vy:200,Mz:40};
export function boltGroup(i:GroupInput){
 const {points,D,Fnv,planes,Vx,Vy,Mz}=i,n=points.length;
 if(n<1||n>100||![D,Fnv,Vx,Vy,Mz].every(Number.isFinite)||D<=0||Fnv<=0||![1,2].includes(planes)||points.some(p=>![p.x,p.y].every(Number.isFinite)))throw Error('Invalid bolt properties, coordinates or load.');
 for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(Math.hypot(points[a].x-points[b].x,points[a].y-points[b].y)<D)throw Error('Bolt centers overlap nominal bolt diameter; check spacing separately.');
 const cx=points.reduce((s,p)=>s+p.x,0)/n,cy=points.reduce((s,p)=>s+p.y,0)/n,rel=points.map(p=>({x:p.x-cx,y:p.y-cy})),J=rel.reduce((s,p)=>s+p.x*p.x+p.y*p.y,0);
 if(J===0&&Mz!==0)throw Error('A single bolt cannot resist in-plane group moment.');
 const Ab=Math.PI*D*D/4,R=.75*Fnv*Ab*planes/1000,k=J===0?0:Mz*1000/J;
 const bolts=rel.map((p,index)=>{const fx=Vx/n-k*p.y,fy=Vy/n+k*p.x,F=Math.hypot(fx,fy);return {...p,index,fx,fy,F,ratio:F/R};});
 const critical=bolts.reduce((a,b)=>a.F>=b.F?a:b),sumX=bolts.reduce((s,b)=>s+b.fx,0),sumY=bolts.reduce((s,b)=>s+b.fy,0),sumM=bolts.reduce((s,b)=>s+b.x*b.fy-b.y*b.fx,0)/1000;
 if(![cx,cy,J,R,critical.ratio,sumX,sumY,sumM].every(Number.isFinite)||R<=0)throw Error('Nonfinite result.');
 return {cx,cy,J,Ab,R,bolts,critical,sumX,sumY,sumM,concentric:n*R};
}

/** LRFD candidate extension. User verifies AISC 360-22 and RCSC applicability, material and load inputs. */
export type GroupDesignInput={Fnt:number;Tu:number;slip:boolean;mu:number;pretension:number;fillFactor:number;slipPlanes:1|2;holeFactor:number;slipVx:number;slipVy:number;slipMz:number;slipTu:number;plate:boolean;thickness:number;Fy:number;Fu:number;holeDiameter:number;edgeLeft:number;edgeRight:number;edgeBottom:number;edgeTop:number;deformation:boolean;plateDemand:number;Ag:number;An:number;U:number;blockDemand:number;Agv:number;Anv:number;Ant:number;Ubs:number};
export const groupDesignDefault:GroupDesignInput={Fnt:620,Tu:20,slip:false,mu:.3,pretension:125,fillFactor:1,slipPlanes:1,holeFactor:1,slipVx:0,slipVy:150,slipMz:0,slipTu:0,plate:true,thickness:12,Fy:345,Fu:450,holeDiameter:22,edgeLeft:40,edgeRight:40,edgeBottom:40,edgeTop:40,deformation:true,plateDemand:0,Ag:0,An:0,U:1,blockDemand:0,Agv:0,Anv:0,Ant:0,Ubs:1};
const ratioOrNull=(d:number,r:number)=>r>0?d/r:null;
export function boltGroupDesign(i:GroupInput,d:GroupDesignInput){
 const g=boltGroup(i);
 if(Object.values(d).some(v=>typeof v==="number"&&!Number.isFinite(v))||d.Fnt<=0||d.Tu<0||typeof d.slip!=="boolean"||typeof d.plate!=="boolean"||typeof d.deformation!=="boolean")throw Error("Invalid extension properties.");
 // Tu is the maximum independently verified tensile demand per bolt, including prying if present.
 const tension=g.Ab*.75*d.Fnt/1000;
 const bolts=g.bolts.map(b=>{
  const frv=b.F*1000/(g.Ab*i.planes),FntAdjusted=Math.max(0,Math.min(d.Fnt,1.3*d.Fnt-d.Fnt*frv/(.75*i.Fnv))),Rt=.75*FntAdjusted*g.Ab/1000;
  const tr=ratioOrNull(d.Tu,Rt),interaction=Math.max(b.ratio,tr??(d.Tu>0?Infinity:0));
  return {...b,frv,FntAdjusted,Rt,tensionRatio:tr,interaction:Number.isFinite(interaction)?interaction:null,overLimit:b.ratio>1||d.Tu>Rt};
 });
 const interaction={tensionResistance:tension,tensionDemand:d.Tu,bolts,maxRatio:bolts.some(b=>b.interaction===null)?null:Math.max(...bolts.map(b=>b.interaction!)),exceeded:bolts.some(b=>b.overLimit)};
 let slip:null|{resistance:number;unreduced:number;clampFactor:number;criticalDemand:number;ratio:number|null;exceeded:boolean;criticalIndex:number}=null;
 if(d.slip){
  if(d.mu<=0||d.mu>.5||d.pretension<=0||d.fillFactor<=0||d.fillFactor>1||![1,2].includes(d.slipPlanes)||d.holeFactor<=0||d.holeFactor>1||d.slipTu<0)throw Error("Invalid slip parameters; use verified surface, pretension, filler and hole factors.");
  const demand=boltGroup({...i,Vx:d.slipVx,Vy:d.slipVy,Mz:d.slipMz});
  const Du=1.13,clampFactor=Math.max(0,1-d.slipTu/(Du*d.pretension)),unreduced=d.holeFactor*d.mu*Du*d.fillFactor*d.pretension*d.slipPlanes,resistance=unreduced*clampFactor;
  slip={resistance,unreduced,clampFactor,criticalDemand:demand.critical.F,ratio:ratioOrNull(demand.critical.F,resistance),exceeded:demand.critical.F>resistance,criticalIndex:demand.critical.index};
 }
 let plate:null|{width:number;height:number;minClear:number;minPitch:number|null;bearing:number;tearout:number;localResistance:number;localRatio:number|null;localExceeded:boolean;yielding:number|null;rupture:number|null;block:number|null;yieldRatio:number|null;ruptureRatio:number|null;blockRatio:number|null;pathsProvided:boolean}=null;
 if(d.plate){
  const {thickness:t,Fy,Fu,holeDiameter:Dh,edgeLeft,edgeRight,edgeBottom,edgeTop}=d;
  if(t<=0||Fy<=0||Fu<Fy||Dh<i.D||[edgeLeft,edgeRight,edgeBottom,edgeTop].some(e=>e<=Dh/2)||[d.plateDemand,d.Ag,d.An,d.blockDemand,d.Agv,d.Anv,d.Ant].some(v=>v<0)||d.U<=0||d.U>1||d.Ubs<=0||d.Ubs>1||d.An>d.Ag||d.Anv>d.Agv)throw Error("Invalid plate, hole, edge or verified failure-path inputs.");
  const width=Math.max(...i.points.map(p=>p.x))-Math.min(...i.points.map(p=>p.x))+edgeLeft+edgeRight,height=Math.max(...i.points.map(p=>p.y))-Math.min(...i.points.map(p=>p.y))+edgeBottom+edgeTop;
  let minPitch=Infinity;for(let a=0;a<i.points.length;a++)for(let b=a+1;b<i.points.length;b++)minPitch=Math.min(minPitch,Math.hypot(i.points[a].x-i.points[b].x,i.points[a].y-i.points[b].y));
  if(minPitch<=Dh)throw Error("Plate holes overlap or touch.");
  // Lower-bound screening using the minimum clear ligament in any direction, not a directional code path.
  const minClear=Math.min(edgeLeft-Dh/2,edgeRight-Dh/2,edgeBottom-Dh/2,edgeTop-Dh/2,minPitch-Dh);
  const bearing=.75*(d.deformation?2.4:3)*i.D*t*Fu/1000,tearout=.75*(d.deformation?1.2:1.5)*minClear*t*Fu/1000,localResistance=Math.min(bearing,tearout);
  // User supplies verified critical paths and concurrent tensile resultants, not automatically inferred from group forces.
  const yielding=d.Ag>0?.9*Fy*d.Ag/1000:null,rupture=d.An>0?.75*Fu*d.U*d.An/1000:null,block=d.Agv>0&&d.Anv>0&&d.Ant>0?.75*Math.min(.6*Fu*d.Anv+d.Ubs*Fu*d.Ant,.6*Fy*d.Agv+d.Ubs*Fu*d.Ant)/1000:null;
  plate={width,height,minClear,minPitch:Number.isFinite(minPitch)?minPitch:null,bearing,tearout,localResistance,localRatio:ratioOrNull(g.critical.F,localResistance),localExceeded:g.critical.F>localResistance,yielding,rupture,block,yieldRatio:yielding===null?null:ratioOrNull(d.plateDemand,yielding),ruptureRatio:rupture===null?null:ratioOrNull(d.plateDemand,rupture),blockRatio:block===null?null:ratioOrNull(d.blockDemand,block),pathsProvided:yielding!==null&&rupture!==null&&block!==null};
 }
 return {group:g,interaction,slip,plate};
}
