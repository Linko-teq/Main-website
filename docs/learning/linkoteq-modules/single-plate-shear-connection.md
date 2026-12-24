# Single-Plate Shear Connection — selected AISC 360-22 LRFD preview
Related workbook /learning/workbooks/single-plate-shear-connection is cataloged as AISC 360-16; no original formulas/macros or benchmark results retrieved. This is an independent 360-22 candidate; not workbook parity or full shear-tab design. Pinned MIT references [shear tab](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/shear_tab.py), [4-bolt example](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/examples/shear_tab_single_plate_two_to_six_bolts_all_limit_states_governing_check_and_capacity.py), [elastic weld line method](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/weld_group.py). Official licensed AISC text not independently accessed.
Reuses exact US plate-check engine 21f0285089af2dbea05b858be34348edc334e0d4 (see steel-connection-checks.md); not a duplicate calculation. Single vertical bolt row, single shear plane, symmetric plate end distances, equal direct bolt forces, standard round holes and deformation-considered bearing. The complete bolt load is applied along bolt line; no bolt group eccentric moment modeled. User must verify applicability separately. Two identical centered vertical fillet weld lines on opposite faces, same projected line, full eccentric moment Vu*(width-edge). Effective lengths user supplied.
Inputs: all ConnectionInput (n,p,e,edge,width,t,d,dh,dn,Fy,Fu,Fnv,Ubs,Vu); plus webT (mm), webFu (MPa), webLc (minimum actual clear edge in loading direction, mm), weldLeg (mm), weldL (effective length of each line, mm), Fexx (MPa). Conditional pitch inactive for one bolt; webLc capped by pitch minus actual hole for multiple bolts. Web local bearing resistance per bolt=.75 min(1.2 lc webT webFu,2.4 d webT webFu)/1000 kN; n times local minimum for equal load. Weld eccentricity g=width-edge mm, M=Vu*g/1000 kN·m. J=2 L³/12 mm³; peak resultant line demand=hypot(1000 Vu/(2L),3000 Vu*g/L²) N/mm, resistance=.75*.6 Fexx*w/sqrt(2). No directional enhancement. Required leg strength only. Guard 4w<=L<=H. User evidence not verified. Outputs selected capacities, ratios, governing selected mode, web bearing and weld demand/resistance; no global pass.
Excludes plate bending/buckling, bolt eccentricity, web block shear, support/base-metal checks, slip, bolt tension, fatigue, weld fabrication sizes/reductions and full detailing. Candidate only, normative/engineering review pending.
## Executed validation
Actual native Node v22.16.0, node --experimental-strip-types --test tests/linkoteq-modules-single-plate-shear-connection.test.ts: 8/8 passed; strict TypeScript 5.8.3 (tsc --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions lib/linkoteq-modules/single-plate-shear-connection.ts) exit 0. Engine 52c4057d04139e140cf48087919b9241a9a10d2d, test 400d5afd5ad5363d7b03b664d62370388f24c119 and dependency 21f0285089af2dbea05b858be34348edc334e0d4 match local Git hashes. Source example geometry H=301 mm, 4 bolts, 9.5 mm plate, Vu=280 kN. Independently calculated bolt shear 318.085620 kN, gross plate shear 591.9165 kN. Extended user inputs web T=8 Fu=450 lc=30, weld leg 6 length 301 Fexx 482.6: web local group capacity 388.8 kN, M=10.36 kN·m, peak line 577.937158 N/mm, weld equivalent capacity 446.389013 kN, required leg 3.763533 mm. Source uses different hole deduction and sums bearing; not compared as equivalent. Eight tests cover example geometry, independent weld closed form, web cap, single bolt, eccentricity, weld sizing, scaling, zero and governing boundary, invalid inputs. Scaled tolerance 1e-9. Full repository typecheck, browser, engineering and workbook comparison pending. Hosted build deferred; unmerged.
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
