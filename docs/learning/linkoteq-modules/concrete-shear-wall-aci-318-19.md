# Concrete Shear Wall — ACI 318-19 limited preview
Pinned MIT references: [wall equations](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/mento/codes/aci_318_19/equations/wall.py), [equation tests](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/tests/equations/test_aci_318_19_wall_equations.py), [wall tests](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/tests/elements/test_shear_wall.py), [theory](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/docs/source/theory/shear_wall_aci_318_19.rst). Commit 4d33f7dba6108dac8d6c9562172e8f1e9697b763. Independent TypeScript implementation. No proprietary tables. Source cites 11.5.4.2–4, 11.6.2, 11.7.2.1, 11.7.3.1. Applicability requires review.
## Input contract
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
## Outputs
A=lw*t; aspect=hw/lw. Mesh ratios 2*pi*d_b²/(4*t*s). Alpha=.25 for aspect<=1.5, .17 for >=2, linear between; tension alpha=max(0,.17*(1+Nu*1000/(3.45*A))). Vc=alpha sqrt(fc) A/1000; Vs=rhoH fy A/1000; design cap=.75*.66 sqrt(fc) A/1000; design resistance=.75 min(Vc+Vs,Vmax). rhoHreq=max(.0025,(Vu/.75−Vc)*1000/(fy A)); rhoVmin=max(.0025,min(rhoHreq,.0025+.5*(2.5−clamp(aspect,.5,2.5))*(rhoH−.0025))). Base spacing min(3t,450); if Vu>.75Vc, additionally lw/5 horizontal, lw/3 vertical. Ratios demand/resistance and required/provided. Conservative 11.6.2 minimum used for all cases; low-shear relaxation omitted. No special walls, flexure, axial interaction, out-of-plane stability, boundary elements, coupling, openings, development, cover or shear friction. No engineering verdict.
## Actual tests
Node v22.16.0, node --experimental-strip-types --test tests/linkoteq-modules-concrete-shear-wall-31819.test.ts: 8/8 passed, zero failed. tsc 5.8.3 strict engine exit 0. Exact engine e1c1f8eecbacef545c6608444bf8a22531b74091 and test 9175637ef1854063be09e2b5c801ec8259d69ed1 matched local git hash-object. Mento metric reference Vc=1250 kN, design resistance approx 2362.5 kN (1% tolerance), cap 2475 kN, aspect transitions, vertical minimum .003373 (absolute 1e-6), conditional spacing. Independent tension, cap, scaling, zero, invalid inputs. Exact checks relative-scaled 1e-9. Full build/browser and engineering review outstanding.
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
