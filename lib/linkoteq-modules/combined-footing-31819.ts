export type CombinedInput={L:number;B:number;h:number;x1:number;x2:number;c1:number;c2:number;Ps1:number;Ps2:number;Ms1:number;Ms2:number;W:number;qa:number;Pu1:number;Pu2:number;fc:number;fy:number;db:number;dt:number;Ab:number;At:number};
export const combinedDefault:CombinedInput={L:6,B:2,h:750,x1:1,x2:5,c1:400,c2:450,Ps1:700,Ps2:900,Ms1:0,Ms2:0,W:350,qa:250,Pu1:1000,Pu2:1300,fc:28,fy:420,db:650,dt:650,Ab:4500,At:4500};
export function pressure(R:number,e:number,L:number,B:number){
 if(![R,e,L,B].every(Number.isFinite)||R<=0||L<=0||B<=0||Math.abs(e)>=L/2)throw Error('No supported compression equilibrium.');
 const full=Math.abs(e)<=L/6,contact=full?L:3*(L/2-Math.abs(e)),q=2*R/(B*contact);
 const left=full?Math.max(0,R/(L*B)*(1-6*e/L)):e<0?q:0,right=full?Math.max(0,R/(L*B)*(1+6*e/L)):e>0?q:0;
 return {left,right,contact,ratio:contact/L,max:Math.max(left,right)};
}
export function combined31819(i:CombinedInput){
 const {L,B,h,x1,x2,c1,c2,Ps1,Ps2,Ms1,Ms2,W,qa,Pu1,Pu2,fc,fy,db,dt,Ab,At}=i;
 if(!Object.values(i).every(Number.isFinite)||[L,B,h,c1,c2,qa,fc,fy,db,dt,Ab,At].some(v=>v<=0)||[Ps1,Ps2,W,Pu1,Pu2].some(v=>v<0)||db>=h||dt>=h||fc>69||fy>420)throw Error('Check positive geometry and properties, nonnegative loads, depths below h, fc ≤ 69 MPa and fy ≤ 420 MPa.');
 const a1=x1-c1/2000,b1=x1+c1/2000,a2=x2-c2/2000,b2=x2+c2/2000;
 if(a1<0||b2>L||b1>=a2)throw Error('Columns must lie within the footing and must not overlap.');
 const R=Ps1+Ps2+W,e=(Ps1*(x1-L/2)+Ps2*(x2-L/2)+Ms1+Ms2)/R,service=pressure(R,e,L,B),U=Pu1+Pu2;
 if(U<=0)throw Error('Positive net factored compression required.');
 const eu=(Pu1*(x1-L/2)+Pu2*(x2-L/2))/U,ultimate=pressure(U,eu,L,B);
 if(ultimate.contact<L)throw Error('Factored partial contact is outside structural preview.');
 const q0=ultimate.left*B,k=(ultimate.right-ultimate.left)*B/L,pos=(x:number)=>Math.max(0,x);
 const at=(x:number)=>({x,V:q0*x+k*x*x/2-Pu1/(b1-a1)*(pos(x-a1)-pos(x-b1))-Pu2/(b2-a2)*(pos(x-a2)-pos(x-b2)),M:q0*x*x/2+k*x*x*x/6-Pu1/(2*(b1-a1))*(pos(x-a1)**2-pos(x-b1)**2)-Pu2/(2*(b2-a2))*(pos(x-a2)**2-pos(x-b2)**2)});
 const cuts=[0,a1,b1,a2,b2,L],critical=[...cuts];
 for(let j=0;j<cuts.length-1;j++){const lo=cuts[j],hi=cuts[j+1];if(hi<=lo)continue;const mid=(lo+hi)/2,slope=q0+k*mid-(mid>a1&&mid<b1?Pu1/(b1-a1):mid>a2&&mid<b2?Pu2/(b2-a2):0),v=at(lo).V,linear=slope-k*(mid-lo),A=k/2;
 if(Math.abs(A)<1e-12){if(Math.abs(linear)>1e-12){const z=-v/linear;if(z>0&&z<hi-lo)critical.push(lo+z);}}else{const disc=linear*linear-4*A*v;if(disc>=0)for(const z of [(-linear+Math.sqrt(disc))/(2*A),(-linear-Math.sqrt(disc))/(2*A)])if(z>0&&z<hi-lo)critical.push(lo+z);}
 if(k!==0){const z=-linear/k;if(z>0&&z<hi-lo)critical.push(lo+z);}}
 const outside=critical.filter(x=>!(x>a1&&x<b1)&&!(x>a2&&x<b2)).map(at),Mpos=Math.max(0,...outside.map(p=>p.M)),Mneg=Math.max(0,...outside.map(p=>-p.M)),Vmax=Math.max(...critical.map(x=>Math.abs(at(x).V)));
 const psi=.006894757293168,bw=B*1000,sq=Math.sqrt(fc/psi)*psi,beta=Math.max(.65,.85-.05*Math.max(0,(fc/psi-4000)/1000));
 const capacity=(As:number,d:number)=>{const a=As*fy/(.85*fc*bw),eps=.003*(d-a/beta)/(a/beta);if(eps<fy/(29000000*psi)+.003)throw Error('Only tension-controlled flexure supported.');return {phiM:.9*As*fy*(d-a/2)/1e6,phiV:.75*Math.min(5,8*Math.min(1,Math.sqrt(2/(1+d/254)))*(As/(bw*d))**(1/3))*sq*bw*d/1000};};
 const bot=capacity(Ab,db),top=capacity(At,dt),end=at(L),points=[...new Set([...critical,...Array.from({length:101},(_,j)=>L*j/100)])].sort((a,b)=>a-b).map(at);
 const result={R,e,U,eu,service,ultimate,Mpos,Mneg,Vmax,bot,top,ratioPos:Mpos/bot.phiM,ratioNeg:Mneg/top.phiM,ratioV:Vmax/Math.min(bot.phiV,top.phiV),bearingRatio:service.max/qa,end,points};
 if(![R,e,U,eu,Mpos,Mneg,Vmax,bot.phiM,top.phiM,bot.phiV,top.phiV,result.ratioPos,result.ratioNeg,result.ratioV,result.bearingRatio,end.V,end.M,...points.flatMap(p=>[p.V,p.M])].every(Number.isFinite)||Math.abs(end.V)>1e-8*Math.max(1,U)||Math.abs(end.M)>1e-8*Math.max(1,U*L))throw Error('Nonfinite calculation or equilibrium closure failure.');
 return result;
}
