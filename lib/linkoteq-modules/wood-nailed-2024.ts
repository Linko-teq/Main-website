// Reference: andrewcoul/structural-calculations MIT, pinned 199eb4ee9d41f4cfe804a9f973d06ede95829899.
export type NailInput={kind:'nail'|'screw';method:'ASD'|'LRFD';grain:'side'|'end';D:number;Dr:number;L:number;ts:number;tm:number;p:number;pt:number;Gm:number;Gs:number;Fyb:number;n:number;CD:number;time:number;CM:number;Ct:number;V:number;W:number};
const psi=.006894757293168,lb=.0044482216152605;
export const nailDefault:NailInput={kind:'nail',method:'ASD',grain:'side',D:4.1148,Dr:4.1148,L:88.9,ts:38.1,tm:88.9,p:50.8,pt:38.1,Gm:.5,Gs:.5,Fyb:90000*psi,n:4,CD:1,time:1,CM:1,Ct:1,V:1,W:0};
export function nail2024(i:NailInput){
 const {kind,method,grain,D,Dr,L,ts,tm,p,pt,Gm,Gs,Fyb,n,CD,time,CM,Ct,V,W}=i;
 const d=kind==='screw'?Dr:D;
 if(!['nail','screw'].includes(kind)||!['ASD','LRFD'].includes(method)||!['side','end'].includes(grain)||![D,d,L,ts,tm,p,Gm,Gs,Fyb,n,CM,Ct,V,W].every(Number.isFinite)||D<=0||D>=6.35||d<=0||d>D||ts<=0||tm<=0||L<=ts||p<=0||p>Math.min(L-ts,tm)+1e-8||p<6*d||Gm<=0||Gs<=0||Gm>1||Gs>1||Fyb<=0||!Number.isInteger(n)||n<1||n>1000||CM<=0||CM>1||Ct<=0||Ct>1||V<0||W<0||(kind==='screw'&&(!Number.isFinite(pt)||pt<=0||pt>p))||(method==='ASD'?(!Number.isFinite(CD)||CD<=0||CD>2):(!Number.isFinite(time)||time<=0||time>1)))throw Error('Invalid dimensions, effective penetration (minimum 6 lateral diameters), material, factors or load.');
 if(grain==='end'&&W>0)throw Error('End-grain withdrawal is outside permitted scope.');
 const Fem=16600*Gm**1.84*psi,Fes=16600*Gs**1.84*psi,R=Fem/Fes,T=p/ts,Rd=d/25.4<=.17?2.2:10*d/25.4+.5;
 const k1=(Math.sqrt(R+2*R**2*(1+T+T*T)+T*T*R**3)-R*(1+T))/(1+R),k2=Math.sqrt(2*(1+R)+2*Fyb*(1+2*R)*d*d/(3*Fem*p*p))-1,k3=Math.sqrt(2*(1+R)/R+2*Fyb*(2+R)*d*d/(3*Fem*ts*ts))-1;
 const modes:Record<string,number>={Im:d*p*Fem/Rd/1000,Is:d*ts*Fes/Rd/1000,II:k1*d*ts*Fes/Rd/1000,IIIm:k2*d*p*Fem/((1+2*R)*Rd*1000),IIIs:k3*d*ts*Fem/((2+R)*Rd*1000),IV:d*d*Math.sqrt(2*Fem*Fyb/(3*(1+R)))/Rd/1000};
 const mode=Object.keys(modes).reduce((a,b)=>modes[a]<=modes[b]?a:b),Z=modes[mode],f=CM*Ct*(method==='ASD'?CD:3.32*.65*time),Zp=Z*f*(grain==='end'?.67:1),Wref=(kind==='nail'?1380*Gm**2.5:2850*Gm**2)*D/25.4*lb/25.4,Wp=grain==='end'?0:Wref*(kind==='nail'?p:pt)*f;
 const load=Math.hypot(V,W),alpha=Math.atan2(W,V),a=kind==='nail'?1:2,Za=W===0?Zp:V===0?Wp:Wp*Zp/(Wp*Math.cos(alpha)**a+Zp*Math.sin(alpha)**a),total=n*Za,ratio=load/total,required=Math.ceil(load/Za);
 if(![...Object.values(modes),Zp,Wp,Za,total,ratio,required].every(Number.isFinite)||Zp<=0||Za<=0)throw Error('Nonfinite or nonpositive resistance.');
 return {Fem,Fes,Rd,modes,mode,Z,Zp,Wref:grain==='end'?0:Wref,Wp,Za,total,ratio,required,alpha:alpha*180/Math.PI,penetrationRatio:p/d};
}
