import assert from 'node:assert/strict';
import test from 'node:test';
import {calculateElfProposal, DEFAULT_ELF_INPUTS, FT_TO_M, KIP_TO_KN} from '../lib/linkoteq-modules/seismic-elf-proposal.ts';
const close = (actual: number, expected: number, rel = 1e-9) => assert.ok(Math.abs(actual - expected) <= rel * Math.max(1, Math.abs(expected)), `${actual} != ${expected}`);
test('upstream two-story benchmark, SI boundary', () => {
  const a = calculateElfProposal(DEFAULT_ELF_INPUTS);
  close(a.cs, 1.58/6.5); close(a.baseShearKn / KIP_TO_KN, 1.58/6.5*81.1);
  close(a.levels[0].hxM/FT_TO_M, 10); close(a.levels[1].hxM/FT_TO_M, 20);
  close(a.levels.reduce((s,l)=>s+l.forceKn,0), a.baseShearKn);
});
test('independent two-level hand calculation', () => {
  const a=calculateElfProposal({sds:1,sd1:1,s1:0,tlS:8,periodS:0.5,r:5,ie:1,stories:[{heightM:3,weightKn:100},{heightM:3,weightKn:100}]});
  close(a.cs,0.2); close(a.baseShearKn,40); close(a.levels[0].forceKn,40/3); close(a.levels[1].forceKn,80/3); close(a.baseMomentKnm,200); close(a.levels[1].overturningKnm,80); close(a.levels[1].shearKn,80/3);
});
test('period upper bounds and exponent endpoints', () => {
  const common={...DEFAULT_ELF_INPUTS,sds:1,sd1:0.6,s1:0,r:5,ie:1,tlS:4};
  const a=calculateElfProposal({...common,periodS:2.5}); close(a.csUpper,0.048); close(a.cs,0.048); close(a.k,2);
  const b=calculateElfProposal({...common,periodS:4}); const c=calculateElfProposal({...common,periodS:4.000001}); close(b.csUpper,0.03); close(c.csUpper,0.6*4/(4.000001**2*5)); close(c.cs,0.044);
});
test('S1 threshold and lower floor', () => {
  const common={...DEFAULT_ELF_INPUTS,sds:0.1,sd1:0.05,r:8,ie:1,periodS:8,tlS:8};
  close(calculateElfProposal({...common,s1:0.59999}).cs,0.01);
  close(calculateElfProposal({...common,s1:0.6}).cs,0.0375);
});
test('single story and scale-invariant SI distribution', () => {
  const a=calculateElfProposal({...DEFAULT_ELF_INPUTS,stories:[{heightM:3,weightKn:100}]}); close(a.levels[0].cvx,1); close(a.baseMomentKnm,3*a.baseShearKn);
  const b=calculateElfProposal({...DEFAULT_ELF_INPUTS,stories:DEFAULT_ELF_INPUTS.stories.map(s=>({...s,heightM:s.heightM*2}))}); const c=calculateElfProposal(DEFAULT_ELF_INPUTS); close(b.levels[0].cvx,c.levels[0].cvx); close(b.baseMomentKnm,c.baseMomentKnm*2);
});
test('invalid and overflowing inputs rejected', () => {
  for (const patch of [{sds:0},{sd1:0},{s1:-1},{r:0},{ie:NaN},{periodS:-1},{tlS:Infinity},{stories:[]},{stories:[{heightM:0,weightKn:1}]},{stories:[{heightM:1,weightKn:-1}]},{stories:[{heightM:Number.MAX_VALUE,weightKn:Number.MAX_VALUE}]}]) assert.throws(()=>calculateElfProposal({...DEFAULT_ELF_INPUTS,...patch}));
});
