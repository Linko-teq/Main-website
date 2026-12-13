# Combined Footing — ACI 318-19 limited longitudinal preview
Source: [combined_footing.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/combined_footing.py), [foundation.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/foundation.py), [concrete.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/concrete.py), [tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_combined_footing.py), [MIT license](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). Pinned 2026 source 199eb4ee9d41f4cfe804a9f973d06ede95829899, no release tag; independent arithmetic based on MIT formulas. No proprietary data. Source cites ACI 318-19 22.2, 22.5.5.1, 21.2.2; IBC 1806 / ASCE 7-22 2.4 for service soil. Applicability unreviewed.
## Inputs
Rectangular footing with two nonoverlapping columns along centerline; positions measured from left. All required finite, positive geometry/material/qa, compression and W nonnegative, fc ≤ 69 MPa, fy ≤ 420 MPa, depths below h. Positive clockwise service moments. W is manual total uniform service dead weight. Net factored loads independently entered, no factored moments or lateral loads, uniform distributed dead load assumed canceled. Full factored contact required. Tension-controlled flexure only. User confirmation gates structural display.
| Symbol | Meaning | Unit | Default |
|---|---|---|---:|
| L | Length | m | 6 |
| B | Width | m | 2 |
| h | Thickness | mm | 750 |
| x1 | Column 1 center from left | m | 1 |
| x2 | Column 2 center from left | m | 5 |
| c1 | Column 1 longitudinal dimension | mm | 400 |
| c2 | Column 2 longitudinal dimension | mm | 450 |
| Ps1 | Service column 1 compression | kN | 700 |
| Ps2 | Service column 2 compression | kN | 900 |
| Ms1 | Service moment 1 (clockwise +) | kN·m | 0 |
| Ms2 | Service moment 2 (clockwise +) | kN·m | 0 |
| W | Uniform service footing/soil weight | kN | 350 |
| qa | Gross allowable soil pressure | kPa | 250 |
| Pu1 | Net factored compression 1 | kN | 1000 |
| Pu2 | Net factored compression 2 | kN | 1300 |
| fc | Concrete strength | MPa | 28 |
| fy | Steel yield | MPa | 420 |
| db | Effective depth bottom steel | mm | 650 |
| dt | Effective depth top steel | mm | 650 |
| Ab | Total bottom longitudinal steel | mm² | 4500 |
| At | Total top longitudinal steel | mm² | 4500 |
## Outputs
Service R=Ps1+Ps2+W, eccentricity e=[Ps1(x1−L/2)+Ps2(x2−L/2)+Ms1+Ms2]/R. Within kern qL/R=R/(LB)(1∓6e/L), otherwise triangular pressure over contact length 3(L/2−abs(e)); reject resultant outside base. Gross bearing ratio=max(qL,qR)/qa. Factored net U=Pu1+Pu2 and eu similarly without moments or W. Integrate linear upward pressure q0+kx in kN/m minus column compression distributed uniformly over each column width. V(x)=q0 x+k x²/2−sum(P/c*((x−a)+−(x−b)+)); M(x)=q0 x²/2+k x³/6−sum(P/(2c)*((x−a)+²−(x−b)+²)); a,b column faces in m, positive part max(0,z). Piecewise extrema candidates: endpoints, faces, roots of V and V′. Positive/negative moment extrema exclude column interiors; peak absolute shear includes all sections as conservative comparison against lower of top/bottom no-stirrup capacities, not code critical-section design. phiMn=.9 As fy(d−a/2)/1e6 where a=As fy/(.85 fc Bmm), only tension-controlled. phiVc=.75 min(5,8 lambda_s rho^(1/3)) sqrt(fc_psi)*psi-to-MPa Bmm d/1000 per source. lambda_s=min(1,sqrt(2/(1+d/254))). Demand ratios and end equilibrium residuals; display 3 decimals.
Limitations: no punching, transverse strip, local bearing, minimum steel or detailing, anchorage, settlement, load combinations, biaxial loading, factored moments or factored partial contact. No automatic weight or material database. Service bearing not independently displayed when structural case invalid. No PASS/FAIL.
## Executed evidence
Node v22.16.0: 8/8 passed, zero failed. TypeScript 5.8.3 strict isolated engine typecheck exit 0. Local commands: node --experimental-strip-types --test tests/combined.test.ts (same bytes as committed test file); tsc --noEmit --strict --target es2022 --module esnext lib/linkoteq-modules/combined-footing-31819.ts. Engine blob 8b6dcf09879d189f1917c47ac189cffa78760f17, test blob 7ccd7a6d07a8849a87f9fbb1a9b3387a3f17935a, exact git hash-object matches. Source converted service bearing and negative moment closed form, free-end closure; independent symmetric q=100 kPa service, 150 kPa factored, Mnegative=450 kN·m, Mpositive=96 kN·m; partial contact 75%, kern boundary and invalid inputs. Tolerance 1e-9 relative-scaled, source moment 1e-8. Full build and hosted browser pending.
