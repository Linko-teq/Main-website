# Steel Column — AISC 360-22 limited axial compression

Pinned MIT source [steel.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/steel.py), [test_steel_column.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_steel_column.py). No release tag used. AISC 360-22 E3 and E4 as cited by source; code applicability not independently verified. Synthetic section and independent user-selected factored axial compression only. No shape database imported.

## Input contract
All required finite numbers, manually entered, blank rejected. Defaults synthetic, not a catalog shape. K factors supplied independently by user; positive length factors are arithmetic guards, not code eligibility. Section properties must be independently verified. Reject nonpositive section properties or geometry, negative demand, Ix<Iy, h>d-2tf, tw>=bf, 2tf>=d. Reject flange bf/(2tf)>0.56 sqrt(E/Fy) or web h/tw>1.49 sqrt(E/Fy); no E7 slender element calculation.
| Symbol | Meaning | Unit | Default | Range |
|---|---|---|---:|---|
| P | Factored compression P | kN | 500 | >=0 |
| H | Column height H | m | 4 | >0 |
| Kx | Effective length factor Kx | — | 1 | >0 |
| Ky | Effective length factor Ky | — | 1 | >0 |
| Kz | Torsional length factor Kz | — | 1 | >0 |
| E | Elastic modulus E | MPa | 200000 | >0 |
| G | Shear modulus G | MPa | 77000 | >0 |
| Fy | Yield stress Fy | MPa | 345 | >0 |
| A | Gross area A | mm² | 10000 | >0 |
| Ix | Major inertia Ix | mm⁴ | 200000000 | >0 |
| Iy | Minor inertia Iy | mm⁴ | 50000000 | >0 |
| J | Torsional constant J | mm⁴ | 500000 | >0 |
| Cw | Warping constant Cw | mm⁶ | 1500000000000 | >0 |
| d | Overall depth d | mm | 350 | >0 |
| bf | Flange width bf | mm | 250 | >0 |
| tf | Flange thickness tf | mm | 20 | >0; 2tf<d |
| tw | Web thickness tw | mm | 12 | >0; tw<bf |
| h | Clear web depth h | mm | 300 | >0; h<=d-2tf |

## Output contract
| Output | Units | Formula / dependency | Role |
|---|---|---|---|
| rx, ry | mm | sqrt(Ix/A), sqrt(Iy/A) | informational |
| Lcx,Lcy,Lcz | m | Kx H, Ky H, Kz H | informational |
| slenderness x,y | — | 1000 Lc/r | informational |
| Fex,Fey | MPa | pi² E/(Lc_mm/r)² | elastic stress |
| Fez | MPa | (pi² E Cw/Lcz_mm²+GJ)/(Ix+Iy) | elastic torsional stress |
| Fe | MPa | min(Fex,Fey,Fez) | governing elastic stress |
| Fcr | MPa | 0.658^(Fy/Fe) Fy if Fy/Fe<=2.25, otherwise 0.877 Fe | resistance stress |
| Pn | kN | Fcr A/1000 | nominal resistance |
| phiPn | kN | 0.9 Pn | LRFD resistance |
| ratio | — | P/phiPn | arithmetic only; no PASS/FAIL |
Output precision: 3 decimal places in UI, full float internally. Governing mode is minimum elastic stress, not a full engineering failure prediction. No tension, eccentricity, bending interaction, second-order effects, connection, stability bracing design, residual stresses beyond source formula, slender-element resistance or load combinations. No code compliance or professional engineering verdict.

## Evidence
Engine blob 0875cf934499534bcaef0db235eeef6988041604. Seven tests authored; execution pending. Source and independent arithmetic examples are in tests/linkoteq-modules-steel-column-722.test.ts.
