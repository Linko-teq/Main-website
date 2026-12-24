export type Point={x:number;y:number};
export type Segment={a:Point;b:Point};
export type Opening={x:number;y:number;w:number;h:number}; // centre relative to column centre, mm
export type Geometry={position:'interior'|'edge'|'corner';cx:number;cy:number;d:number;openings:Opening[]};
const cross=(a:Point,b:Point)=>a.x*b.y-a.y*b.x;
const dot=(a:Point,b:Point)=>a.x*b.x+a.y*b.y;
const lerp=(a:Point,b:Point,t:number):Point=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
export function punchingPerimeter(g:Geometry,offset=g.d/2){
 const {cx,cy,d,position,openings}=g;
 if(!['interior','edge','corner'].includes(position)||![cx,cy,d,offset].every(Number.isFinite)||Math.min(cx,cy,d,offset)<=0||openings.length>12)throw Error('Invalid perimeter geometry.');
 const x0=-cx/2-(position==='interior'?offset:0),x1=cx/2+offset,y0=-cy/2-(position==='corner'?0:offset),y1=cy/2+offset;
 const p=[{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}];
 const full:Segment[]=[...(position==='corner'?[]:[{a:p[0],b:p[1]}]),{a:p[1],b:p[2]},{a:p[2],b:p[3]},...(position==='interior'?[{a:p[3],b:p[0]}]:[])];
 const shadows=openings.map(o=>{
  if(![o.x,o.y,o.w,o.h].every(Number.isFinite)||o.w<=0||o.h<=0||(Math.abs(o.x)<cx/2+o.w/2&&Math.abs(o.y)<cy/2+o.h/2))throw Error('Opening intersects column or invalid dimensions.');
  if(position!=='interior'&&o.x-o.w/2<x0||position==='corner'&&o.y-o.h/2<y0)throw Error('Opening outside slab.');
  const a=Math.atan2(o.y,o.x),angles=[-1,1].flatMap(s=>[-1,1].map(t=>Math.atan2(o.y+t*o.h/2,o.x+s*o.w/2))).map(v=>Math.atan2(Math.sin(v-a),Math.cos(v-a)));
  const lo=a+Math.min(...angles),hi=a+Math.max(...angles);if(hi-lo>=Math.PI)throw Error('Opening shadow ambiguous.');return {a:{x:Math.cos(lo),y:Math.sin(lo)},b:{x:Math.cos(hi),y:Math.sin(hi)}};
 });
 const hidden=(p:Point)=>shadows.some(s=>cross(s.a,p)>=-1e-9&&cross(p,s.b)>=-1e-9&&dot({x:s.a.x+s.b.x,y:s.a.y+s.b.y},p)>0);
 const segments=full.flatMap(s=>{const v={x:s.b.x-s.a.x,y:s.b.y-s.a.y},ts=[0,1];for(const sh of shadows)for(const ray of [sh.a,sh.b]){const den=cross(ray,v);if(Math.abs(den)>1e-12){const t=-cross(ray,s.a)/den;if(t>0&&t<1)ts.push(t);}}ts.sort((a,b)=>a-b);return ts.slice(1).flatMap((t,j)=>t-ts[j]>1e-12&&!hidden(lerp(s.a,s.b,(t+ts[j])/2))?[{a:lerp(s.a,s.b,ts[j]),b:lerp(s.a,s.b,t)}]:[]);});
 const length=(s:Segment)=>Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y),bo=segments.reduce((s,v)=>s+length(v),0),gross=full.reduce((s,v)=>s+length(v),0);
 if(bo<=1e-8*gross)throw Error('No effective perimeter.');
 const X=segments.reduce((s,v)=>s+length(v)*(v.a.x+v.b.x)/2,0)/bo,Y=segments.reduce((s,v)=>s+length(v)*(v.a.y+v.b.y)/2,0)/bo;
 let Ixx=0,Iyy=0,Ixy=0;for(const s of segments){const a={x:s.a.x-X,y:s.a.y-Y},b={x:s.b.x-X,y:s.b.y-Y},A=length(s)*d;Ixx+=A*(a.y*a.y+a.y*b.y+b.y*b.y)/3;Iyy+=A*(a.x*a.x+a.x*b.x+b.x*b.x)/3;Ixy+=A*(2*a.x*a.y+a.x*b.y+b.x*a.y+2*b.x*b.y)/6;}
 const det=Ixx*Iyy-Ixy*Ixy;if(![bo,gross,X,Y,Ixx,Iyy,Ixy,det].every(Number.isFinite)||det<=1e-12*Ixx*Iyy||det<=0)throw Error('Degenerate effective perimeter.');
 return {segments,full,bo,gross,X,Y,Ixx,Iyy,Ixy,det,d,offset};
}
export function punchingDemand(p:ReturnType<typeof punchingPerimeter>,Vu:number,Mx:number,My:number,gx:number,gy:number){
 if(![Vu,Mx,My,gx,gy].every(Number.isFinite)||Vu<0||gx<0||gx>1||gy<0||gy>1)throw Error('Invalid load or moment transfer fractions.');
 // Mx = integral(y * stress dA), My = integral(x * stress dA), specified at column centre.
 const mx=1e6*Mx*gx-1000*Vu*p.Y,my=1e6*My*gy-1000*Vu*p.X;
 const ky=(mx*p.Iyy-my*p.Ixy)/p.det,kx=(my*p.Ixx-mx*p.Ixy)/p.det,avg=Vu*1000/(p.bo*p.d);
 const points=p.segments.flatMap(s=>[s.a,s.b]).map(v=>({...v,stress:avg+kx*(v.x-p.X)+ky*(v.y-p.Y)}));
 const peak=Math.max(...points.map(v=>Math.abs(v.stress))),min=Math.min(...points.map(v=>v.stress));if(![peak,min,avg,kx,ky].every(Number.isFinite))throw Error('Nonfinite demand.');return {avg,peak,min,kx,ky,mx,my,points};
}
