# Cantilever Retaining Wall — limited dry static preview
Source: [retaining_wall.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/retaining_wall.py), [foundation.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/foundation.py), [tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_retaining_wall.py), [MIT license](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). Pinned 2026 source commit 199eb4ee9d41f4cfe804a9f973d06ede95829899, no release tag. Independently implemented equations, no GPL sources or proprietary tables. Source cites IBC 2024 1807.2.3, 1806; ACI 318-19 22.2, 13.3.6 and 22.5.5.1; ASCE 7-22 2.3.1. Applicability unreviewed.
## Input contract
Per metre of wall. Uniform vertical stem, dry level cohesionless backfill, no water, active pressure condition verified by user, normal weight concrete. Method Rankine or equivalent fluid (conditional phi/efp). Required active inputs finite. Positive geometry, material, weights and allowable pressure; q >= 0, 0 <= mu <= 1, 0 < d < 1000t, fc <= 69 MPa, fy <= 420 MPa, 0 < factor <= 3; rankine 0 < phi < 60 degrees; fluid efp > 0. User supplies material values and effective depth. 
| Symbol | Meaning | Unit | Example |
|---|---|---|---:|
| H | Retained height above base | m | 3 |
| t | Uniform stem thickness | m | 0.3 |
| toe | Toe projection | m | 0.6 |
| heel | Heel projection | m | 1.2 |
| hf | Base thickness | m | 0.3 |
| gamma | Dry soil unit weight | kN/m³ | 19 |
| gc | Concrete unit weight | kN/m³ | 24 |
| phi | Soil friction angle | deg | 30 |
| efp | Equivalent fluid pressure gradient | kN/m³ | 6.333333333333333 |
| q | Uniform surcharge | kPa | 0 |
| mu | Base friction coefficient |  | 0.5 |
| qa | Gross allowable bearing | kPa | 200 |
| fc | Concrete strength | MPa | 25 |
| fy | Steel yield stress | MPa | 420 |
| d | Stem effective depth | mm | 240 |
| As | Stem vertical tension steel per metre | mm²/m | 1200 |
| factor | Lateral load factor (user selected) |  | 1.6 |
## Output contract
K=tan²(45−phi/2) or efp/gamma. B=toe+t+heel; Hv=H+hf. Ws=gc*t*H, Wf=gc*B*hf, Wh=gamma*heel*H (kN/m). N=sum weights; Mr=sum weight times toe arm (kN·m/m). Pa=K gamma Hv²/2, Pq=K q Hv, Fh=Pa+Pq; Mo=Pa Hv/3+Pq Hv/2. FSot=Mr/Mo, FSsl=mu*N/Fh, no passive or vertical surcharge credit. Gross bearing includes q*heel at heel centroid; Nb=N+q*heel, x=(Mr+q*heel*(toe+t+heel/2)−Mo)/Nb, e=x−B/2. Reject x outside base. Full contact qtoe/qheel=Nb/B*(1∓6e/B); otherwise triangular contact 3(B/2−abs(e)), qmax=2Nb/contact, qmin=0. Bearing ratio=max/qa. Stem Mu=factor*(K gamma H³/6+K q H²/2), Vu=factor*(K gamma H²/2+K q H) at base, conservative versus source shear at d. Tension-controlled phiMn=.9 As fy(d−a/2)/1e6 with a=As fy/(.85fc*1000); phiVc source no stirrup size-effect Eq(c), exact psi conversion, capped source coefficient; ratios demand/resistance. Display 3 decimals, no PASS/FAIL. No toe/heel reinforcement design, water, seismic, Coulomb/sloped soil, sliding passive, key, global stability, settlement, anchorage, minimum steel, load combinations or full engineering verification.
## Evidence
Node v22.16.0 command node --experimental-strip-types --test tests/retaining-wall.test.ts: 8/8 passed, 0 failed. TypeScript 5.8.3 strict engine check (tsc --noEmit --strict --target es2022 --module esnext lib/linkoteq-modules/retaining-wall-31819.ts), exit 0. Engine blob 9b2ff5ef533b14cd5265fa688256307692b380da; test blob 417436c1bb48ef105f2ba6bcf8910a571c38bf0c; exact local git hash-object matched. Source hand case Pa=2.42 kip/ft, Mr=31.425 kip-ft/ft; FSot=31.425/(2.42*11/3), FSsl=.5*7.35/2.42; stem Mu=1.6*(1/3)*.12*1000/6 kip-ft/ft. Independent equivalent fluid, surcharge, partial contact equilibrium, invalid and zero friction cases; tolerance 1e-9 scaled. Full repository typecheck/build and hosted browser review outstanding.
