# Snow Loads — ASCE 7-22 (limited roof-step profile)

Pinned source [snow_loads.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/snow_loads.py), [upstream tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_snow_loads.py), [MIT license](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). Formula references as cited by source, not independently checked for code compliance. Source Eq. 7.3-1, 7.6-1, 7.7-1 and 7.7.1. No copyrighted tables copied. All boundary conversions explicit; empirical drift calculation in US units, outputs SI.

## Input/output contract

All inputs required finite numbers, user-entered, no database lookup. Defaults are upstream Kansas City example converted to SI, with Ce and Ct manual. Positive/nonnegative limits are numerical guards, not engineering bounds. Invalid message: all values finite; pg and W2 nonnegative; factors and dimensions positive. Blank values rejected by UI. No optional engineering input; direction selector changes the displayed profile only.

| Input and symbol | Unit | Default | Range / dependency |
|---|---|---:|---|
| Strength-level ground snow pg | kPa | 1.4364077694 | ≥0 |
| Exposure factor Ce | — | 1 | >0 |
| Thermal factor Ct | — | 1.14 | >0 |
| Winter wind parameter W2 | — | 0.55 | ≥0 |
| Upper roof fetch Lu | m | 30.48 | >0 |
| Lower roof fetch Ll | m | 12.192 | >0 |
| Roof step height H | m | 3.048 | >0 |

| Output | Unit | Formula / dependencies | Type |
|---|---|---|---|
| pf | kPa | 0.7 Ce Ct pg | demand |
| gamma | kN/m³ | min(0.13 pg(psf)+14,30) pcf converted | informational |
| hb | m | pf/gamma | informational |
| hc | m | H−hb; can be negative | informational |
| hc/hb | — | clearance/depth; undefined at hb=0 | informational |
| hd,full | m | 1.5 sqrt(pg(psf)^0.74 × fetch(ft)^0.70 × W2^1.7 / gamma(pcf)) ft; windward factor 0.75 | informational |
| hd | m | min(hd,full,max(hc,0)) | informational |
| w | m | slope×hd (4 leeward,8 windward); if truncated min(slope×hd,full²/hc,2×slope×hc) | informational |
| pd | kPa | gamma×hd | demand |
| pmax | kPa | pf+pd | demand |
| pd,end | kPa | pd max(0,1−Ll/w), zero when w=0 | demand |
| p(x) | kPa | pf+pd max(0,1−x/w), zero surcharge when w=0, x in [0,Ll] | demand |

Full floating precision internally, UI generally 3 decimals. No PASS/FAIL or drift applicability verdict. Both cases calculated separately. Source states windward truncation should be verified against 7.7.1. Linkoteq deliberately does not evaluate the source's required/no-required flag.

## Evidence

Engine blob 67482908aafa691c953210be2909298d02f88acc; test blob 8345ff056fc1ebeb1dd7a84b7213df117487880f; 7/7 Node 22.16.0 tests and strict engine tsc 5.8.3 passed 2026-12-13. Kansas City expected vs actual: Kansas City: pf 23.94 psf; leeward hd 3.763 ft, w 15.05 ft, pd 67.4 psf; windward hd 2.048 ft, w 16.4 ft, pd 36.7 psf. Actual: pf 1.1462534 kPa; leeward hd 1.14689288 m, w 4.58757152 m, pd 3.22490864 kPa; windward hd 0.62417320 m, w 4.99338559 m, pd 1.75509115 kPa. Upstream rounded benchmark: pf ±0.01 psf, hd ±0.002 ft, w ±0.02 ft, pd ±0.1 psf; independent checks absolute 1e-9 in test units. Exact source rounded tolerances used without relaxation. Additional upstream truncated leeward geometry case verified. Independent hand check pg=10 psf, Ce=Ct=1, W2=0 gives pf=7 psf, gamma=15.3 pcf, hb=7/15.3 ft, zero drift surcharge; exact within 1e-9. Tests also cover zero ground snow, blocked clearance, residual edge load, density cap, separate direction factors, invalid and overflow input. No design utilization test since no capacity verdict. Browser and full upstream suite not run.

## Diagram

Linkoteq SVG shows step H, upper/lower roof fetch Lu/Ll, depth hb, drift height hd, width w, wind arrow for selected direction, clipped edge, downward pressure arrows, datum and axes. Not to scale. Profile shows total pressure including balanced layer. Limits: no minimum load, rain-on-snow, sloped roof, parapet, sliding, partial loading, hazard lookup, combinations, or code eligibility.
