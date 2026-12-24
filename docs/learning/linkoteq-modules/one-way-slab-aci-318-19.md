# One-Way Slab — ACI 318-19 limited preview
Pinned MIT reference: [one_way_slab.rst](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/docs/source/theory/one_way_slab.rst), [test_slab.py](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/tests/elements/test_slab.py), [shear equations](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/mento/codes/aci_318_19/equations/shear.py), [LICENSE](https://github.com/mento-calc/mento/blob/4d33f7dba6108dac8d6c9562172e8f1e9697b763/LICENSE). Commit 4d33f7dba6108dac8d6c9562172e8f1e9697b763. Source-derived equations, independent implementation, no proprietary tables. Clauses 7.6.1.1, 7.7.2.2/3, 24.3.2, 21.2.2, 22.2, 22.5.5.1(c), 22.5.5.1.3, 22.5.3.1. Full code applicability not reviewed.
## Inputs
Normal weight, nonprestressed solid one-way slab, one tension layer, no stirrups/axial force, fc 17–69 MPa, fy 275–420 MPa, tension controlled only. Inputs SI for both selectable coefficient profiles (US converted, not literal US input units). Direct section moment/shear magnitudes or simple span with total factored uniform area load. No automatic self-weight/load combinations. Tension face is UI description in direct mode.
| Input | Meaning | Units |
|---|---|---|
| b | Design strip width | mm |
| h | Slab thickness | mm |
| cover | Clear cover to tension bars | mm |
| db | Bar diameter | mm |
| s | Bar spacing | mm |
| fc | Concrete strength | MPa |
| fy | Steel yield strength | MPa |
| Mu | Factored moment magnitude on strip | kN·m |
| Vu | Factored shear magnitude on strip | kN |
| L | Simply supported span | m |
| wu | Total factored uniform area load (including self-weight) | kPa |
## Outputs
d=h-cover-db/2; As=pi db²/4*b/s (fractional strip count, not discrete); Asmin=.0018 b h; a=As fy/(.85 fc b); phiMn=.9 As fy(d-a/2)/1e6, tension strain>=ey+.003. Shear phiVc=.75 min(.42,.66 lambdaS rho^(1/3))*min(sqrt(fc),8.3)*b*d/1000 in SI, with US 5/8/100 coefficients and exact conversions. lambdaS=min(1,sqrt(2/(1+d/250))) SI or d/254 US. Spacing min(3h,450,380*280/fs-2.5cover,300*280/fs), fs=2fy/3, US coefficients as source. Simple span Mu=wu*b/1000*L²/8, conservative full support reaction Vu=wu*b/1000*L/2 (not section at d). Ratios demand/resistance, steel min/provided, spacing/max. No PASS/FAIL, no punching, deflection, continuity, shrinkage/distribution steel, development, full detailing, shear reinforcement or engineering approval.
## Executed evidence
Node 22.16.0, 8/8 passed, strict engine tsc 5.8.3 exit 0. Exact engine blob e69a9b22bc14b2416d3546ec29b94cea2d315611, test blob 0889e209bb25ecb0dbff97af3f7f68679c988926. Mento metric DCR 0.573 and 1.431 at 20/50 kNm; actual 0.5725755 / 1.4314388, tolerance 0.0005 / 0.001 absolute-scaled due to rounded reference. Minimum 360 mm²; corrected US shear 18.04 kN within 0.1% and DCR 0.375 within 0.01; no rounding bar count. Independent SI expression, depth cap, scaling, span, zero, boundary/invalid inputs. Other exact checks tolerance 1e-9 scaled. Full repo build, browser, engineering review outstanding.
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
