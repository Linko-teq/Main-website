# Steel Connection Checks — AISC 360-22 limited LRFD preview
Pinned MIT source: [block_shear.py](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/block_shear.py), [shear_tab.py](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/shear_tab.py), [block example](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/examples/block_shear_aisc_en1993_as4100_nsr10_same_bolted_plate_ubs_and_governing_path.py), commit bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d. Source cites J3.6/J3.10/J4.2/J4.3. Official licensed AISC text not independently accessed. No code compliance or engineering approval.
Scope: single vertical row, single shear plane, equal direct shear, symmetric end distances, standard round holes, deformation at service load considered for bearing. One selected L-shaped path to specified free edge. No full shear tab design; no eccentricity, weld, other failure paths, connected member, bending, slip, tension or fatigue. Actual hole and effective net deduction separately entered; verify actual code deduction. User verified Fnv, Ubs and material values; example not approved product data.
| Input | Meaning | Unit |
|---|---|---|
| n | Number of bolts |  |
| p | Vertical pitch | mm |
| e | Top and bottom end distance | mm |
| edge | Bolt line to selected free edge | mm |
| width | Plate width | mm |
| t | Plate thickness | mm |
| d | Nominal bolt diameter | mm |
| dh | Actual hole diameter | mm |
| dn | Effective net-section hole deduction | mm |
| Fy | Plate yield strength | MPa |
| Fu | Plate tensile strength | MPa |
| Fnv | Verified nominal bolt shear stress | MPa |
| Vu | Factored shear through bolt line | kN |
| Ubs | Verified uniform or nonuniform tension distribution (1 or 0.5) | — |
H=(n-1)p+2e (pitch inactive n=1); Ag=Ht, An=(H-n dn)t, Agv=(H-e)t, Anv=Agv-(n-.5)dn t, Ant=(edge-dn/2)t. Positive net areas required. Bolt resistance .75 Fnv pi d²/4; edge/interior bearing .75 min(1.2 lc t Fu,2.4 d t Fu); use n times minimum local bearing, not sum, for equal force assumption. Shear yielding .6 Fy Ag, rupture .75*.6 Fu An. Block .75 min(.6 Fu Anv+Ubs Fu Ant,.6 Fy Agv+Ubs Fu Ant); N converted to kN. Ratios Vu/resistance; minimum among selected modes only.
Native Node v22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-steel-connection-checks.test.ts: 8/8 passed, 0 failed. tsc 5.8.3 --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions lib/linkoteq-modules/steel-connection-checks.ts exit 0. Exact local and remote hashes engine 21f0285089af2dbea05b858be34348edc334e0d4, test d0fade8df72c17174203e75132e9710d1d9c5b93. Pinned source example using dn=22 mm solely to reproduce source: Agv=1800, Anv=1250, Ant=290 mm², design block resistance .75*(297000+124700)/1000=316.275 kN. Default dn=24 mm: Anv=1200, Ant=280; block resistance 313.05 kN. Independent bearing, shear, bolt, rupture branch, one bolt, invalid and boundary checks. Scaled tolerance 1e-9. Native engine only; full repo typecheck/integration/browser deferred. Numerical Cross-Checked; normative unreviewed; engineering approval pending; hosted build deferred by branch policy; release unmerged.
## Moment connection candidate extension
Same page, separate moment engine; original single-row shear calculations retained. Target AISC 360-22; licensed normative text and AISC 358/Manual design examples not independently verified. No seismic prequalification or professional approval.
### Force transfer
Signed N tension-positive, M positive top tension; h is distance between flange force resultants. Ftop=N/2+1000M/h and Fbottom=N/2−1000M/h in kN. Web carries all vertical shear; axial load idealized in flange couple. Welded flange/web option compares these forces with independently verified factored resistances. Column flange/web comparisons use equivalent beam flange force proxies, NOT computed column local stresses or bolt/prying reactions; engineer must independently establish equivalent applicable resistances. Panel-zone force and resistance are external. Zero resistance is unresolved. No zero-demand justification automated. No combined local stress or buckling design.
### Bolted end plate
Identical symmetric rows with common bolt count, single shear plane, no horizontal eccentricity. For nonzero moment, s=sign(M), external compression resultant at y=−sc, z_j=max(0,s y_j+c); K=Σ n_j z_j². Required moment about compression point = 1000|M|+N c in kN·mm. Primary tension per bolt = moment*z_j/K, compression C=Σn_j T_j−N. If zero moment, negative required moment or negative C, withhold tension solution. No proof of actual compression position or plate rigidity, no contact iteration. External prying force added to active tension bolts (not global primary equilibrium); zero prying must be justified. Equal direct shear all bolts, per-bolt AISC candidate reduced tensile stress min(Fnt,1.3Fnt−Fnt frv/(.75Fnv)), lower bound zero; frv=1000Vbolt/Ab. Bolt shear and combined tensile resistance evaluated. Standard round-hole local bearing/tearout min(.75*1.2Lc*t*Fu,.75*2.4d*t*Fu), externally verified minimum clear ligament, deformation considered. Gross/net plate shear paths external; no automatic block shear search. End-plate yield-line moment resistance external for actual concurrent N,V. No T-stub or prying calculation, plate contact, stiffeners, continuity/doubler plates, detailed weld, stiffness, rotation, fatigue, or cyclic/seismic design. All external resistance inputs are screening comparisons, not automatically generated capacities. No overall PASS/FAIL.
### Numerical evidence
New moment engine git blob 7e1dc0b4e5d1f32af9ed36366c587700c10acd70; original shear engine unchanged. Nine native Node v22.16.0 tests passed (local test import path adapted for sandbox; source assertions unchanged), strict engine TS 5.8.3 passed. Tests: flange force equilibrium, fixed-compression bolt equilibrium, reversal, concurrent tension/shear with external prying, bearing and plate shear, invalid or zero moment/compression states, exhausted tensile resistance, external capacities and invalid geometry. Default M=200 kN·m, V=100 kN, N=0, h=400 mm: flange forces +500 and −500 kN, eight bolts in rows −240,−150,150,240 mm, compression distance 180 mm. All unentered external strengths remain unresolved. Original shear 8/8 historical evidence unchanged. Native engine check only; full app integration, code verification and professional review deferred. 
## Supplementary section and local screens
Independent candidate extension for AISC 360-22; no official normative text verified. Uses exact original moment-engine demand model, without overwriting its external resistances. Beam flange gross yield .9Fy bf tf, effective net rupture .75Fu Ae, compression yield ceiling .9Fy bf tf (not buckling resistance); web shear yield ceiling .6Fy tw hw (not code shear-buckling resistance), net rupture .75*.6Fu An. Forces in N converted to kN. Uniform verified effective equal-leg fillets: .75*.6Xu w L/sqrt(2), no directional bonus, CJP, eccentricity or base-metal clearance. Local column force demands and applicability external; no automatic substitution of beam flange force. Candidate J10.1 flange local bending .9*6.25Fy tf², half near end distance <10tf; candidate J10.2 web local yielding Fy tw (5k+lb), use 2.5k at distance <= column depth. Both tension and compression web checks; no web crippling, sidesway or buckling. Panel candidate .9*.6Fy dc tw only with externally reviewed applicability (no deformation contribution), independently established shear demand and compressive axial load <=.4Py; higher/unknown axial range unresolved. Required web thickness derived from this shear yielding formula only, no doubler or continuity plate design. End-plate strip screen uses max bolt row tension including external prying times row bolt count times verified lever /1000 (kN·m); resistance .9Fy b t²/6/1e6. Required t from equality, strength-only, independent equivalent width/lever applicable to all rows; no actual yield-line, contact or prying solution. Four review inputs default false; unknown net areas unresolved. User affirmation is not engineering sign-off. No overall PASS. All new results separate from previous moment-engine results.
### Native execution evidence
New engine f49baaab6f1a7b092dce7b9f8359584c3b34fd76; tests 1cbd44c072c12fa8cdc8a397e3abc13b24ec1cdb; original moment engine 7e1dc0b4e5d1f32af9ed36366c587700c10acd70. Node v22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-steel-moment-screen.test.ts tests/linkoteq-modules-steel-moment-connection.test.ts — 18/18 passed (9 new, 9 original). TypeScript 5.8.3 strict engine tsc --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions lib/linkoteq-modules/steel-moment-screen.ts exit 0. Hand calculated checks and boundary cases at 1e-9 scaled tolerance; local hashes recorded, verify remote match. Original single-row shear 8/8 historical native tests remain unchanged. Illustrative inputs: column d=350, tw=12, Fy=345 MPa, panel demand 600 kN, axial=800 and Py=2000 kN; candidate resistance 782.46 kN, required web thickness 9.20 mm approximately. End-plate elastic strip is not an independently verified design benchmark. No verified code examples, full app typecheck, browser, engineering approval, merge or hosted build.
## MIT notice
MIT License

Copyright (c) 2026 Jesús Murgas

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
