import test from 'node:test';
import assert from 'node:assert/strict';
import {boltGroup as run,groupDefault as d,rectangular} from '../lib/linkoteq-modules/steel-bolt-group.ts';
const near=(a:number,b:number,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} != ${b}`);
test('pinned A325-N example bolt shear strength',()=>near(run(d).R,79.5,.001));
test('upstream six-bolt eccentric example, independent vectors',()=>{const r=run(d);near(r.J,30937.5);near(r.critical.F,Math.hypot(40000*75/30937.5,200/6+40000*37.5/30937.5));});
test('pinned three bolt concentric and eccentric invariants',()=>{const p=rectangular(1,3,75,75),a=run({...d,points:p,Vy:80,Mz:0}),b=run({...d,points:p,Vy:80,Mz:8});near(a.critical.F,80/3);near(a.concentric,3*a.R);assert.ok(b.critical.F>a.critical.F);});
test('arbitrary layout signed biaxial force and moment equilibrium',()=>{const r=run({...d,points:[{x:20,y:10},{x:80,y:100},{x:150,y:50}],Vx:-45,Vy:120,Mz:-18});near(r.sumX,-45);near(r.sumY,120);near(r.sumM,-18);});
test('translation invariance and sign reversal',()=>{const a=run(d),b=run({...d,points:d.points.map(p=>({x:p.x+400,y:p.y-300})),Vx:-d.Vx,Vy:-d.Vy,Mz:-d.Mz});near(a.critical.F,b.critical.F);a.bolts.forEach((p,i)=>{near(p.fx,-b.bolts[i].fx);near(p.fy,-b.bolts[i].fy);});});
test('double shear planes and zero load',()=>{const a=run(d),b=run({...d,planes:2});near(b.R,2*a.R);near(b.critical.ratio,a.critical.ratio/2);near(run({...d,Vx:0,Vy:0,Mz:0}).critical.ratio,0);});
test('single bolt direct load only',()=>{const a={...d,points:[{x:4,y:5}],Vx:3,Vy:4,Mz:0};near(run(a).critical.F,5);assert.throws(()=>run({...a,Mz:1}));});
test('invalid input and overlapping geometry',()=>{for(const p of [{points:[]},{D:0},{Fnv:NaN},{Vx:Infinity},{planes:3},{points:[{x:0,y:0},{x:5,y:0}]}])assert.throws(()=>run({...d,...p} as typeof d));assert.throws(()=>rectangular(101,1,75,75));});

import {boltGroupDesign as design,groupDesignDefault as dd} from '../lib/linkoteq-modules/steel-bolt-group.ts';
test('independent combined tension and shear calculation for a single bolt',()=>{
 const Ab=Math.PI*d.D**2/4,V=55,Tu=40,Fnt=620,frv=V*1000/Ab,adj=Math.max(0,Math.min(Fnt,1.3*Fnt-Fnt*frv/(.75*d.Fnv))),Rt=.75*adj*Ab/1000;
 const a=design({...d,points:[{x:0,y:0}],Vx:0,Vy:V,Mz:0},{...dd,Tu,plate:false});
 near(a.interaction.bolts[0].frv,frv);near(a.interaction.bolts[0].FntAdjusted,adj);near(a.interaction.bolts[0].Rt,Rt);near(a.interaction.maxRatio!,Math.max(V/a.group.R,Tu/Rt));
});
test('zero shear leaves full tension resistance; no tension retains shear ratio',()=>{
 const a=design({...d,Vx:0,Vy:0,Mz:0},{...dd,plate:false});near(a.interaction.bolts[0].Rt,a.interaction.tensionResistance);
 const b=design(d,{...dd,Tu:0,plate:false});near(b.interaction.maxRatio!,b.group.critical.ratio);
});
test('tension with exhausted adjusted resistance cannot appear acceptable',()=>{
 const a=design({...d,Vy:3000},{...dd,Tu:10,plate:false});assert.equal(a.interaction.maxRatio,null);assert.equal(a.interaction.exceeded,true);
});
test('slip resistance and clamp reduction are independent of strength load case',()=>{
 const a=design(d,{...dd,slip:true,plate:false,slipTu:25,slipVx:0,slipVy:120,slipMz:0});
 const R=1.13*.3*125,ks=1-25/(1.13*125);near(a.slip!.unreduced,R);near(a.slip!.resistance,R*ks);near(a.slip!.criticalDemand,20);near(a.slip!.ratio!,20/(R*ks));
 const b=design({...d,Vy:2000},{...dd,slip:true,plate:false,slipTu:25,slipVx:0,slipVy:120,slipMz:0});near(a.slip!.ratio!,b.slip!.ratio!);
});
test('slip planes, hole factor and loss of clamping force',()=>{
 const a=design(d,{...dd,slip:true,plate:false,slipPlanes:2,holeFactor:.85});near(a.slip!.resistance,2*.85*1.13*.3*125);
 const b=design(d,{...dd,slip:true,plate:false,slipTu:200});near(b.slip!.resistance,0);assert.equal(b.slip!.ratio,null);assert.equal(b.slip!.exceeded,true);
});
test('plate bearing and conservative clear ligament hand calculation',()=>{
 const a=design(d,dd),p=a.plate!;near(p.minClear,29);near(p.width,155);near(p.height,230);near(p.bearing,.75*2.4*d.D*12*450/1000);near(p.tearout,.75*1.2*29*12*450/1000);near(p.localRatio!,a.group.critical.F/Math.min(p.bearing,p.tearout));
 const b=design(d,{...dd,deformation:false});near(b.plate!.bearing/p.bearing,1.25);near(b.plate!.tearout/p.tearout,1.25);
});
test('gross yielding, net rupture and both block shear terms',()=>{
 const p=design(d,{...dd,Ag:1800,An:1200,U:.9,plateDemand:200,Agv:3000,Anv:2200,Ant:600,Ubs:.5,blockDemand:180}).plate!;
 near(p.yielding!,.9*345*1800/1000);near(p.rupture!,.75*450*.9*1200/1000);near(p.block!,.75*Math.min(.6*450*2200+.5*450*600,.6*345*3000+.5*450*600)/1000);near(p.blockRatio!,180/p.block!);assert.equal(p.pathsProvided,true);
 const q=design(d,{...dd,Agv:2300,Anv:2200,Ant:600}).plate!;near(q.block!,.75*(.6*345*2300+450*600)/1000);
});
test('missing paths remain unresolved and invalid geometry rejected',()=>{
 const p=design(d,dd).plate!;assert.equal(p.yielding,null);assert.equal(p.rupture,null);assert.equal(p.block,null);assert.equal(p.pathsProvided,false);
 for(const v of [{holeDiameter:80},{edgeLeft:5},{An:100,Ag:0},{Anv:100,Agv:20},{Fu:100},{Tu:-1},{Fnt:0},{slip:true,pretension:0}])assert.throws(()=>design(d,{...dd,...v}));
});
