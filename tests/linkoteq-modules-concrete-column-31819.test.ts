import test from "node:test";
import assert from "node:assert/strict";
import {concreteColumn31819 as run,concreteColumnDefault as d} from "../lib/linkoteq-modules/concrete-column-31819.ts";
const near=(a:number,b:number,t=1e-9)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} != ${b}`);
const kip=4.4482216152605,kipft=kip*.3048;
test("source pure axial conversion and layout",()=>{const r=run(d);near(r.Po,1323.2*kip,1e-8);near(r.Pmax,.65*.8*1323.2*kip,1e-8);assert.equal(r.bars.length,8);near(r.rho,8/256);});
test("source balanced point",()=>{const r=run(d),c=.003/(.003+d.fy/r.Es)*(d.h-d.cover-d.tie-d.db/2),s=r.state(c);near(s.Pn/kip,361.5,.1/361.5);near(s.Mn/kipft,304,.1/304);near(s.phi,.65);});
test("source pure bending approximate interaction interpolation",()=>{const r=run({...d,Pu:0});near(r.Mc/kipft,.9*232.7,.003);});
test("independent rectangular axial capacity",()=>{const r=run({...d,b:400,h:500,fc:30,fy:400,Ab:500});near(r.Po,(.85*30*(200000-4000)+400*4000)/1000);});
test("circular tied and spiral geometry and caps",()=>{for(const shape of ["circle-tied","circle-spiral"] as const){const r=run({...d,shape});near(r.Ag,Math.PI*d.D**2/4);near(r.Pmax,r.Po*(shape==="circle-tied"?.65*.8:.75*.85));const s=r.state(d.D/(2*r.beta1));assert.ok(s.Mn>0);near(s.a,d.D/2);}});
test("cap and beyond, zero demand",()=>{const r=run({...d,Pu:0,Mu:0});near(r.axialRatio,0);near(r.momentRatio!,0);const s=run({...d,Pu:r.Pmax*1.001});near(s.axialRatio,1.001);assert.equal(s.momentRatio,null);});
test("invalid inputs",()=>{for(const p of [{Pu:-1},{Mu:NaN},{fc:0},{fy:Infinity},{nx:2.5},{cover:300},{Ab:1},{Ab:10000},{shape:"circle-spiral" as const,n:4}])assert.throws(()=>run({...d,...p}));});
test("independent half-circle compression block first moment",()=>{const i={...d,shape:"circle-tied" as const},r=run(i),s=r.state(i.D/(2*r.beta1)),R=i.D/2,a=R;let p=.85*i.fc*Math.PI*R**2/2,m=.85*i.fc*2*R**3/3;for(const bar of r.bars){const fs=Math.max(-i.fy,Math.min(i.fy,r.Es*.003*(s.c-bar.y)/s.c)),F=i.Ab*(fs-(bar.y<=a?.85*i.fc:0));p+=F;m+=F*(R-bar.y);}near(s.Pn,p/1000);near(s.Mn,m/1e6);});

import {concreteColumnBiaxial31819 as biax,concreteColumnMemberDefault as md} from "../lib/linkoteq-modules/concrete-column-31819.ts";
const short={...md,x:{...md.x,lu:1000},y:{...md.y,lu:1000}};
test("biaxial x axis agrees with legacy uniaxial reference",()=>{for(const shape of ["rect-tied","circle-tied","circle-spiral"] as const){const i={...d,shape};const r=biax(i,short);assert.equal(r.status,"section-preview");near(r.capacity!,run(i).Mc,.006);assert.equal(r.contour.length,181);}});
test("square section axes and combined demand",()=>{const x=biax(d,short),y=biax({...d,Mu:0},{...short,My:100}),both=biax(d,{...short,My:100});near(x.capacity!,y.capacity!,1e-7);assert.ok(both.ratio!>x.ratio!);assert.ok(both.ratio!>y.ratio!);});
test("rectangular section axis interchange",()=>{const i={...d,b:350,h:550,nx:3,ny:4},j={...i,b:i.h,h:i.b,nx:i.ny,ny:i.nx,Mu:70};const r=biax({...i,Mu:40},{...short,My:70}),s=biax(j,{...short,My:40});near(r.ratio!,s.ratio!,1e-7);});
test("automatic slenderness and magnification independent by axis",()=>{const r=biax(d,{...short,x:{...short.x,lu:4000}});assert.equal(r.x.status,"magnified");assert.equal(r.y.status,"exempt");near(r.x.delta!,1/(1-d.Pu/(.75*r.x.Pc)));near(r.x.designMoment!,r.x.delta!*Math.max(d.Mu,r.x.minimumMoment));near(r.y.designMoment!,0);});
test("curvature changes nonsway slenderness threshold",()=>{const r=biax(d,{...short,x:{...short.x,lu:3000,endMomentRatio:1},y:{...short.y,lu:3000,endMomentRatio:-1}});assert.equal(r.x.limit,22);assert.equal(r.y.limit,40);assert.equal(r.x.slender,true);assert.equal(r.y.slender,false);});
test("sway and instability fail closed; external mode explicit",()=>{const sway={...short,x:{...short.x,lu:4000,braced:false}};const r=biax(d,sway);assert.equal(r.status,"second-order-unresolved");assert.equal(r.ratio,null);assert.equal(r.x.status,"sway-analysis-required");const external=biax(d,{...sway,externalSecondOrder:true});assert.equal(external.x.status,"external");near(external.x.designMoment!,d.Mu);assert.equal(external.status,"section-preview");const unstable=biax(d,{...short,x:{...short.x,lu:50000}});assert.equal(unstable.x.status,"stability-limit");assert.equal(unstable.ratio,null);});
test("axial exceedance and no moment",()=>{const r=biax({...d,Pu:run(d).Pmax*1.001},short);assert.equal(r.status,"axial-cap-exceeded");assert.equal(r.ratio,null);const zero=biax({...d,Mu:0},short);assert.equal(zero.ratio,0);});
test("invalid member inputs fail closed",()=>{for(const m of [{...short,My:-1},{...short,sustainedRatio:1.1},{...short,x:{...short.x,k:0}},{...short,y:{...short.y,endMomentRatio:2}}])assert.throws(()=>biax(d,m));});

test("independent rectangular strip-integral benchmarks, 15 contour states",()=>{
 const expected=[
  [0,0,283.90467041,0],[0,17.5,244.89954064,77.99851479],[0,45,161.87276497,161.87276497],[0,72.5,77.99851479,244.89954064],[0,90,0,283.90467041],
  [1000,0,273.31396172,0],[1000,17.5,226.31671679,60.39022781],[1000,45,150.15669667,150.15669667],[1000,72.5,60.39022781,226.31671679],[1000,90,0,273.31396172],
  [2000,0,211.85879738,0],[2000,17.5,193.23410535,48.42244493],[2000,45,131.14223959,131.14223959],[2000,72.5,48.42244493,193.23410535],[2000,90,0,211.85879738]
 ];
 for(const [Pu,angle,Mx,My] of expected){const p=biax({...d,Pu},short).contour[angle*2];near(p.Mx,Mx,1e-7);near(p.My,My,1e-7);}
});
test("axial-cap interpolation regression, circular spiral high-strength steel",()=>{
 const i={...d,shape:"circle-spiral" as const,fc:30,fy:550,n:10,Ab:500},Pu=run(i).Pmax,u=run({...i,Pu}),r=biax({...i,Pu},short);
 near(r.contour[0].Mx,89.81773267685642,1e-8);near(u.Mc,r.contour[0].Mx,.003);assert.ok(u.curve.some(p=>p.P===Pu&&Math.abs(p.M-u.Mc)<1e-8));
});
test("high nonsway magnification requires additional review",()=>{
 const r=biax(d,{...short,x:{...short.x,lu:6500}});assert.ok(r.x.delta!>1.4);assert.equal(r.x.status,"high-magnification-review");assert.equal(r.status,"second-order-unresolved");assert.equal(r.ratio,null);
});
test("independent hand calculation for default member and diagonal bending",()=>{
 const r=biax(d,{...md,My:100});near(r.x.radius,117.31757469933196);near(r.x.slenderness,25.57161625347752);near(r.x.Pc,16407.668173153394);near(r.x.delta!,1.0884505583497606);near(r.x.minimumMoment,27.192);near(r.x.designMoment!,108.84505583497605);near(r.ratio!,.7248764673794792,1e-7);
});
