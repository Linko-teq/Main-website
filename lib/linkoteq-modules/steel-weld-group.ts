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
