// Reference: andrewcoul/structural-calculations, MIT, 199eb4ee9d41f4cfe804a9f973d06ede95829899, wood_conn.py.
export type BoltInput={side:'wood'|'steel';shear:'single'|'double';method:'ASD'|'LRFD';D:number;lm:number;ls:number;Gm:number;Gs:number;thetaM:number;thetaS:number;FeSteel:number;Fyb:number;n:number;Cg:number;Cdelta:number;CM:number;Ct:number;CD:number;time:number;load:number};
export const boltDefault:BoltInput={side:'wood',shear:'single',method:'ASD',D:12.7,lm:38.1,ls:38.1,Gm:.5,Gs:.5,thetaM:0,thetaS:0,FeSteel:600,Fyb:310.26407819256,n:1,Cg:1,Cdelta:1,CM:1,Ct:1,CD:1,time:1,load:1};
const psi=.006894757293168;
export function boltBearing(G:number,D:number,theta:number){
 if(![G,D,theta].every(Number.isFinite)||G<=0||G>1||D<6.35||D>25.4||theta<0||theta>90)throw Error('Invalid wood bearing input (diameter 6.35–25.4 mm, G > 0 to 1, angle 0–90 degrees).');
 const par=11200*G*psi,per=6100*G**1.45/Math.sqrt(D/25.4)*psi,t=theta*Math.PI/180;
 return par*per/(par*Math.sin(t)**2+per*Math.cos(t)**2);
}
export function bolt2024(i:BoltInput){
 const {side,shear,method,D,lm,ls,Gm,Gs,thetaM,thetaS,FeSteel,Fyb,n,Cg,Cdelta,CM,Ct,CD,time,load}=i;
 if(!['wood','steel'].includes(side)||!['single','double'].includes(shear)||!['ASD','LRFD'].includes(method)||![D,lm,ls,Fyb,n,Cg,Cdelta,CM,Ct,load].every(Number.isFinite)||D<6.35||D>25.4||lm<=0||ls<=0||Fyb<=0||!Number.isInteger(n)||n<1||n>100||[Cg,Cdelta,CM,Ct].some(v=>v<=0||v>1)||load<0||(method==='ASD'?(!Number.isFinite(CD)||CD<=0||CD>2):(!Number.isFinite(time)||time<=0||time>1)))throw Error('Invalid dimensions, fastener count, adjustment factors or load.');
 const Fem=boltBearing(Gm,D,thetaM),Fes=side==='wood'?boltBearing(Gs,D,thetaS):FeSteel;
 if(!Number.isFinite(Fes)||Fes<=0)throw Error('Enter verified positive steel dowel bearing strength.');
 const R=Fem/Fes,T=lm/ls,kt=1+.25*Math.max(thetaM,side==='wood'?thetaS:0)/90;
 const k1=(Math.sqrt(R+2*R**2*(1+T+T*T)+T*T*R**3)-R*(1+T))/(1+R);
 const k2=Math.sqrt(2*(1+R)+2*Fyb*(1+2*R)*D*D/(3*Fem*lm*lm))-1;
 const k3=Math.sqrt(2*(1+R)/R+2*Fyb*(2+R)*D*D/(3*Fem*ls*ls))-1;
 const a=D*lm*Fem/(4*kt)/1000,b=D*ls*Fes/(4*kt)/1000,c=k3*D*ls*Fem/((2+R)*3.2*kt)/1000,v=D*D*Math.sqrt(2*Fem*Fyb/(3*(1+R)))/(3.2*kt)/1000;
 const modes:Record<string,number>=shear==='double'?{Im:a,Is:2*b,IIIs:2*c,IV:2*v}:{Im:a,Is:b,II:k1*D*ls*Fes/(3.6*kt*(1000)),IIIm:k2*D*lm*Fem/((1+2*R)*3.2*kt*1000),IIIs:c,IV:v};
 const mode=Object.keys(modes).reduce((m,k)=>modes[k]<modes[m]?k:m),Z=modes[mode],adjustment=CM*Ct*Cg*Cdelta*(method==='ASD'?CD:3.32*.65*time),perBolt=Z*adjustment,total=n*perBolt,ratio=load/total;
 if(![...Object.values(modes),total,ratio].every(Number.isFinite)||total<=0||Z<=0)throw Error('Nonfinite or nonpositive yield result.');
 return {Fem,Fes,kt,modes,mode,Z,adjustment,perBolt,total,ratio};
}
