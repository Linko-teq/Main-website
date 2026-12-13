# General Footing — ACI 318-19 limited formula preview
Source: [general_footing.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/general_footing.py), [foundation.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/foundation.py), [concrete.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/concrete.py), [tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_general_footing.py), [MIT license](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). Pinned commit 199eb4ee9d41f4cfe804a9f973d06ede95829899 (2026 source inventory; no release tag). Only MIT reference used; no GPL data or code. Source cites ACI 318-19 22.2, 13.2.7.1, 22.5.5.1, 22.6.4.1, 22.6.5.2, 7.6.1.1/24.4.3.2 and IBC 1806/ASCE 7-22 2.4 for service bearing. Applicability not independently verified.
## Inputs
All required finite. Geometry, material and qa positive; compression and unit weights/cover nonnegative; moments signed. dy ≤ dx < h, centered column and interior punching perimeter fit; fc ≤ 69 MPa, fy ≤ 420 MPa, tension-controlled only. Normal weight concrete; no automatic material lookup. User supplies total steel area and effective depth for each direction. Independent service and concentric factored cases; user must confirm latter. Service moments at base, sign +My toward +x, +Mx toward +y. Service P excludes footing/soil; uniform cover over gross plan. Pu excludes uniform distributed weight assumed canceled by reaction for concentric case.
| Input | Meaning | Unit | Example |
|---|---|---|---:|
| Lx | Footing length x | m | 2.4 |
| Ly | Footing length y | m | 2.4 |
| h | Thickness | mm | 600 |
| cx | Column dimension x | mm | 450 |
| cy | Column dimension y | mm | 450 |
| Ps | Service column compression (excludes footing/soil) | kN | 600 |
| Mxs | Service base moment x | kN·m | 0 |
| Mys | Service base moment y | kN·m | 0 |
| gammaC | Concrete unit weight | kN/m³ | 24 |
| gammaS | Soil unit weight | kN/m³ | 18 |
| soil | Uniform soil cover | m | 0.3 |
| qa | Gross allowable soil pressure | kPa | 200 |
| Pu | Concentric factored column compression (net structural case) | kN | 850 |
| fc | Concrete strength | MPa | 25 |
| fy | Steel yield stress | MPa | 420 |
| dx | Effective depth x bars | mm | 510 |
| dy | Effective depth y bars | mm | 495 |
| Asx | Total x reinforcement across Ly | mm² | 2800 |
| Asy | Total y reinforcement across Lx | mm² | 2800 |
## Outputs
A=Lx Ly (m²); W=A(gammaC h/1000+gammaS soil) (kN); P=Ps+W; ex=Mys/P, ey=Mxs/P (m). Full contact qmax/min=P/A(1 ± 6(abs(ex)/Lx+abs(ey)/Ly)) (kPa); uniaxial partial contact length=3(L/2−abs(e)), contact ratio=length/L, qmax=2P/(A contact), qmin=0. Reject outside base or biaxial partial contact. Bearing ratio=qmax/qa. Independent concentric net qu=Pu/A. Per direction projection p=(L−column width)/2, strip width B=other plan dimension; Mu=qu B p²/2 (kN·m); Vu=qu B max(0,p−d/1000) (kN); a=As fy/(0.85 fc Bmm), phiMn=0.9 As fy(d−a/2)/1e6 (kN·m). No-stirrup phiVc per source Eq(c), psi coefficient converted exactly; size factor min(1,sqrt(2/(1+d/254))). Asmin per source grade formula, not a detailing verdict. Punching d=mean(dx,dy), bo=2(cx+cy+2d), Vu=Pu−qu(cx+d)(cy+d)/1e6, stress=1000Vu/(bo d), phi vc=.75 lambda_s sqrt(fc_psi)*psi-to-MPa*min(4,2+4/beta,2+40d/bo), with source sqrt cap. Ratios demand/resistance. Display up to 3 decimal places; no PASS/FAIL. No biaxial partial contact, factored eccentricity, moment transfer, settlement, sliding, uplift, bearing on concrete, bar distribution, anchorage, edge punching, load combinations or code applicability checks.
## Executed evidence
Node v22.16.0, node --experimental-strip-types --test tests/linkoteq-modules-general-footing-31819.test.ts: 8/8 passed, 0 failed. tsc 5.8.3 --noEmit --strict --target es2022 --module esnext lib/linkoteq-modules/general-footing-31819.ts exit 0. Engine blob 8229b1ca237d1ff630f03d819709a77764da9e37; test blob a9ec65bc80b2cb8e744d4a061fb5b816b8dc64b7; verified exact local git hash-object matches before commit. Source concentric 8 ft x 8 ft, gross service q=(140+19.2+7.04)/64 ksf, net qu=3 ksf; Mu=126.75 kip-ft; source one-way partial contact 75%; independent 2 m square qmax=100 kPa, qu=150 kPa, Mu=96 kN·m. All matched tolerance 1e-9 scaled. Full repository typecheck, build and browser review not yet verified.
