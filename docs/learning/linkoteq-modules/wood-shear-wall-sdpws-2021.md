# Wood Shear Wall — SDPWS 2021 / NDS 2024 reference profile
MIT source: [wood_shear_wall.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wood_shear_wall.py), [test_wood.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_wood.py), [license](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). Pinned 199eb4ee9d41f4cfe804a9f973d06ede95829899, no release tag. No standard table reproduced. Source cites SDPWS 2021 4.1.4, Table 4.3A note 3, 4.3.3.2, 4.3.5.5.1 exception 1, 4.3.5.4.1, Eq. 4.3-1; ASCE 7-22 12.8.6 and 12.12. NDS chord design not implemented. Applicability unreviewed.
## Inputs
Required visible inputs finite. Manual panel type/product/source/edition/date are session metadata only, not verified. Segments 1–12 full height, h/b ≤3.5; positive lever b-offset/1000. Method ASD or LRFD, wind or seismic, sides 1 or 2 identical eligible, aspect standard or capacity-proportional exception; user verifies choice. vn nominal per side before adjustments; load strength-level, Eh includes rho. Drift only seismic when selected.
| Symbol | Meaning | Unit |
|---|---|---|
| segments | Full height segment lengths | m |
| height | Wall height | m |
| vn | Nominal unit shear, one side (before adjustment) | kN/m |
| G | Framing specific gravity |  |
| load | Strength-level line shear (Eh includes rho) | kN |
| offset | Total chord lever-arm deduction | mm |
| Ga | Apparent shear stiffness, one side | kN/mm |
| E | Chord modulus of elasticity | MPa |
| A | Area of one end chord | mm² |
| da | Total anchorage elongation at drift load | mm |
| rho | Seismic redundancy factor |  |
| Cd | Deflection amplification factor |  |
| Ie | Seismic importance factor |  |
| limit | User-selected allowable drift ratio |  |
Positive height,vn,G,Ga,E,A,Cd,Ie,limit; G≤1, limit≤1, rho≥1. Load, offset, da nonnegative. Defaults in engine illustrative, not product rating.
## Outputs
CG=min(0.5+G,1); unit capacity=vn CG sides; aspect 1 for h/b≤2, otherwise 1.25−0.125h/b or 2b/h. Nominal segment capacity=unit*aspect*b. Total nominal=sum. ASD wind/seismic capacity factors 1/2 and 1/2.8, demand factors 0.6/0.7; LRFD 0.8/0.5 and demand factor 1. V distributed proportional to nominal capacities. Chord couple=V h/(b−offset/1000), no gravity credited or added; not total chord design demand. Seismic ve=(Eh/rho)*share/b kN/m. With h,b in mm for bending, d1=(8/12)*ve*h³/(E*A*b) mm (exact conversion of source imperial expression); d2=ve*height(m)/(Ga*sides); d3=height(m)*da/b(m); elastic=sum, story=Cd*elastic/Ie, allowable=limit*h(mm). Ratios demand/allowance, display 3 decimals. No PASS/FAIL. No wall detailing, perforated wall, capacity distribution eligibility, anchorage, NDS member or bearing check, load combinations or verified ratings.
## Executed evidence
Node v22.16.0, 8/8 tests passed, strict TypeScript 5.8.3 engine passed. Exact engine blob f66643415f5356e17c8acf6f1bc403bc9b9408dc; test blob 0228d1f1bd4c9d0032c996042fc0c8e1b65d8527. First drift test caught factor-of-12 conversion error, corrected and reran. Upstream test_shear_wall_capacity ASD wind/seismic and test_shear_wall_published_example three drift terms matched 0.021/0.137/0.168 in (absolute 0.001 in). Independent example LRFD 38.4 kN, distribution 18/6 kN, chord 27 kN. 1e-9 scaled other cases, invalid, zero, aspect and ratio boundary. Full repository build and hosted browser/engineering validation pending.
