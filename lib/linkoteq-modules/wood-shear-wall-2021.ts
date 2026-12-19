// Formula reference: andrewcoul/structural-calculations (MIT), 199eb4ee9d41f4cfe804a9f973d06ede95829899. No table copied.
export type ShearWallInput={height:number;segments:number[];method:'ASD'|'LRFD';hazard:'wind'|'seismic';aspect:'standard'|'capacity';vn:number;G:number;sides:1|2;load:number;offset:number;drift:boolean;Ga:number;E:number;A:number;da:number;rho:number;Cd:number;Ie:number;limit:number};
export const shearWallDefault:ShearWallInput={height:2.7432,segments:[2.4384,1.2192],method:'ASD',hazard:'seismic',aspect:'standard',vn:14.3,G:.5,sides:1,load:17.8,offset:76.2,drift:true,Ga:3.15,E:11000,A:7903,da:2.845,rho:1,Cd:4,Ie:1,limit:.02};
export function shearWall2021(i:ShearWallInput){
 const {height,segments,method,hazard,aspect,vn,G,sides,load,offset,drift,Ga,E,A,da,rho,Cd,Ie,limit}=i;
 if(!['ASD','LRFD'].includes(method)||!['wind','seismic'].includes(hazard)||!['standard','capacity'].includes(aspect)||![1,2].includes(sides)||![height,vn,G,load,offset,...segments].every(Number.isFinite)||height<=0||vn<=0||G<=0||G>1||load<0||offset<0||segments.length<1||segments.length>12||segments.some(b=>b<=0||height/b>3.5||1000*b<=offset))throw Error('Invalid geometry, load or panel inputs; require 1–12 segments, h/b ≤ 3.5 and positive chord lever arm.');
 const doDrift=drift&&hazard==='seismic';
 if(doDrift&&(![Ga,E,A,da,rho,Cd,Ie,limit].every(Number.isFinite)||Ga<=0||E<=0||A<=0||da<0||rho<1||Cd<=0||Ie<=0||limit<=0||limit>1))throw Error('Invalid seismic drift inputs.');
 const CG=Math.min(.5+G,1),unit=vn*CG*sides,rf=method==='ASD'?(hazard==='wind'?1/2:1/2.8):(hazard==='wind'?.8:.5),df=method==='ASD'?(hazard==='wind'?.6:.7):1;
 const base=segments.map(b=>{const ar=height/b,af=ar<=2?1:aspect==='capacity'?2/ar:1.25-.125*ar;return {b,ar,af,nominal:unit*af*b};});
 const nominal=base.reduce((s,b)=>s+b.nominal,0),capacity=nominal*rf,demand=load*df;
 const rows=base.map(s=>{const share=s.nominal/nominal,V=demand*share,arm=s.b-offset/1000,chord=V*height/arm;let displacement=null;
 if(doDrift){const ve=load/rho*share/s.b,h=height*1000,b=s.b*1000,d1=(8/12)*ve*h**3/(E*A*b),d2=ve*height/(Ga*sides),d3=height*da/s.b,elastic=d1+d2+d3,story=Cd*elastic/Ie;displacement={d1,d2,d3,elastic,story,allow:limit*h,ratio:story/(limit*h)};}
 return {...s,share,V,v:V/s.b,capacity:s.nominal*rf,chord,displacement};});
 const ratio=demand/capacity,maxChord=Math.max(...rows.map(r=>r.chord)),maxDrift=doDrift?Math.max(...rows.map(r=>r.displacement!.ratio)):null;
 if(![CG,unit,nominal,capacity,demand,ratio,maxChord,...rows.flatMap(r=>[r.share,r.V,r.v,r.capacity,r.chord,...Object.values(r.displacement??{})])].every(Number.isFinite)||capacity<=0)throw Error('Nonfinite result.');
 return {CG,unit,rf,df,nominal,capacity,demand,ratio,maxChord,maxDrift,rows};
}
