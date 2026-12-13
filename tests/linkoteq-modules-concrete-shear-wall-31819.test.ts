import test from 'node:test';
import assert from 'node:assert/strict';
import {wall31819 as run,wallDefault as d} from '../lib/linkoteq-modules/concrete-shear-wall-31819.ts';
const near=(a:number,b:number,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} != ${b}`);
test('Mento metric reference Vc Vs phiV and DCR',()=>{const r=run(d);near(r.Vc,1250);near(r.phiV,2362.5,.01);near(r.phiMax,2475);near(r.shearRatio,1200/2362.5,.01);near(r.rhoH,2*Math.PI*36/(250*200));});
test('Mento aspect ratio boundary and interpolation',()=>{for(const [aspect,alpha] of [[.5,.25],[1.5,.25],[1.75,.21],[2,.17],[4,.17]])near(run({...d,hw:aspect*d.lw}).alpha,alpha);});
test('Mento provided mesh and vertical minimum cap',()=>{const r=run({...d,sh:150,dv:10,sv:190,Vu:2000});near(r.rhoReq,.0033730,1e-6);near(r.rhoVmin,.0033730,1e-6);near(r.rhoV,.0033069,1e-6);assert.ok(r.vRatio>1);});
test('independent tension branch and zero floor',()=>{near(run({...d,Nu:-1725}).alpha,.085);near(run({...d,Nu:-3450}).alpha,0);near(run({...d,Nu:2000}).alpha,.25);});
test('Mento conditional spacing limits',()=>{const r=run({...d,lw:1000,t:100,Vu:500});near(r.shMax,200);near(r.svMax,300);const z=run({...d,lw:1000,t:100,Vu:0});near(z.shMax,300);near(z.svMax,300);});
test('maximum shear cap independent of extra steel',()=>{const r=run({...d,dh:20,sh:100,Vu:3000});near(r.phiV,2475);assert.ok(r.shearRatio>1);});
test('independent geometry scaling and zero demand',()=>{const a=run(d),b=run({...d,lw:8000,hw:7000,Vu:2400});near(b.phiV,2*a.phiV);near(b.shearRatio,a.shearRatio);near(run({...d,Vu:0}).shearRatio,0);near(run({...d,Vu:0}).rhoReq,.0025);});
test('invalid inputs',()=>{for(const p of [{lw:0},{fc:NaN},{fy:500},{Vu:-1},{Nu:Infinity},{sh:12},{t:40},{dv:0}])assert.throws(()=>run({...d,...p}));});

import {wallDesign31819 as design,wallDesignDefault as wd} from '../lib/linkoteq-modules/concrete-shear-wall-31819.ts';
test('extended in-plane section: symmetric mesh and independent geometry',()=>{
 const r=design(d,wd),edge=40+12+6,n=Math.ceil((4000-2*edge)/150)+1;
 near(r.meshBarsPerFace,n);near(r.actualSpacing,(4000-2*edge)/(n-1));
 near(r.flex.Ast,2*n*Math.PI*12**2/4+4000);assert.ok(r.flex.capacity!==null&&r.flex.capacity>0);
 const M=r.flex.state(2000),a=r.flex.beta1*2000;
 assert.ok(a>0);assert.ok(M.Mn>0);assert.ok(M.phi>=.65&&M.phi<=.9);
});
test('in-plane moment demand changes ratio but not resistance at fixed N and reinforcement',()=>{
 const a=design(d,wd),b=design(d,{...wd,Mu:2*wd.Mu});near(a.flex.capacity!,b.flex.capacity!);near(b.flex.ratio!,2*a.flex.ratio!);
});
test('added boundary steel increases section capacity and trial sizing meets demand',()=>{
 const a=design(d,{...wd,endArea:0,Mu:0}),b=design(d,{...wd,endArea:6000,Mu:0});assert.ok(b.flex.capacity!>a.flex.capacity!);
 const target=(a.flex.capacity!+b.flex.capacity!)/2,r=design(d,{...wd,Mu:target,endArea:0,maxEndArea:6000});
 assert.ok(r.requiredEndArea!==null&&r.requiredEndArea>0&&r.requiredEndArea<6000);
 const final=design(d,{...wd,Mu:target,endArea:r.requiredEndArea!,maxEndArea:6000});assert.ok(final.flex.capacity!>=target-1e-5);
});
test('seismic elastic boundary screen and dimensional references',()=>{
 const r=design(d,{...wd,seismic:true,Mu:5000});near(r.boundary.stress,5000e6/(250*4000**2/6));near(r.boundary.stressLimit,5);
 assert.equal(r.boundary.trigger,true);assert.ok(r.boundary.boundaryLength!==null);assert.ok(r.boundary.minThickness!==null);
 const s=design(d,{...wd,seismic:false,Mu:5000});assert.equal(s.boundary.trigger,null);assert.equal(s.boundary.seismicResistance,null);
});
test('displacement screening blocks squat geometry and returns a depth threshold',()=>{
 const r=design(d,{...wd,seismic:true,boundaryMethod:"displacement",drift:.001});assert.equal(r.boundary.trigger,null);near(r.boundary.driftUsed,.005);near(r.boundary.cLimit,4000/(600*1.5*.005));
 const s=design({...d,hw:10000},{...wd,seismic:true,boundaryMethod:"displacement",drift:.04});assert.equal(s.boundary.displacementEligible,true);assert.equal(s.boundary.displacementTrigger,s.boundary.c!>=s.boundary.cLimit);
});
test('one metre strip and independent Euler/magnification calculation',()=>{
 const r=design(d,{...wd,outExternal:false}),Ig=1000*250**3/12,EI=.4*4700*Math.sqrt(25)*Ig/1.5,Pc=Math.PI**2*EI/3500**2/1000;
 near(r.out.stripArea,Math.PI*12**2/4*1000/150);near(r.out.radius,250/Math.sqrt(12));near(r.out.Pc,Pc);near(r.out.delta!,1/(1-100/(.75*Pc)));near(r.out.moment!,30*r.out.delta!);assert.ok(r.out.ratio!==null);
});
test('out-of-plane unresolved sway and large magnification do not yield a ratio',()=>{
 const a=design(d,{...wd,outExternal:false,outBraced:false});assert.equal(a.out.status,"second-order-unresolved");assert.equal(a.out.ratio,null);
 const b=design(d,{...wd,outExternal:false,outLength:50000});assert.equal(b.out.ratio,null);assert.equal(b.out.moment,null);
 const c=design(d,{...wd,outExternal:true,outBraced:false});near(c.out.moment!,wd.outMu);assert.ok(c.out.ratio!==null);
});
test('axial outside section scope and invalid geometry fail closed',()=>{
 const r=design({...d,Nu:100000},wd);assert.equal(r.flex.status,"axial-outside-preview");assert.equal(r.flex.ratio,null);assert.equal(r.requiredEndArea,null);
 assert.throws(()=>design(d,{...wd,cover:130}));assert.throws(()=>design(d,{...wd,maxEndArea:100}));assert.throws(()=>design(d,{...wd,outK:0}));
});

test('boundary provided length and required-to-provided ratio',()=>{
 const r=design(d,{...wd,seismic:true,Mu:5000,providedBoundaryLength:400});
 assert.ok(r.boundary.boundaryLength!==null);near(r.boundary.boundaryLengthRatio!,r.boundary.boundaryLength!/400);
 assert.throws(()=>design(d,{...wd,providedBoundaryLength:2100}));
});
test('candidate out-of-plane one-way shear hand calculation',()=>{
 const r=design(d,wd),depth=192,area=Math.PI*12**2/4*1000/150,rho=area/(1000*depth),lambda=Math.min(1,Math.sqrt(2/(1+.004*depth))),stress=Math.min(.05*25,100*1000/(6*1000*250)),Vc=Math.max(0,Math.min(.42*Math.sqrt(25),.66*lambda*Math.cbrt(rho)*Math.sqrt(25)+stress))*1000*depth/1000;
 near(r.out.effectiveDepth,depth);near(r.out.Vc,Vc);near(r.out.shearResistance,.75*Vc);near(r.out.shearRatio!,20/(.75*Vc));assert.throws(()=>design(d,{...wd,outVu:-1}));
});

test('independent event-split equilibrium reference: three formerly missed in-plane roots',()=>{
 const cases=[{lw:2000,t:200,fc:25,Nu:4538.892306369371,A:6000,M:3466.7340668455695},{lw:4000,t:300,fc:50,Nu:-764.1085625645392,A:2000,M:5791.881275210346},{lw:6000,t:200,fc:25,Nu:3534.232013360577,A:6000,M:28649.506282406965}];
 for(const {A,M,...i} of cases){const r=design({...d,...i},{...wd,Mu:0,endArea:A,maxEndArea:A});near(r.flex.capacity!,M,1e-8);}
});
test('independent strip reference and actual mesh overlap guard',()=>{
 const r=design({...d,t:300},{...wd,outNu:0});near(r.out.section.capacity!,76.76576200835022,1e-8);
 assert.throws(()=>design({...d,lw:320,sv:12.1},{...wd,endCentroid:90,providedBoundaryLength:100,endArea:0,maxEndArea:0}));
});
