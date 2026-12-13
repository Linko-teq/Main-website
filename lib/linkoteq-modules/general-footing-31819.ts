// Formula reference: andrewcoul/structural-calculations, MIT, 199eb4ee9d41f4cfe804a9f973d06ede95829899.
export type FootingInput={Lx:number;Ly:number;h:number;cx:number;cy:number;Ps:number;Mxs:number;Mys:number;Pu:number;gammaC:number;gammaS:number;soil:number;qa:number;fc:number;fy:number;dx:number;dy:number;Asx:number;Asy:number};
export const footingDefault:FootingInput={Lx:2.4,Ly:2.4,h:600,cx:450,cy:450,Ps:600,Mxs:0,Mys:0,Pu:850,gammaC:24,gammaS:18,soil:.3,qa:200,fc:25,fy:420,dx:510,dy:495,Asx:2800,Asy:2800};
const psi=.006894757293168;
export function footing31819(i:FootingInput){
 const {Lx,Ly,h,cx,cy,Ps,Mxs,Mys,Pu,gammaC,gammaS,soil,qa,fc,fy,dx,dy,Asx,Asy}=i;
 if(!Object.values(i).every(Number.isFinite)||[Lx,Ly,h,cx,cy,qa,fc,fy,dx,dy,Asx,Asy].some(v=>v<=0)||[Ps,Pu,gammaC,gammaS,soil].some(v=>v<0)||dx>=h||dy>dx||cx>=1000*Lx||cy>=1000*Ly||fc>69||fy>420)throw Error('Check finite positive geometry and properties, nonnegative compression/weights, 0 < dy ≤ dx < h, fc ≤ 69 MPa and fy ≤ 420 MPa.');
 const A=Lx*Ly,W=A*(gammaC*h/1000+gammaS*soil),P=Ps+W;
 if(P<=0)throw Error('Service compression including weight must be positive.');
 const ex=Mys/P,ey=Mxs/P,kern=6*(Math.abs(ex)/Lx+Math.abs(ey)/Ly);
 if(Math.abs(ex)>=Lx/2||Math.abs(ey)>=Ly/2)throw Error('Service resultant outside footing; no compression-only equilibrium.');
 let qmax=P/A*(1+kern),qmin=P/A*(1-kern),contact=1;
 if(kern>1){if(ex!==0&&ey!==0)throw Error('Biaxial partial contact outside this preview.');const len=ex!==0?Lx:Ly,e=Math.abs(ex!==0?ex:ey);contact=3*(len/2-e)/len;qmax=2*P/(A*contact);qmin=0;}
 const qu=Pu/A,px=(Lx-cx/1000)/2,py=(Ly-cy/1000)/2,d=(dx+dy)/2,bo=2*(cx+cy+2*d),ain=(cx+d)*(cy+d)/1e6;
 if(cx+d>=1000*Lx||cy+d>=1000*Ly)throw Error('Interior punching perimeter must fit inside footing.');
 const sq=Math.min(Math.sqrt(fc/psi),100)*psi,ls=(dd:number)=>Math.min(1,Math.sqrt(2/(1+dd/254)));
 const strip=(b:number,dd:number,As:number,p:number)=>{const bw=b*1000,a=As*fy/(.85*fc*bw),beta=Math.max(.65,.85-.05*Math.max(0,(fc/psi-4000)/1000)),eps=.003*(dd-a/beta)/(a/beta);if(eps<fy/(29000000*psi)+.003)throw Error('Only tension-controlled flexure is implemented.');const Mu=qu*b*p*p/2,Vu=qu*b*Math.max(0,p-dd/1000),phiMn=.9*As*fy*(dd-a/2)/1e6,phiVc=.75*Math.min(5,8*ls(dd)*(As/(bw*dd))**(1/3))*sq*bw*dd/1000;return {Mu,Vu,phiMn,phiVc,flexRatio:Mu/phiMn,shearRatio:Vu/phiVc,Asmin:(fy>=60000*psi?.0018*60000*psi/fy:.002)*bw*h};};
 const x=strip(Ly,dx,Asx,px),y=strip(Lx,dy,Asy,py),punchVu=Pu-qu*ain,punchStress=punchVu*1000/(bo*d),punchCapacity=.75*ls(d)*sq*Math.min(4,2+4*Math.min(cx,cy)/Math.max(cx,cy),2+40*d/bo);
 const r={A,W,P,ex,ey,qmax,qmin,contact,bearingRatio:qmax/qa,qu,d,bo,punchVu,punchStress,punchCapacity,punchRatio:punchStress/punchCapacity};
 if(![...Object.values(r),...Object.values(x),...Object.values(y)].every(Number.isFinite))throw Error('Nonfinite calculation.');
 return {...r,x,y};
}
