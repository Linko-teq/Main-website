export type BeamSpan={L:number;EI:number;w0:number;w1:number;P:number;a:number};
export type BeamInput={spans:BeamSpan[];leftFixed:boolean;rightFixed:boolean};
export const beamDefault:BeamInput={leftFixed:false,rightFixed:false,spans:[{L:5,EI:20000,w0:10,w1:10,P:0,a:2.5},{L:5,EI:20000,w0:10,w1:10,P:0,a:2.5}]};
export function multiSpan(i:BeamInput){
 const {spans,leftFixed,rightFixed}=i,n=spans.length;if(n<1||n>12||typeof leftFixed!=='boolean'||typeof rightFixed!=='boolean')throw Error('Use 1–12 continuous spans.');
 for(const s of spans){if(![s.L,s.EI,s.w0,s.w1,s.P].every(Number.isFinite)||s.L<.01||s.EI<=0||(s.P!==0&&(!Number.isFinite(s.a)||s.a<=0||s.a>=s.L)))throw Error('Invalid span, stiffness or interior point load.');}
 const K=Array.from({length:n+1},()=>Array<number>(n+1).fill(0)),F=Array<number>(n+1).fill(0);
 const elems=spans.map((s,j)=>{const {L,EI,w0,w1,P}=s,a=P===0?0:s.a,t=a/L,c=EI/L;
 const f=[-L*(7*w0+3*w1)/20-P*(1-3*t*t+2*t**3),-L*L*(3*w0+2*w1)/60-P*L*t*(1-t)**2,-L*(3*w0+7*w1)/20-P*(3*t*t-2*t**3),L*L*(2*w0+3*w1)/60+P*L*t*t*(1-t)];
 K[j][j]+=4*c;K[j][j+1]+=2*c;K[j+1][j]+=2*c;K[j+1][j+1]+=4*c;F[j]+=f[1];F[j+1]+=f[3];return {...s,a,f};});
 const free=Array.from({length:n+1},(_,j)=>j).filter(j=>!(j===0&&leftFixed)&&!(j===n&&rightFixed)),A=free.map(j=>free.map(k=>K[j][k]).concat(F[j])),rot=Array<number>(n+1).fill(0);
 for(let j=0;j<free.length;j++){const p=A[j][j];if(!Number.isFinite(p)||p<=0)throw Error('Singular stiffness.');for(let k=j+1;k<free.length;k++){const f=A[k][j]/p;for(let l=j;l<=free.length;l++)A[k][l]-=f*A[j][l];}}
 for(let j=free.length-1;j>=0;j--){let v=A[j][free.length];for(let k=j+1;k<free.length;k++)v-=A[j][k]*rot[free[k]];rot[free[j]]=v/A[j][j];}
 const reactions=Array<number>(n+1).fill(0);let offset=0;
 const results=elems.map((s,j)=>{const {L,EI,w0,w1,P,a,f}=s,th=rot[j],tr=rot[j+1],k=(w1-w0)/L,RL=6*EI/L**2*(th+tr)-f[0],RR=-6*EI/L**2*(th+tr)-f[2],ML=-(EI/L*(4*th+2*tr)-f[1]);reactions[j]+=RL;reactions[j+1]+=RR;
 const evalAt=(x:number,after:boolean)=>{const z=Math.max(0,x-a);return {x:offset+x,V:RL-w0*x-k*x*x/2-(P!==0&&(x>a||(x===a&&after))?P:0),M:ML+RL*x-w0*x*x/2-k*x**3/6-P*z,deflection:1000*(th*x+(ML*x*x/2+RL*x**3/6-w0*x**4/24-k*x**5/120-P*z**3/6)/EI)};};
 const xs=Array.from({length:81},(_,h)=>L*h/80);if(P!==0)xs.push(a);
 // Exact bending extrema from shear roots on either side of the point load.
 for(const [lo,hi,c] of P===0?[[0,L,RL]]:[[0,a,RL],[a,L,RL-P]]){const A=-k/2,B=-w0;if(A===0){if(B!==0){const x=-c/B;if(x>lo&&x<hi)xs.push(x);}}else{const D=B*B-4*A*c;if(D>=0){const root=Math.sqrt(D),q=-.5*(B+(B>=0?root:-root));for(const x of q===0?[-B/(2*A)]:[q/A,c/q])if(x>lo&&x<hi)xs.push(x);}}}
 if(k!==0){const x=-w0/k;if(x>0&&x<L)xs.push(x);}const points=[...new Set(xs)].sort((a,b)=>a-b).flatMap(x=>P!==0&&x===a?[evalAt(x,false),evalAt(x,true)]:[evalAt(x,false)]);const start=offset;offset+=L;return {start,L,RL,RR,ML,MR:points[points.length-1].M,points};});
 const points=results.flatMap(r=>r.points),maxM=Math.max(...points.map(p=>p.M)),minM=Math.min(...points.map(p=>p.M)),maxV=Math.max(...points.map(p=>Math.abs(p.V))),maxDeflection=Math.max(...points.map(p=>Math.abs(p.deflection)));
 if(![...rot,...reactions,maxM,minM,maxV,maxDeflection,...points.flatMap(p=>[p.x,p.V,p.M,p.deflection])].every(Number.isFinite))throw Error('Nonfinite solution.');return {rot,reactions,results,points,maxM,minM,maxV,maxDeflection,totalLength:offset};
}
