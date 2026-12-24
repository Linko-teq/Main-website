# Concrete Beam — ACI 318-19 limited positive flexure
Pinned MIT source [concrete_beam.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/concrete_beam.py), [concrete.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/concrete.py), [test_concrete_beam.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_concrete_beam.py), [LICENSE](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE), commit dated 2026-11-23 per source audit. No release used. Clauses cited by source: 22.2, 21.2.2, 22.5.5.1, 22.5.8.5.3, 9.6.1.2, 9.6.3.4, 9.7.6.2.2, 25.2.1 and 24.2.3.5. Applicability not independently checked against standard. No proprietary bar tables imported.
## Input contract
Section type rect or tee first. All numeric fields finite and required except flange geometry hidden for rectangular (defaults retained) and stirrup geometry reset to zero for absent stirrups. Manual effective flange width, actual bar diameter/area, verified material strength and Ec. Loads include self-weight; factored and service independently supplied. Single span, positive bending, normal weight, single tension layer, no compression steel. fc 17–69 MPa, fy positive ≤550, fyt positive ≤413.7, 2–30 bars integer; bar area between 0.75 and 1.1 times circular area (sanity guard only). All dimensions/strengths positive except stirrup fields jointly zero or positive, nonnegative loads. T flange bf≥b, 0<hf<h. Reject geometrically overlapping bars and non-tension-controlled strain. No code eligibility verdict.
| Symbol | Meaning | Unit | Default |
|---|---|---|---:|
| L | Span L | m | 6 |
| b | Web width bw | mm | 300 |
| h | Overall depth h | mm | 600 |
| bf | Effective flange width bf | mm | 900 |
| hf | Flange thickness hf | mm | 100 |
| fc | Concrete strength f′c | MPa | 28 |
| fy | Longitudinal yield fy | MPa | 420 |
| fyt | Stirrup yield fyt | MPa | 400 |
| Ec | Concrete modulus Ec | MPa | 25000 |
| cover | Clear cover | mm | 40 |
| db | Bar diameter db | mm | 25 |
| Ab | Area of one bar | mm² | 490 |
| n | Number of bottom bars | — | 3 |
| ds | Stirrup diameter | mm | 10 |
| Av | Total stirrup leg area Av | mm² | 157 |
| s | Stirrup spacing s | mm | 200 |
| agg | Aggregate size | mm | 20 |
| wu | Factored UDL wu | kN/m | 40 |
| Pu | Factored midspan load Pu | kN | 0 |
| ws | Service UDL ws | kN/m | 25 |
| Ps | Service midspan load Ps | kN | 0 |
## Output contract
All outputs numerical except hasMin, AvRequired flags and nullable sMax. Display three decimals (strain more precision), full float internal.
| Outputs | Unit | Method/dependencies |
|---|---|---|
| d, As, clear, clearMin | mm, mm², mm, mm | h-cover-ds-db/2; n Ab; clear=(b-2(cover+ds)-n db)/(n-1); max(25.4,db,4agg/3) |
| beta, a,c,eps,ey | ratio, mm, mm, ratio, ratio | beta1 source psi thresholds; equilibrium 0.85fc block area=As fy; c=a/beta; eps=.003(d-c)/c; ey=fy/Es |
| Mn, phiMn | kN·m | As fy times lever arm to compression centroid; phi=.9 within tension-controlled scope |
| Mu,Vu | kN·m,kN | wu L²/8+Pu L/4; (wuL+Pu)/2 |
| rho,lambdaS | ratio | As/(bd); min(1,sqrt(2/(1+d/254))) |
| AvMin, hasMin, AvRequired | mm², bool | source US empirical factors converted exactly; minimum reinforcement demand trigger; no exemptions checked |
| Vc,Vs,VsMax,phiVn | kN | source 22.5.5.1(a)/(c), cap at 5sqrt(fcpsi), Vs=Av fyt d/s, VsMax=8sqrt(fcpsi)bw d with psi conversion, phi=.75 |
| sMax,AsMin | mm,mm² | source spacing limit d/2 or d/4 capped 24 or 12 in; AsMin source simplified conservative value without exceptions |
| Ag,Ig,kd,Icr | mm²,mm⁴,mm,mm⁴ | gross area/centroid, transformed cracked section via first moment equilibrium and bisection, Es=29e6 psi |
| Mcr,Ma,Ie,delta | kN·m,kN·m,mm⁴,mm | Mcr=7.5 sqrt(fcpsi) converted times Ig/tension distance; Ma service moment; Ie per source 24.2.3.5; delta=5ws Lmm⁴/(384Ec Ie)+1000Ps Lmm³/(48Ec Ie) |
| flexRatio,shearRatio | — | demand/resistance; arithmetic only |
No PASS/FAIL, automatic combinations, negative moment, doubly reinforced, seismic detailing, long-term creep, crack control spacing, deflection limits, bar development, torsion, flange eligibility, shear exceptions or full minimum steel detailing. Show detailing quantities and flags as review items only.
## Executed evidence — 2026-12-13
Node v22.16.0: 9/9 passed, 0 failed. Command node --experimental-strip-types --test tests/linkoteq-modules-concrete-beam-31819.test.ts. Strict engine TypeScript 5.8.3 exit 0, tsc --noEmit --strict --target es2022 --module esnext lib/linkoteq-modules/concrete-beam-31819.ts. Local engine blob 73e22f182558a945e831b91eb5338f6aed0ea877; test blob 5cdbd0c45360bef039e4086b6e10cead954bf1cb; exact GitHub blob equality checked before commit. Source benchmarks: simple span demand and shear, singly reinforced rect, T flange, no stirrup size effect. Independent default Mu=180 kN·m, Vu=120 kN; cracked rectangle closed form, T block in web, zero and cracking boundary, utilization around unity, invalid cases. All assertions matched (1e-9 relative-scaled or 1e-8 for conversions). Not full upstream suite or full repository typecheck; browser, build and engineering review pending.


## Design and Detailing extension — 2026-12-13
Owner requested extension of the existing route rather than duplicate module. Original Check engine and UI retained unchanged; modes use separate input state. New `concrete-beam-reinforcement-31819.ts` implements positive flexure of rectangular/T sections with one or two aligned tension rows, optional prescribed top compression row, user-supplied bar diameter/area, common fy, cover/stirrup/aggregate and vertical clear spacing. Direct factored Mu kN·m. ACI 318-19 candidate only; pinned MIT [doubly reinforced quadratic source and section tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_concrete_beam.py), [minimum and inverse area](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/concrete.py).
Strain compatibility eps=.003(c-y)/c, stress clipped to ±fy, subtract 0.85fc from steel centroid inside compression block (lumped area approximation); solve zero axial resultant by bisection, reject residual above 1e-7 scaled, non-tension-controlled extreme or wrong layer stress signs. Compression block centroid via flange/web areas; phi=.90 only within extreme tensile strain >= fy/Es+.003. AsMin conservative source expression, no exceptions. Width of all rows restricted to web; 2–30 bottom bars, second row absent or evenly spaced subset aligned vertically; horizontal clear max(25.4,db,4agg/3), vertical gap 25.4 mm; spacing flags only. ReferenceArea gives fixed-depth singly reinforced reference (ignores prescribed compression steel), null if tension-controlled limit exceeded. Design enumerates 1–12 entered bar size options, one/two layers, rejects candidates outside selected spacing, minimum steel, tension-controlled or strength screens; ranks smallest tension area first, then layers/count; not cost optimization. Top bar geometry is prescribed, not optimized. No proprietary product tables.
New outputs: row areas, clear spacing, strains/stresses/forces, c,a,d, As/AsMin, phiMn, DCR, residual, reference area, eligible layout count and first 12 ranked candidates. Dynamic section with compression block and bar positions; user product provenance session only. Related workbook `/learning/workbooks/concrete-beam-reinforcement`; original workbook formulas not accessed and parity unverified. Excludes bundles, skin/hanger steel, development, cracking, shear/deflection for multilayer, negative bending, seismic and full code details. No CSA engine introduced.
Native verification: Node 22.16.0 `node --experimental-strip-types --test tests/linkoteq-modules-concrete-beam-reinforcement-31819.test.ts` 8/8 passed. TypeScript 5.8.3 `tsc --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions lib/linkoteq-modules/concrete-beam-reinforcement-31819.ts` exit 0. First run 7/8: adapted compression example entered inconsistent nominal diameter/area; corrected example diameters, re-ran, plus invalid reference depth regression. Source quadratic independently evaluated at adapted physical bar centroid depths (not exact original source geometry). Other tests: singly reinforced closed form, T flange/web, two rows, inverse area, deterministic candidate ranking, spacing, invalid/conditional top data. Exact engine de9678058ce37221636b1dd8fde40947206a4fc8, test b7a077d7e7325e4662d143ebe8a4450d9e638d62; historical Check 73e22f182558a945e831b91eb5338f6aed0ea877 unchanged and original 9 tests not re-run in this batch. Default b300 h600 fc28 fy420 Mu180: single-layer reference As=933.633225 mm² for db25; 3×20 mm, area 942 mm², phiMn=182.415640 kN·m, DCR=.986757494 from illustrative bar list. 2×25 mm area980 phiMn188.434112 alternative. Scaled tolerance 1e-8 (source adaptation 1e-7). Official licensed ACI review, engineering approval, full repository UI typecheck, browser and workbook comparison pending; hosted build deferred, unmerged.
