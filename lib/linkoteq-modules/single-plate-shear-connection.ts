import {connectionChecks,connectionDefault,type ConnectionInput} from './steel-connection-checks.ts';
export type ShearTabInput=ConnectionInput&{webT:number;webFu:number;webLc:number;weldLeg:number;weldL:number;Fexx:number};
export const shearTabDefault:ShearTabInput={...connectionDefault,n:4,p:75,e:38,edge:38,width:75,t:9.5,d:19.05,dh:21.05,dn:22.225,Fy:345,Fu:450,Fnv:372,Vu:280,webT:8,webFu:450,webLc:30,weldLeg:6,weldL:301,Fexx:482.6};
export function shearTab(i:ShearTabInput){
 const p=connectionChecks(i),{webT,webFu,webLc,weldLeg,weldL,Fexx,Vu,n,d,dh,width,edge}=i;
 if(![webT,webFu,webLc,weldLeg,weldL,Fexx].every(Number.isFinite)||[webT,webFu,webLc,weldLeg,weldL,Fexx].some(v=>v<=0)||weldL>p.H||weldL<4*weldLeg)throw Error('Positive web properties and valid effective weld length (4w to H) required.');
 const lc=n===1?webLc:Math.min(webLc,i.p-dh),webBearing=.75*Math.min(1.2*lc*webT*webFu,2.4*d*webT*webFu)/1000;
 const g=width-edge,M=Vu*g/1000,L=weldL,J=2*L**3/12,unitDemand=Math.hypot(1000/(2*L),1000*g*L/(2*J)),weldR=.75*.6*Fexx*weldLeg/Math.SQRT2,weldDemand=Vu*unitDemand,weldCapacity=weldR/unitDemand,requiredLeg=weldDemand*Math.SQRT2/(.75*.6*Fexx);
 const checks=[...p.checks,{name:'Beam web local bearing / tearout (equal load)',capacity:n*webBearing,ratio:Vu/(n*webBearing)},{name:'Double fillet weld, elastic eccentric demand',capacity:weldCapacity,ratio:weldDemand/weldR}];
 const governing=checks.reduce((a,b)=>a.capacity<=b.capacity?a:b);
 if(![lc,webBearing,g,M,J,unitDemand,weldR,weldDemand,weldCapacity,requiredLeg,...checks.flatMap(c=>[c.capacity,c.ratio])].every(Number.isFinite)||governing.capacity<=0)throw Error('Nonfinite or nonpositive resistance.');
 return {plate:p,lc,webBearing,g,M,J,weldR,weldDemand,weldCapacity,requiredLeg,checks,governing};
}
