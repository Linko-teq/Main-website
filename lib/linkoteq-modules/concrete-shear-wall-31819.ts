export type WallInput={lw:number;hw:number;t:number;fc:number;fy:number;dh:number;sh:number;dv:number;sv:number;Vu:number;Nu:number};
export const wallDefault:WallInput={lw:4000,hw:3500,t:250,fc:25,fy:420,dh:12,sh:200,dv:12,sv:150,Vu:1200,Nu:0};
export function wall31819(i:WallInput){
 const {lw,hw,t,fc,fy,dh,sh,dv,sv,Vu,Nu}=i;
 if(!Object.values(i).every(Number.isFinite)||[lw,hw,t,fc,fy,dh,sh,dv,sv].some(v=>v<=0)||fc<17||fc>69||fy<275||fy>420||sh<=dh||sv<=dv||2*(dh+dv)>=t||Vu<0)throw Error('Invalid geometry, mesh or material; fc 17–69 MPa, fy 275–420 MPa, nonnegative shear.');
 const A=lw*t,aspect=hw/lw,rhoH=2*Math.PI*dh*dh/4/(t*sh),rhoV=2*Math.PI*dv*dv/4/(t*sv);
 const alpha=Nu<0?Math.max(0,.17*(1+Nu*1000/(3.45*A))):Math.max(.17,Math.min(.25,.25-.16*(aspect-1.5)));
 const Vc=alpha*Math.sqrt(fc)*A/1000,Vs=rhoH*fy*A/1000,Vmax=.66*Math.sqrt(fc)*A/1000,phiV=.75*Math.min(Vc+Vs,Vmax),phiMax=.75*Vmax;
 const rhoReq=Math.max(.0025,(Vu/.75-Vc)*1000/(fy*A)),rhoVmin=Math.max(.0025,Math.min(rhoReq,.0025+.5*(2.5-Math.max(.5,Math.min(2.5,aspect)))*(rhoH-.0025)));
 const base=Math.min(3*t,450),shMax=Vu>.75*Vc?Math.min(base,lw/5):base,svMax=Vu>.75*Vc?Math.min(base,lw/3):base;
 const r={A,aspect,alpha,rhoH,rhoV,Vc,Vs,phiV,phiMax,rhoReq,rhoVmin,shMax,svMax,shearRatio:Vu/phiV,capRatio:Vu/phiMax,hRatio:rhoReq/rhoH,vRatio:rhoVmin/rhoV,hSpacingRatio:sh/shMax,vSpacingRatio:sv/svMax};
 if(!Object.values(r).every(Number.isFinite)||phiV<=0)throw Error('Invalid numerical result.');return r;
}
