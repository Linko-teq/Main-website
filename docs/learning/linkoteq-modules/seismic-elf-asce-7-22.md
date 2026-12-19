# Seismic ELF — ASCE 7-22, limited arithmetic profile

Source: [Structural Calculations seismic module](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/seismic_loads.py); [upstream reference tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_seismic_loads.py); [MIT license](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). Source commit 199eb4ee9d41f4cfe804a9f973d06ede95829899. No release tag used. The engine implements the two-period coefficient bounds and vertical distribution, not the upstream full procedure. T and factors are manual, no tables or images copied. SI canonical units. Formula/reference section citations are taken from the source, not a representation of independently verified code compliance.

## Input contract

All inputs required and entered by the user; defaults are from the source two-story benchmark except T = 0.2 s (manual short-period example) and TL = 8 s (source default). Bounds below are arithmetic guards, not code acceptance limits. Scalar inputs have no hidden dependencies.

| Name / symbol | Definition | Unit | Type / allowed / default | Source / dependency | Invalid message |
|---|---|---|---|---|---|
| SDS | Short-period design acceleration ratio | g ratio | number > 0; 1.58 | user | positive finite |
| SD1 | One-second design acceleration ratio | g ratio | number > 0; 1.10 | user | positive finite |
| S1 | One-second mapped acceleration ratio | g ratio | number ≥ 0; 0.72 | user | nonnegative finite |
| TL | Long-period transition | s | number > 0; 8 | user | positive finite |
| T | Period already selected and checked by user | s | number > 0; 0.2 | user; no cap check | positive finite |
| R | Response modification factor | ratio | number > 0; 6.5 | user; system selection external | positive finite |
| Ie | Importance factor | ratio | number > 0; 1 | user; risk category external | positive finite |
| h (per level) | Incremental story height, base upward | m | number > 0; 3.048, 3.048 | user; ft→m boundary example | finite and positive |
| wx (per level) | Effective seismic weight | kN | number > 0; 222.411080763025, 138.33969223460156 | user; kip→kN example | finite and positive |
| stories | Ordered pairs, lowest level first | — | array, 1–20 levels; 2 | user; paired h and wx | enter 1–20 stories |

Blank inputs are rejected before numeric conversion. Non-finite calculation results rejected. No zero-weight/height level in this profile.

## Output contract

All outputs informational or load demand; no capacity or PASS/FAIL. Internal precision is full JavaScript double precision, UI typically 3 decimals, Cs/Cvx four decimals.

| Output | Unit | Reference formula | Type | Dependencies |
|---|---|---|---|---|
| Cs short | — | SDS/(R/Ie) | informational | SDS,R,Ie |
| Cs upper | — | SD1/(T R/Ie), or SD1 TL/(T² R/Ie) when T>TL | informational | SD1,T,TL,R,Ie |
| Cs lower | — | max(0.044 SDS Ie,0.01,0.5 S1/(R/Ie) if S1≥0.6) | informational | SDS,Ie,S1,R |
| Cs | — | max(min(short,upper),lower) | informational | coefficient bounds |
| k | — | clamp(1+(T−0.5)/2,1,2) | informational | T |
| W | kN | sum(wx) | informational | level weights |
| V | kN | Cs W | demand | Cs,W |
| hx | m | cumulative h | informational | all lower heights |
| Cvx | — | wx hx^k / sum(wi hi^k) | informational | hx,wx,k |
| Fx | kN | V Cvx | demand | V,Cvx |
| Vx | kN | sum(F at/above level) | demand | Fx |
| Mx | kN·m | sum(Fj (hj−height below story x)) | demand | forces, elevations |
| Mbase | kN·m | Mx at first story | demand | Mx |

## Test evidence — 2026-12-13

Engine Git blob SHA bca76b68ea7fb80a80f993d358c547db137532c3; the deployed source revision is displayed when provided by Vercel. Local Node 22.16.0, six tests passed; tsc 5.8.3 strict engine check passed. Upstream full tests not executed. Upstream short-period case: expected Cs=1.58/6.5, V=19.71353846153846 kip (=87.69018789788461 kN). Actual Cs=0.24307692307692308, V=87.69018789788461 kN. Independent hand example: two 100 kN levels, increments 3 m, Cs=0.2, k=1; expected V=40 kN, F1=40/3 kN, F2=80/3 kN, base moment=200 kN·m; actual within tolerance. Tolerance = 1e-9 × max(1,abs(expected)); no relaxed tolerance. Tests also include TL and S1 boundaries, floor, single story, unit conversion, scale invariance, invalid and overflow inputs. No utilization test: no capacity verdict. Browser rendering, keyboard and mobile verification outstanding.

## Diagram and exclusions

Original SVG with fixed base datum, incremental h, cumulative hx, wx arrows and lateral Fx arrows, dynamic story count and force labels. Schematic; not proportional geometry. Code parameters are not geometry. No ELF eligibility, SDC, system selection, period cap, hazard/site selection, drift, torsion, P–Delta, seismic combinations, design review, or 12.8.1.3 adjustment. User must check these separately. No code-compliant claim.
