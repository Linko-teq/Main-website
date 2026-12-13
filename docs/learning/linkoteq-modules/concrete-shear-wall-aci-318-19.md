# Concrete Shear Wall — ACI 318-19 limited preview
Pinned MIT references: [wall equations](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/mento/codes/aci_318_19/equations/wall.py), [equation tests](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/tests/equations/test_aci_318_19_wall_equations.py), [wall tests](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/tests/elements/test_shear_wall.py), [theory](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/docs/source/theory/shear_wall_aci_318_19.rst). Commit 4d33f7dba6108dac8d6c9562172e8f1e9697b763. Independent TypeScript implementation. No proprietary tables. Source cites 11.5.4.2–4, 11.6.2, 11.7.2.1, 11.7.3.1. Applicability requires review.
## Original ordinary-wall shear input contract
SI mm, MPa, kN; normal weight concrete, solid ordinary cast-in-place rectangular wall, two identical reinforcement curtains. Whole wall or clear pier height, no openings; positive geometry and mesh; fc 17–69 MPa, fy 275–420 MPa; positive spacing greater than diameter; mesh thickness guard not a cover check. Nonnegative factored in-plane shear; signed concurrent axial force, positive compression. No axial capacity verdict.
| Input | Meaning | Unit |
|---|---|---|
| lw | Wall length | mm |
| hw | Whole wall or clear pier height | mm |
| t | Wall thickness | mm |
| fc | Concrete compressive strength | MPa |
| fy | Distributed reinforcement yield strength | MPa |
| dh | Horizontal bar diameter (each face) | mm |
| sh | Horizontal bar spacing | mm |
| dv | Vertical bar diameter (each face) | mm |
| sv | Vertical bar spacing | mm |
| Vu | Factored in-plane shear magnitude | kN |
| Nu | Concurrent factored axial force (+ compression) | kN |
## Original ordinary-wall shear outputs
A=lw*t; aspect=hw/lw. Mesh ratios 2*pi*d_b²/(4*t*s). Alpha=.25 for aspect<=1.5, .17 for >=2, linear between; tension alpha=max(0,.17*(1+Nu*1000/(3.45*A))). Vc=alpha sqrt(fc) A/1000; Vs=rhoH fy A/1000; design cap=.75*.66 sqrt(fc) A/1000; design resistance=.75 min(Vc+Vs,Vmax). rhoHreq=max(.0025,(Vu/.75−Vc)*1000/(fy A)); rhoVmin=max(.0025,min(rhoHreq,.0025+.5*(2.5−clamp(aspect,.5,2.5))*(rhoH−.0025))). Base spacing min(3t,450); if Vu>.75Vc, additionally lw/5 horizontal, lw/3 vertical. Ratios demand/resistance and required/provided. Conservative 11.6.2 minimum used for all cases; low-shear relaxation omitted. No special walls, flexure, axial interaction, out-of-plane stability, boundary elements, coupling, openings, development, cover or shear friction. No engineering verdict.
## Historical tests — original shear engine only
Node v22.16.0, node --experimental-strip-types --test tests/linkoteq-modules-concrete-shear-wall-31819.test.ts: 8/8 passed, zero failed. tsc 5.8.3 strict engine exit 0. Exact engine e1c1f8eecbacef545c6608444bf8a22531b74091 and test 9175637ef1854063be09e2b5c801ec8259d69ed1 matched local git hash-object. Mento metric reference Vc=1250 kN, design resistance approx 2362.5 kN (1% tolerance), cap 2475 kN, aspect transitions, vertical minimum .003373 (absolute 1e-6), conditional spacing. Independent tension, cap, scaling, zero, invalid inputs. Exact checks relative-scaled 1e-9. Full build/browser and engineering review outstanding.
## Extended wall candidate — separate from original ordinary-wall shear
The existing Chapter 11 calculation is retained; special wall mode labels it an ordinary-wall reference, not a seismic result. This extension is an independent candidate using Linkoteq's rectangular section strain-compatibility convention. No licensed ACI text was accessible to verify exact clauses or applicability. Candidate references for review: Chapters 18 and 22, 18.10.4, 18.10.6, 22.2, Table 21.2.2, 22.5.5.1 and Chapter 11 slender-wall procedure. No engineering verdict.
### In-plane flexure and end steel sizing
Inputs: whole-wall concurrent signed axial Nu and nonnegative factored moment magnitude Mu (kN, kN·m), clear cover to outer horizontal reinforcement, additional vertical area per end total across both faces, centroid from end, maximum trial area per end. Identical end groups and symmetric curtains; no openings, flanges, coupling or unequal ends. Vertical bar centerline setback e=cover+dh+dv/2, n=ceil((lw−2e)/sv)+1 bars per face; actual assumed spacing=(lw−2e)/(n−1), disclosed, and must match constructed layout. End groups are additive to mesh, not a constructible bar schedule. Numerical section steel limit 8% is not a wall detailing rule. Normal-weight concrete and original material scope. For width t and bending depth lw: epsilon_cu=.003, Es=200000 MPa, beta1 per legacy ACI formula, Whitney block stress .85fc, steel stress clipped ±fy; deduct displaced concrete at bar centers; compute Pn/Mn and tied strain-dependent phi from .65 to .90. At concurrent Nu, sample 601 depths then refine all detected roots for reduced axial resistance; select largest reduced moment. Interpolate across bar-center block jumps. Conditional tied-section compression cap .8*.65 Po; tensile cap -.9 fy Ast. Both are numerical scope guards, not wall-specific compliance. Trial added end area estimated by binary search within user bound (assumes monotonic feasible branch; verify constructibility and final capacity independently). No combined in-plane/out-of-plane moment interaction.
### Special seismic wall screening
Explicit switch plus separately supplied externally amplified seismic shear. Extreme elastic edge stress Nu/Ag ± Mu/S; compare to .20fc and show .15fc discontinuation reference; screen both ends, not a waiver. Selected stress or displacement route requires independently established ACI applicability. Candidate displacement screen for geometry hw/lw>=2 only, drift input floored at .005 and c_limit=lw/(600*1.5*drift); c is maximum of nominal and reduced-force roots at entered axial load for conservative triage, not a verified ACI critical-section definition. Required boundary length=max(c−.1lw,c/2), compared with provided symmetric boundary length; candidate vertical extent max(lw,Mu*1000/(4*seismicShear)) shown only for selected displacement screen with positive seismic shear; candidate thickness reference hu/16 and 300 mm where c/lw>=.375 and aspect>=2. All dimensional rules require applicability review; no actual confinement cage/hoop design, development, anchorage, reversal envelope, effective flange, splice or Chapter 18 detailing checks. Candidate special-wall shear uses alpha=.25 to .17 with wall aspect, horizontal mesh, phi=.75 and .66 sqrt(fc) Acv cap; axial tension case unresolved, no automatic amplification or complete special wall mesh/minimum/individual-pier/group checks. No reuse of ordinary wall shear as special-wall verdict.
### Out-of-plane 1 m strip
Separate concurrent factored axial, moment and shear per metre; two vertical curtains with per-face area 1000*pi*dv²/(4sv), same centerline setback, strip section equilibrium with depth t. No boundary steel credited. Explicit external second-order moment (default) or illustrative braced magnification: Ig=1000t³/12, r=sqrt(Ig/Ag), kL/r, Ec=4700 sqrt(fc), EI=.4 Ec Ig/(1+sustained fraction), Pc=pi²EI/(kL)², delta=max(1,1/(1−max(0,Nu)/(.75Pc))), minimum moment=max(0,Nu)(15+.03t)/1000, magnify larger moment. Unbraced, nonpositive denominator or delta>1.4 withholds combined strip bending ratio. This is an illustrative model, not verified slender-wall deflection design. No support, out-of-plane displacement, crack, anchorage or combined biaxial checks. Candidate concrete-only one-way shear (no transverse shear credited): effective depth=t−e, rho=As/(1000d), lambda_s=min(1,sqrt(2/(1+.004d))), axial term=min(.05fc,Nu*1000/(6Ag)), Vc=max(0,min(.42 sqrt(fc),.66 lambda_s rho^(1/3) sqrt(fc)+axial term))*1000*d/1000; phi Vc=.75Vc. Verify axial term, size effect, applicability and all code limitations. Out-of-plane and in-plane results are independent; do not infer complete wall compliance.
### Validation status
Current engine blob 821a371f89bbfa8ee7f35612e9b96e9883f7ba4b; test blob df1af855aba392065716c026e268f6aa59ea807f. Original 8/8 tests and source benchmark apply only to original engine. Ten new regression cases added (18 total defined): geometry, section equilibrium sanity, demand scaling, additional steel sizing, boundary stress/displacement and length, strip Euler arithmetic, stability guards, axial scope/invalid inputs, candidate one-way shear hand check. New cases not executed at recording. Strict TypeScript, independent section/boundary/strip benchmarks, licensed ACI clauses, final build and browser remain pending. Whole extended module status Proposal; no PASS/FAIL. 
## MIT notice
MIT License

Copyright (c) 2024-2026 Juan Pablo Romaris and Mehdí Caballero

Permission is hereby granted, free of charge, to any person obtaining a copy of this
software and associated documentation files (the "Software"), to deal in the Software
without restriction, including without limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons
to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE
FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.
