// MIT reference: jmurgass99/steeljoints, bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d, weld_group.py.
export type Segment={x1:number;y1:number;x2:number;y2:number};
export type WeldInput={segments:Segment[];leg:number;Fexx:number;Vx:number;Vy:number;Mz:number;loadMode:'centroid'|'point';px:number;py:number};
export const weldDefault:WeldInput={segments:[{x1:0,y1:-100,x2:0,y2:100},{x1:0,y1:100,x2:100,y2:100},{x1:0,y1:-100,x2:100,y2:-100}],leg:8,Fexx:482.6,Vx:0,Vy:-150,Mz:0,loadMode:'point',px:300,py:0};
export function weldGroup(i:WeldInput){
 const {segments,leg,Fexx,Vx,Vy,Mz,loadMode,px,py}=i;
 if(!['centroid','point'].includes(loadMode)||![leg,Fexx,Vx,Vy,Mz].every(Number.isFinite)||leg<=0||Fexx<=0||segments.length<1||segments.length>40||(loadMode==='point'&&![px,py].every(Number.isFinite)))throw Error('Invalid weld, load or segment inputs.');
 const lines=segments.map(s=>{const {x1,y1,x2,y2}=s;if(![x1,y1,x2,y2].every(Number.isFinite))throw Error('Invalid coordinates.');const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<4*leg)throw Error('Each effective length must be at least four leg sizes.');return {...s,dx,dy,L,x:(x1+x2)/2,y:(y1+y2)/2};});
 for(let a=0;a<lines.length;a++)for(let b=a+1;b<lines.length;b++){const p=lines[a],q=lines[b],ux=p.dx/p.L,uy=p.dy/p.L;const x=q.x1-p.x1,y=q.y1-p.y1,X=q.x2-p.x1,Y=q.y2-p.y1;if(Math.abs(ux*y-uy*x)<1e-8&&Math.abs(ux*Y-uy*X)<1e-8){const t=x*ux+y*uy,u=X*ux+Y*uy;if(Math.min(p.L,Math.max(t,u))-Math.max(0,Math.min(t,u))>1e-8)throw Error('Overlapping weld segments are not allowed.');}}
 const L=lines.reduce((s,l)=>s+l.L,0),cx=lines.reduce((s,l)=>s+l.L*l.x,0)/L,cy=lines.reduce((s,l)=>s+l.L*l.y,0)/L,J=lines.reduce((s,l)=>s+l.L**3/12+l.L*((l.x-cx)**2+(l.y-cy)**2),0);
 const M=Mz*1e6+(loadMode==='point'?1000*(Vy*(px-cx)-Vx*(py-cy)):0),fdx=Vx*1000/L,fdy=Vy*1000/L;
 // Equal throat stiffness; conservative no directional strength enhancement.
 const throat=leg/Math.SQRT2,R=.75*.60*Fexx*throat,points=lines.flatMap((s,index)=>[[s.x1,s.y1],[s.x2,s.y2]].map(([x,y],end)=>{const fx=fdx-M*(y-cy)/J,fy=fdy+M*(x-cx)/J;return {index,end,x,y,fx,fy,demand:Math.hypot(fx,fy)};}));
 const critical=points.reduce((a,b)=>a.demand>=b.demand?a:b),ratio=critical.demand/R,required=critical.demand*Math.SQRT2/(.75*.60*Fexx);
 if(![L,cx,cy,J,M,throat,R,ratio,required,...points.flatMap(p=>[p.fx,p.fy,p.demand])].every(Number.isFinite)||J<=0||R<=0)throw Error('Nonfinite or degenerate weld group.');
 return {L,cx,cy,J,M:M/1e6,throat,R,points,critical,ratio,required,stress:critical.demand/throat};
}

/** Pre-peak, deformation-compatible instantaneous-centre candidate, not an AISC table reproduction. */
type Vec3=[number,number,number];
type IcrLine={x:number;y:number;dx:number;dy:number;L:number;index:number};
type IcrState={wrench:Vec3;limit:number;criticalSegment:number;peakLine:number};
const dot3=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross3=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit3=(a:Vec3):Vec3=>{const n=Math.hypot(...a);return [a[0]/n,a[1]/n,a[2]/n];};
const add3=(p:Vec3,u:Vec3,v:Vec3,a:number,b:number):Vec3=>[p[0]+a*u[0]+b*v[0],p[1]+a*u[1]+b*v[1],p[2]+a*u[2]+b*v[2]];
export type IcrBranch="pre-peak"|"first-ultimate";
export function weldGroupICR(i:WeldInput,directional=false,branch:IcrBranch="pre-peak"){
 const e=weldGroup(i),radius=Math.sqrt(e.J/e.L),P:Vec3=[i.Vx*1000,i.Vy*1000,e.M*1e6/radius],load=Math.hypot(...P);
 const unresolved={branch,relativeResidual:null,status:"unresolved",ratio:null,loadFactor:null,center:null,residual:null,meshChange:null,intervals:0,criticalSegment:null,peakLine:null,kind:"unresolved"};
 if(typeof directional!=="boolean"||!["pre-peak","first-ultimate"].includes(branch))throw Error("Invalid ICR option.");
 if(!Number.isFinite(load)||!Number.isFinite(radius)||radius<=0)throw Error("Invalid ICR scale.");
 if(load===0)return {...unresolved,status:"zero-load",ratio:0,kind:"zero-load"};
 const p=unit3(P),axis:Vec3=Math.abs(p[2])<.8?[0,0,1]:[1,0,0],u=unit3(cross3(p,axis)),v=cross3(p,u);
 const lines=i.segments.map((s,index)=>{const L=Math.hypot(s.x2-s.x1,s.y2-s.y1);return {x:(s.x1-e.cx)/radius,y:(s.y1-e.cy)/radius,dx:(s.x2-s.x1)/radius,dy:(s.y2-s.y1)/radius,L,index};});
 const motion=(q:Vec3,s:IcrLine,t:number)=>{
  const x=s.x+t*s.dx,y=s.y+t*s.dy,wx=q[0]-q[2]*y,wy=q[1]+q[2]*x,speed=Math.hypot(wx,wy);
  if(speed<1e-15)return {x,y,wx,wy,speed,angle:0,peak:0,limit:Infinity};
  const sin=Math.min(1,Math.abs(s.dx*wy-s.dy*wx)/(Math.hypot(s.dx,s.dy)*speed)),angle=Math.asin(sin)*180/Math.PI;
  // Candidate empirical deformation law; pre-peak truncation avoids assuming post-peak redistribution.
  const dm=.209*Math.pow(angle+2,-.32)*i.leg,du=Math.min(.17,1.087*Math.pow(angle+6,-.65))*i.leg;
  return {x,y,wx,wy,speed,angle,peak:dm,limit:(branch==="first-ultimate"?du:Math.min(dm,du))/speed};
 };
 const integrate=(q:Vec3,n:number):IcrState=>{
  let limit=Infinity,criticalSegment=0;
  for(const s of lines)for(let j=0;j<=2*n;j++){const m=motion(q,s,j/(2*n));if(m.limit<limit){limit=m.limit;criticalSegment=s.index;}}
  const wrench:Vec3=[0,0,0];let peakLine=0;
  for(const s of lines)for(let j=0;j<n;j++){
   const m=motion(q,s,(j+.5)/n);if(m.speed<1e-15)continue;
   const z=Math.max(0,Math.min(branch==="first-ultimate"?19/9:1,limit*m.speed/m.peak)),factor=Math.pow(Math.max(0,z*(1.9-.9*z)),.3),enhancement=directional?1+.5*Math.pow(Math.sin(m.angle*Math.PI/180),1.5):1;
   const f=e.R*enhancement*factor,fx=f*m.wx/m.speed*s.L/n,fy=f*m.wy/m.speed*s.L/n;
   wrench[0]+=fx;wrench[1]+=fy;wrench[2]+=m.x*fy-m.y*fx;peakLine=Math.max(peakLine,f);
  }
  return {wrench,limit,criticalSegment,peakLine};
 };
 const evaluate=(a:number,b:number,n:number)=>{
  const q=unit3(add3(p,u,v,a,b)),s=integrate(q,n),scale=e.R*e.L;
  return {q,s,a,b,x:dot3(s.wrench,u)/scale,y:dot3(s.wrench,v)/scale,capacity:dot3(s.wrench,p)};
 };
 const solve=(n:number,startA:number,startB:number)=>{
  let z=evaluate(startA,startB,n);
  for(let k=0;k<45;k++){
   const norm=Math.hypot(z.x,z.y);if(norm<1e-8)break;
   const h=1e-5,ax=evaluate(z.a+h,z.b,n),bx=evaluate(z.a,z.b+h,n),A=(ax.x-z.x)/h,B=(bx.x-z.x)/h,C=(ax.y-z.y)/h,D=(bx.y-z.y)/h,det=A*D-B*C;
   if(!Number.isFinite(det)||Math.abs(det)<1e-13)break;
   const da=(-D*z.x+B*z.y)/det,db=(C*z.x-A*z.y)/det;
   let improved=false;
   for(let j=0;j<16;j++){const t=2**(-j),a=z.a+t*da,b=z.b+t*db;if(Math.hypot(a,b)>1e5)continue;const y=evaluate(a,b,n);if(Math.hypot(y.x,y.y)<norm){z=y;improved=true;break;}}
   if(!improved)break;
  }
  return Math.hypot(z.x,z.y)<1e-7&&z.capacity>0&&Number.isFinite(z.capacity)&&Math.hypot(z.x,z.y)*e.R*e.L/z.capacity<1e-6?z:null;
 };
 let prev=solve(8,0,0);
 if(!prev){for(const a of [-1,0,1])for(const b of [-1,0,1]){if(prev)break;prev=solve(8,a,b);}}
 if(!prev)return unresolved;
 for(const n of [16,32,64,128]){
  const z=solve(n,prev.a,prev.b);if(!z)return unresolved;
  const change=Math.abs(z.capacity-prev.capacity)/z.capacity;
  if(n>=32&&change<=.005){
   const residual=Math.hypot(z.x,z.y),q=z.q,translation=Math.abs(q[2])<1e-7;
   // Retain the lesser of the last two resolutions, not a proven lower bound.
   const loadFactor=Math.min(prev.capacity,z.capacity)/load;
   return {status:"candidate-converged",branch,relativeResidual:residual*e.R*e.L/z.capacity,ratio:1/loadFactor,loadFactor,center:translation?null:{x:e.cx-radius*q[1]/q[2],y:e.cy+radius*q[0]/q[2]},residual,meshChange:change,intervals:n,criticalSegment:z.s.criticalSegment,peakLine:z.s.peakLine,kind:translation?"translation":"rotation"};
  }
  prev=z;
 }
 return {...unresolved,status:"mesh-unresolved"};
}

export type BaseMetalInput={enabled:boolean;Fy:number;Fu:number;localAreaPerLength:number;localDemand:number;shearDemand:number;Agv:number;Anv:number;tensionDemand:number;Ag:number;An:number;U:number;blockDemand:number;Abgv:number;Abnv:number;Abnt:number;Ubs:number};
export const baseMetalDefault:BaseMetalInput={enabled:false,Fy:345,Fu:450,localAreaPerLength:0,localDemand:0,shearDemand:0,Agv:0,Anv:0,tensionDemand:0,Ag:0,An:0,U:1,blockDemand:0,Abgv:0,Abnv:0,Abnt:0,Ubs:1};
/** External verified base-metal path inputs, one connected part at a time; all forces kN except localDemand N/mm. */
export function weldBaseMetal(d:BaseMetalInput){
 if(typeof d.enabled!=="boolean")throw Error("Invalid base metal mode.");
 if(!d.enabled)return null;
 if(Object.values(d).some(v=>typeof v==="number"&&!Number.isFinite(v))||d.Fy<=0||d.Fu<d.Fy||d.U<=0||d.U>1||d.Ubs<=0||d.Ubs>1||[d.localAreaPerLength,d.localDemand,d.shearDemand,d.Agv,d.Anv,d.tensionDemand,d.Ag,d.An,d.blockDemand,d.Abgv,d.Abnv,d.Abnt].some(x=>x<0)||d.An>d.Ag||d.Anv>d.Agv||d.Abnv>d.Abgv)throw Error("Invalid verified base-metal areas, demands or material.");
 const check=(name:string,R:number|null,demand:number,unit:string)=>({name,resistance:R,demand,unit,ratio:R!==null&&R>0?demand/R:null,exceeded:R!==null&&demand>R});
 const checks=[
  check("Local shear yielding per length",d.localAreaPerLength>0?.6*d.Fy*d.localAreaPerLength:null,d.localDemand,"N/mm"),
  check("Local shear rupture per length",d.localAreaPerLength>0?.75*.6*d.Fu*d.localAreaPerLength:null,d.localDemand,"N/mm"),
  check("Gross shear yielding",d.Agv>0?.6*d.Fy*d.Agv/1000:null,d.shearDemand,"kN"),
  check("Net shear rupture",d.Anv>0?.75*.6*d.Fu*d.Anv/1000:null,d.shearDemand,"kN"),
  check("Gross tension yielding",d.Ag>0?.9*d.Fy*d.Ag/1000:null,d.tensionDemand,"kN"),
  check("Net tension rupture",d.An>0?.75*d.Fu*d.U*d.An/1000:null,d.tensionDemand,"kN"),
  check("Block shear",d.Abgv>0&&d.Abnv>0&&d.Abnt>0?.75*Math.min(.6*d.Fu*d.Abnv+d.Ubs*d.Fu*d.Abnt,.6*d.Fy*d.Abgv+d.Ubs*d.Fu*d.Abnt)/1000:null,d.blockDemand,"kN")
 ];
 if(checks.some(c=>c.resistance!==null&&!Number.isFinite(c.resistance)))throw Error("Nonfinite base-metal resistance.");
 return {checks,complete:checks.every(c=>c.ratio!==null),exceeded:checks.some(c=>c.exceeded)};
}
