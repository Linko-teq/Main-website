# Wind Loads — ASCE 7-22 (limited flat-wall profile)

Pinned source: [wind_loads.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wind_loads.py); [upstream tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_wind_loads.py); [MIT license](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). No package release tag used. Source cites Eq. 26.10-1, Eq. 27.3-1. No coefficient tables or images copied. Canonical SI units; source US coefficient evaluated with speed converted to mph and pressure to kPa. Scope is one direction of a flat-roof rectangular building, not full MWFRS design.

## Input/output contract

All inputs are required finite user-entered numeric values; defaults are the upstream flat-box example converted to SI. Alpha, zg, Kzt, Ke, Kd, G, Cp,w, Cp,l and GCpi require independent engineering selection. No implicit database lookup or standard compliance check. Blank UI fields are rejected. Ranges are numerical scope only. Error: identify finite-number requirement or report the allowed ranges below.

| Input / symbol | Unit | Default | Allowed range / dependency |
|---|---|---:|---|
| Basic wind speed V | m/s | 44.704 | positive |
| Wall / roof height h | m | 4.572 | positive; h ≤ zg |
| Projected wall width B | m | 30.48 | positive |
| Sample elevation z | m | 4.572 | 0 ≤ z ≤ h |
| Exposure exponent α | — | 9.8 | positive |
| Gradient height zg | m | 749.808 | ≥ 4.572 |
| Topographic factor Kzt | — | 1 | positive |
| Ground elevation factor Ke | — | 1 | positive |
| Directionality factor Kd | — | 0.85 | 0 < Kd ≤ 1 |
| Gust factor G | — | 0.85 | positive |
| Windward coefficient Cp,w | — | 0.8 | positive |
| Leeward coefficient Cp,l | — | −0.5 | ≤ 0 |
| Internal coefficient magnitude GCpi | — | 0.18 | ≥ 0 |

| Output / symbol | Unit | Formula and dependencies | Type |
|---|---|---|---|
| Kz, Kh | — | 2.41(max(z,4.572)/zg)^(2/alpha), Kh at h | informational |
| qz, qh | kPa | 0.00256 Kz Kzt Ke V_mph² × 0.04788025898033584; qh at h; no Kd | demand |
| External windward / leeward | kPa | qz Kd G Cp,w; qh Kd G Cp,l | demand |
| Signed wall pressure cases | kPa | p_ext ∓ qh Kd GCpi | demand |
| Iq, Iqz | kPa·m, kPa·m² | integral q(z) dz and q(z) z dz, 0 to h | informational |
| Windward force Fw | kN | B Kd G Cp,w Iq | demand |
| Leeward force Fl | kN | −p_ext,l B h | demand |
| Wall-only shear F | kN | Fw + Fl; internal pressure cancels | demand |
| Wall-only overturning M | kN·m | B Kd G Cp,w Iqz + Fl h/2 | demand |
| Velocity profile | m, kPa | 11 evenly spaced elevations between 0 and h | informational |

All output calculations retain double precision, display generally 3 decimal places. No PASS/FAIL criterion.

## Benchmark and tests

Engine Git blob e4d98a55646782d34ea7527de804e3a87672be51; test Git blob 4a5d0d0c81b9ea282f8541d68b6f1353f7d3b030. Seven Node 22.16.0 tests and strict engine tsc 5.8.3 passed on 2026-12-13. Test 1 reproduces source test_base_shear_flat_box_hand_calc (V=100 mph, h=15 ft, B=100 ft, Cp,w=0.8, Cp,l=−0.5, Kd=G=0.85, Kzt=Ke=1). Expected qh = 1.0432888119532853 kPa, F = 136.55478985210542 kN, M = 312.164249601913 kN·m, actual same to displayed precision. Independent constant pressure example (V=50 mph, h=3 m, B=5 m, Kz=2.41, Kd=G=1, Cp,w=1, Cp,l=−1) gives q=6.4×2.41×0.04788025898033584 kPa, F=30q, M=45q; test verifies each. Variable height analytic integrals checked against independent 20,000 strip midpoint integration, tolerance 1e-7 × max(1,abs(expected)); other comparisons 1e-9 × max(1,abs(expected)). Source uses trapezoid 200 intervals for variable profile, Linkoteq integrates the stated power law analytically; no claim of exact variable-profile equality to source. Kd separation, internal pressure cancellation, zero boundaries, squared-speed scaling and invalid/nonfinite inputs tested. No capacity utilization check because no capacity/design verdict. Upstream full suite and browser accessibility not tested.

## Original diagram

Live SVG: flat wall elevation and cross-section, wind direction V, sample z, h, B in plan, wall pressure direction and magnitudes, q(z) profile, ground datum and axes. Schematic not to scale. Pressure arrows denote external pressure only; signed net cases listed separately. No roof or side-wall design, no C&C, minimum design load, hazard/terrain selection, tornado, or code-compliance verdict.
