export type InterfaceInput={surface:'monolithic'|'roughened'|'smooth';mode:'force'|'line';width:number;length:number;fc:number;fy:number;Ab:number;n:number;Vu:number;q:number};
export const interfaceDefault:InterfaceInput={surface:'roughened',mode:'force',width:300,length:1000,fc:28,fy:420,Ab:314,n:4,Vu:250,q:250};
const psi=.006894757293168;
export function interfaceShear(i:InterfaceInput){
 const {surface,mode,width,length,fc,fy,Ab,n,Vu,q}=i;
 if(!['monolithic','roughened','smooth'].includes(surface)||!['force','line'].includes(mode)||![width,length,fc,fy,Ab,n].every(Number.isFinite)||width<=0||length<=0||fc<17||fc>69||fy<=0||fy>550||Ab<=0||!Number.isInteger(n)||n<0||n>1000)throw Error('Invalid interface geometry or reinforcement.');
 const demand=mode==='force'?Vu:q*length/1000;
 if(!Number.isFinite(demand)||demand<0)throw Error('Enter nonnegative active shear demand.');
 const Ac=width*length,Avf=n*Ab,mu=surface==='monolithic'?1.4:surface==='roughened'?1:.6,fyEff=Math.min(fy,60000*psi),phi=.75;
 // Candidate US customary coefficients converted to SI. No clamping force or cohesion credit.
 const capStress=surface==='smooth'?Math.min(.2*fc,800*psi):Math.min(.2*fc,480*psi+.08*fc,1600*psi);
 const steel=phi*mu*Avf*fyEff/1000,cap=phi*capStress*Ac/1000,resistance=Math.min(steel,cap),requiredArea=demand<=cap?demand*1000/(phi*mu*fyEff):null,requiredBars=requiredArea===null?null:Math.ceil(requiredArea/Ab),ratio=resistance>0?demand/resistance:demand===0?0:null;
 if(![Ac,Avf,steel,cap,resistance,capStress,fyEff,...(requiredArea===null?[]:[requiredArea,requiredBars!]),...(ratio===null?[]:[ratio])].every(Number.isFinite)||cap<=0)throw Error('Nonfinite or invalid resistance.');
 return {demand,Ac,Avf,mu,fyEff,phi,capStress,steel,cap,resistance,requiredArea,requiredBars,ratio,governing:steel<=cap?'reinforcement':'interface limit'};
}
