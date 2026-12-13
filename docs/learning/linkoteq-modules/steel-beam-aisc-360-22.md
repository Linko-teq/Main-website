# Steel Beam — AISC 360-22 limited compact W profile

Source: [steel.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/steel.py), [test_core.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_core.py). MIT, pinned commit; no release used. AISC 360-22 F2, F2-5, F2-6, G2.1(a), as cited by source; not independently verified against the standard. No database or standard table imported.

## Input contract (before implementation)
All fields required finite numbers, manually entered in SI; blank/nonfinite rejected. Default section is synthetic, not an AISC shape. Default loads are independently selected examples, not automatically factored.
| Symbol | Meaning | Units | Default | Numeric scope |
|---|---|---|---:|---|
| L | Simple span | m | 6 | >0 |
| wu | Full-span factored downward UDL including self-weight | kN/m | 20 | >=0 |
| ws | Service downward UDL including self-weight | kN/m | 15 | >=0 |
| Pu | Factored midspan point force | kN | 10 | >=0 |
| Ps | Service midspan point force | kN | 5 | >=0 |
| Fy | Yield stress | MPa | 345 | >0 |
| E | Elastic modulus | MPa | 200000 | >0 |
| d | Overall depth | mm | 400 | >0 |
| bf | Flange width | mm | 180 | >0 |
| tf | Flange thickness | mm | 16 | >0; 2tf<d |
| tw | Web thickness | mm | 10 | >0; tw<bf |
| h | Clear web depth, user-supplied accounting for fillets | mm | 350 | >0; h<=d-2tf |
| Sx | Elastic section modulus | mm³ | 1200000 | >0 |
| Zx | Plastic section modulus | mm³ | 1350000 | >= Sx |
| Ix | Major-axis second moment | mm⁴ | 240000000 | >0 |
| ry | Minor-axis gyration radius | mm | 45 | >0 |
| rts | Effective LTB radius | mm | 55 | >0 |
| J | Torsion constant | mm⁴ | 550000 | >0 |
| ho | Flange centroid distance | mm | 384 | >0; ho<d |
| Lb | Unbraced length | m | 3 | 0<=Lb<=L |
| Cb | User-selected moment gradient factor | — | 1 | 1<=Cb<=3 |
Reject if flange ratio bf/(2tf)>0.38 sqrt(E/Fy), web h/tw>3.76 sqrt(E/Fy), or web h/tw>2.24 sqrt(E/Fy) (limited rolled-I shear scope). User must confirm compact doubly symmetric rolled W, correct section properties, restraint conditions and load combinations; arithmetic guards do not independently establish eligibility.

## Output contract
| Output | Units | Formula / dependency |
|---|---|---|
| Mu | kN·m | wu L²/8 + Pu L/4 |
| Vu / each reaction | kN | wu L/2 + Pu/2 |
| service deflection | mm | 5 ws (1000L)^4/(384 E Ix) + 1000 Ps (1000L)^3/(48 E Ix); ws in N/mm |
| Mp | kN·m | Fy Zx / 1e6 |
| Lp | m | 1.76 ry sqrt(E/Fy)/1000 |
| Lr | m | 1.95 rts E/(0.7Fy) sqrt(jc+sqrt(jc²+6.76(0.7Fy/E)²))/1000, jc=J/(Sx ho) |
| Mn | kN·m | Mp for Lb<=Lp; min(Mp,Cb[Mp-(Mp-0.7Fy Sx/1e6)(Lb-Lp)/(Lr-Lp)]) for Lp<Lb<=Lr; elastic LTB min(Mp,Fcr Sx/1e6) otherwise |
| Fcr | MPa | Cb pi² E/(Lb_mm/rts)² sqrt(1+0.078 jc (Lb_mm/rts)²) in elastic LTB |
| phiMn | kN·m | 0.9 Mn |
| phiVn | kN | 0.6 Fy d tw /1000; source rolled-I compact shear branch phi=1 |
| flexure / shear ratios | — | Mu/phiMn, Vu/phiVn; arithmetic only, no PASS/FAIL |
Results display 3 decimals; retain float precision. No independent code compliance verdict. Deflection limits not selected. No axial load, web openings, bearing, fatigue, lateral restraint design, load combinations, vibration, noncompact or slender sections. Original live schematic uses span, section depth, loads and Lb labels. 

## Evidence
Engine blob caca967c5b13d19e6b5fb0352213604420bfc87c. Seven test cases authored in tests/linkoteq-modules-steel-beam-722.test.ts; actual execution pending. Synthetic independent arithmetic expected Mu=105 kN·m, Vu=65 kN, phiVn=828 kN. No verified engine result claimed yet.

## Executed evidence — 2026-12-13
Node v22.16.0: 7/7 passed (combined steel suite 14/14, 0 failed). Exact engine blob caca967c5b13d19e6b5fb0352213604420bfc87c; test blob ad3adc8c952676a92b098e9c1454fe94d2d84ccc; both matched branch HEAD 4b8b32c0c1340b1399ae039488a126cda82dfb54. Command: node --experimental-strip-types --test tests/*.ts (isolated directory containing the two steel test files). TypeScript 5.8.3: tsc --noEmit --strict --target es2022 --module esnext lib/linkoteq-modules/*.ts (two steel engines), exit 0. 7/7 passed; source-converted UDL and plastic capacity, synthetic Mu=105 kN·m, Vu=65 kN, phiVn=828 kN, LTB transitions and invalid/ratio cases. Original test tolerances unchanged. Vercel Preview READY previously verified for each module; no browser verification or professional engineering approval. This is not a full repository typecheck or full upstream suite.
