import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateWind722Proposal as run, DEFAULT_WIND_INPUTS as d, FT_TO_M, MPH_TO_MS, PSF_TO_KPA, MIN_Z_M } from '../lib/linkoteq-modules/wind-722-proposal.ts';
const close = (a:number,b:number,tol=1e-9) => assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`);
test('upstream flat box benchmark and SI conversion',()=>{
  const o=run(d), q=0.00256*2.41*(15/2460)**(2/9.8)*100**2;
  close(o.qh/PSF_TO_KPA,q); close(o.wallShearKn/4.4482216152605,q*0.85**2*1.3*15*100/1000); close(o.wallMomentKnm,o.wallShearKn*7.5*FT_TO_M);
});
test('independent constant-pressure wall hand check',()=>{
  const o=run({...d,heightM:3,sampleZM:0,widthM:5,speedMs:50*MPH_TO_MS,alpha:2,zgM:MIN_Z_M,kd:1,gust:1,cpWind:1,cpLee:-1,gcpi:0});
  const q=6.4*2.41*PSF_TO_KPA; close(o.qh,q); close(o.wallShearKn,30*q); close(o.wallMomentKnm,45*q);
});
test('Kd and GCpi affect surface pressures not velocity pressure; internal cancels wall resultant',()=>{
  const a=run(d),b=run({...d,kd:0.5}),c=run({...d,gcpi:0}); close(a.qz,b.qz); close(b.wallShearKn,a.wallShearKn*0.5/0.85); close(c.wallShearKn,a.wallShearKn); close(a.windMinus-a.windPlus,2*a.qh*d.kd*d.gcpi); close(a.leeMinus-a.leePlus,2*a.qh*d.kd*d.gcpi);
});
test('height floor and variable height integration against independent midpoint quadrature',()=>{
  const x={...d,heightM:25,sampleZM:0},o=run(x),n=20000,dz=x.heightM/n; let f=0,m=0;
  for(let j=0;j<n;j++){const z=(j+0.5)*dz;const q=0.00256*(x.speedMs/MPH_TO_MS)**2*PSF_TO_KPA*2.41*(Math.max(z,MIN_Z_M)/x.zgM)**(2/x.alpha);f+=q*dz;m+=q*z*dz;}
  close(o.integratedQ,f,1e-7);close(o.integratedQz,m,1e-7); close(o.profile[0].qKpa,o.qz);close(o.profile[10].qKpa,o.qh);close(run({...d,sampleZM:0}).qz,run(d).qh);
});
test('zero permitted where meaningful; exact upper and lower boundary',()=>{const a=run({...d,sampleZM:0,gcpi:0,cpLee:0});close(a.leeForceKn,0);close(a.windPlus,a.windMinus);const b=run({...d,heightM:d.zgM,sampleZM:d.zgM});close(b.kh,2.41);});
test('velocity scales with squared speed',()=>{const a=run(d),b=run({...d,speedMs:2*d.speedMs});close(b.qh,4*a.qh);close(b.wallMomentKnm,4*a.wallMomentKnm);});
test('invalid and overflowing inputs rejected',()=>{for(const patch of [{speedMs:0},{heightM:-1},{widthM:0},{sampleZM:-1},{sampleZM:10},{alpha:0},{zgM:1},{heightM:d.zgM+1},{kd:1.01},{ke:NaN},{cpWind:0},{cpLee:1},{gcpi:-1},{speedMs:Number.MAX_VALUE},{widthM:Infinity}])assert.throws(()=>run({...d,...patch}));});
