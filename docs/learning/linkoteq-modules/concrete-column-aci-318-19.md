# Concrete Column — ACI 318-19 (uniaxial section preview)
Source: [concrete_column.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/concrete_column.py), [concrete_member.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/concrete_member.py), [concrete.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/concrete.py), [tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_concrete_column.py), [MIT license](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). Pinned 199eb4ee9d41f4cfe804a9f973d06ede95829899, inventory date 2026-11-23. No GPL code or bar tables imported. References 22.4.2.1/22.4.2.2, 22.2, Table 21.2.2, 10.6.1.1 and 25.2.3 per source, not independently verified.
## Input contract
Shape: rectangular tied (default), circular tied, circular spiral (conditional). Geometry and count fields conditional; all visible values required finite. Positive geometry, fc 17–70 MPa, fy 275–550 MPa, nonnegative Pu and Mu; symmetric bar layout; no overlap, rho between 1% and 8%. Rectangular face counts 2–32 integers; circular even count 4–64 or 6–64 for spiral. Factored uniaxial x moment includes second-order effects externally. Manual strength/area/diameter; no product database.
| Symbol | Meaning | Unit |
|---|---|---|
| b | Width b | mm |
| h | Depth h | mm |
| D | Diameter D | mm |
| fc | Concrete strength f′c | MPa |
| fy | Steel yield fy | MPa |
| db | Bar diameter | mm |
| Ab | Area per bar | mm² |
| cover | Clear cover to transverse steel | mm |
| tie | Transverse bar diameter | mm |
| nx | Bars per x face (corners included) |  |
| ny | Bars per y face (corners included) |  |
| n | Circular bar count |  |
| Pu | Factored compression Pu | kN |
| Mu | Factored moment including second-order effects | kN·m |
Defaults defined in engine (16 in square, 8 #9 source example, 4 ksi concrete, 60 ksi steel, 1.5 in cover, #3 tie, 1000 kN, 100 kN·m; circular 20 in diameter and 8 bars).
## Outputs and equations
Ag = gross section area mm²; Ast = bar count times Ab mm²; rho=Ast/Ag. Clear spacing is geometric only. Po=0.85 fc(Ag−Ast)+fy Ast (N, divide by 1000 for kN); Pmax=0.65×0.80 Po tied or conditional 0.75×0.85 Po spiral. Strain state c: εs=.003(c−y)/c, steel stress clipped ±fy, rectangular block or circular segment area and first moment; deduct 0.85fc from steel in block. Pn and Mn summed about centroid. φ interpolated from compression-controlled to .9 at εty+.003. 801 samples of c/H from 0.001 to 100, clipped axial capacity, interpolate maximum M at entered Pu; approximate, convergence not independently checked. Axial and moment ratios are arithmetic only; no PASS/FAIL. M capacity unavailable beyond cap. Units kN/kN·m. 3 decimal display.
## Validation
Exact engine blob a98289cd1d39bdce84c3f854c84e39e9475c1157; test blob 482ac3de9d6a600bd0508103668e12cbe4a4aacc. Executed locally Node v22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-concrete-column-31819.test.ts, 8 passed, 0 failed. Strict engine TypeScript 5.8.3: tsc --noEmit --strict --target es2022 --module esnext lib/linkoteq-modules/concrete-column-31819.ts, exit 0. Source expected Po=1323.2 kip, balanced Pn≈361.5 kip and Mn≈304 kip-ft, phi=.65; all matched test tolerances (axial relative 1e-8, balanced ±.1, pure bending interpolation .3%, others relative-scaled 1e-9). Independent circular half-block first moment and rectangular axial check, all shape cases, invalid and boundary cases passed. No full upstream test, full repository typecheck or hosted browser claimed.
## Limitations
No slenderness/magnification, biaxial interaction, tension demand, qualifying confinement, tie spacing, minimum clear spacing verification, seismic, anchorage or load combinations. Use spiral branch only after independent qualification. Section curve not an engineering approval.
