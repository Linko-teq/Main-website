# Slab Punching Shear — concrete-only ACI 318-19 candidate
Related ACI 318M-11 workbook /learning/workbooks/slab-punching-shear; no workbook formulas, rights or results verified. Independent direct-shear geometry and candidate resistance based on [MIT source helper](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/concrete.py) and [source geometry/stress hand check](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_general_footing.py). Source helper applies size effect only to the first term; implementation applies it to all three candidate terms consistent with existing Linkoteq general footing engine. This deliberate conservative arithmetic difference is not a claim of official code verification. ACI Table 22.6.5.2 candidate; licensed text not independently reviewed.
Input: position interior/flush edge/flush corner; cx,cy,h,dx,dy mm; fc MPa 17–69; Vu nonnegative net factored shear crossing perimeter kN, independently supplied. Positive dimensions and 0<dx,dy<h. Normal-weight concrete; rectangular column, uniform slab, no other free edge near selected perimeter, no openings/drop panel, no moment transfer. For edge/corner, user must independently demonstrate applicability of direct-shear-only assumption; not a full connection design. d=(dx+dy)/2, x=cx+d (interior) or cx+d/2 (edge/corner), y=cy+d (interior/edge) or cy+d/2 (corner); bo=2(x+y), 2x+y, x+y respectively. Free edges excluded. beta=max(cx,cy)/min(cx,cy); alpha=40/30/20 respectively; lambdaS=min(1,sqrt(2/(1+d/254))); q=min(sqrt(fc/psi),100)*psi, psi=.006894757293168 MPa. Candidate design stress min(.75 lambdaS q*[4,2+4/beta,2+alpha*d/bo]); concrete resistance=stress*bo*d/1000 kN; direct demand stress=1000 Vu/(bo*d); ratio=Vu/capacity. Shortfall=max(0,Vu-capacity) is concrete-only arithmetic, NOT required shear reinforcement capacity. No reinforced concrete contribution, studs/stirrups, maximum reinforced stress, outer perimeter, unbalanced moment, openings, negative loads, flexural design or code approval. No product-specific data used.
Native Node v22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-slab-punching-shear.test.ts 8/8 passed. TypeScript 5.8.3 strict engine command tsc --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions lib/linkoteq-modules/slab-punching-shear.ts exit 0. Exact engine 85faf321e4e812ccd5e86c3ce9f112e3a1b52487 and test 0bab3806a678acb083087ac8103696315f76a7f7 matched local Git hashes. Independent default 400x400 column, d200, fc30, Vu500: bo2400 mm, demand 1.0416667 MPa; edge1600 and corner1000 mm. Source footing geometry and net shear stress reproduced in US units; does not validate capacity. Other tests cover beta and perimeter ratio branches, size effect all terms, zero and strength boundary, invalid data. Tolerance 1e-9 scaled, conversion 1e-8. Numerical Cross-Checked; official ACI, independent published slab capacity benchmark, engineering review, original workbook parity, full UI/build/browser pending. Build deferred; unmerged.
## MIT notice
MIT License

Copyright (c) 2026 andrewcoul

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
