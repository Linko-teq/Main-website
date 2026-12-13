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
