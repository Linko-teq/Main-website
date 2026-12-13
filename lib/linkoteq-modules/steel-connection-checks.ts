export type ConnectionInput={n:number;p:number;e:number;edge:number;width:number;t:number;d:number;dh:number;dn:number;Fy:number;Fu:number;Fnv:number;Ubs:1|0.5;Vu:number};
export const connectionDefault:ConnectionInput={n:3,p:70,e:40,edge:40,width:90,t:10,d:20,dh:22,dn:24,Fy:275,Fu:430,Fnv:372,Ubs:1,Vu:120};
export function connectionChecks(i:ConnectionInput){
 const {n,p,e,edge,width,t,d,dh,dn,Fy,Fu,Fnv,Ubs,Vu}=i;
 if(![n,e,edge,width,t,d,dh,dn,Fy,Fu,Fnv,Vu].every(Number.isFinite)||!Number.isInteger(n)||n<1||n>40||[e,edge,width,t,d,dh,dn,Fy,Fu,Fnv].some(v=>v<=0)||dh<d||dn<dh||e<=dn/2||edge<=dn/2||width-edge<=dn/2||Fu<Fy||Vu<0||![1,.5].includes(Ubs)||(n>1&&(!Number.isFinite(p)||p<=dn)))throw Error('Invalid geometry, effective hole deduction, strength or load.');
 const H=(n-1)*(n===1?0:p)+2*e,Ag=H*t,An=(H-n*dn)*t,Agv=(H-e)*t,Anv=Agv-(n-.5)*dn*t,Ant=(edge-dn/2)*t;
 if(Math.min(An,Anv,Ant)<=0)throw Error('Nonpositive net area.');
 const Ab=Math.PI*d*d/4,lcEdge=e-dh/2,lcInt=n>1?p-dh:0,bear=(lc:number)=>.75*Math.min(1.2*lc*t*Fu,2.4*d*t*Fu)/1000;
 const bolt=.75*Fnv*Ab/1000,bearingEdge=bear(lcEdge),bearingInterior=n>1?bear(lcInt):0,blockR=.75*(.6*Fu*Anv+Ubs*Fu*Ant)/1000,blockY=.75*(.6*Fy*Agv+Ubs*Fu*Ant)/1000;
 const checks=[{name:'Bolt shear (equal load)',capacity:n*bolt},{name:'Local plate bearing / tearout (equal load)',capacity:n*(n>1?Math.min(bearingEdge,bearingInterior):bearingEdge)},{name:'Plate shear yielding',capacity:.6*Fy*Ag/1000},{name:'Plate shear rupture',capacity:.75*.6*Fu*An/1000},{name:'Selected block shear path',capacity:Math.min(blockR,blockY)}].map(c=>({...c,ratio:Vu/c.capacity}));
 const governing=checks.reduce((a,b)=>a.capacity<=b.capacity?a:b);
 if(![H,Ag,An,Agv,Anv,Ant,bolt,bearingEdge,bearingInterior,blockR,blockY,...checks.flatMap(c=>[c.capacity,c.ratio])].every(Number.isFinite)||governing.capacity<=0)throw Error('Nonfinite or nonpositive resistance.');
 return {H,Ag,An,Agv,Anv,Ant,bolt,bearingEdge,bearingInterior,blockR,blockY,checks,governing};
}
