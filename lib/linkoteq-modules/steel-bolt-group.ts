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
