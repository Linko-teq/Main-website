# Multi-Span Beam Analysis — independent mechanics preview
Related workbook: /learning/workbooks/multi-span-beam-analysis. Existing workbook catalog describes span inputs and point, uniform and varying loads; original workbook formulas/macros and numerical results were not retrieved or executed. No parity claim. Independent implementation of Euler–Bernoulli slope/stiffness method; pinned MIT benchmark [test_indeterminatebeam.py](https://github.com/JesseBonanno/IndeterminateBeam/blob/4d504dff96b3855ef2bf37412de7dab3b37f69f9/tests/test_indeterminatebeam.py), commit 4d504dff96b3855ef2bf37412de7dab3b37f69f9; no AGPL source used. No code edition: structural mechanics only, not US/Canadian code design.
Inputs: 1–12 spans L in m, EI in kN·m², signed full-span distributed load w0,w1 kN/m (positive downward), one signed interior point load P kN at a m (inactive if P=0), fixed or simple end rotations. All support vertical translations restrained, no release at interior supports; linear elastic, prismatic within each span, bilateral reactions. Loads directly entered; no self weight/combination generator.
Engine: rotational stiffness EI/L [4,2;2,4]; consistent nodal loads from Hermite interpolation; solve shared rotations and recover element forces. Internal shear and moment from exact equilibrium on each segment, elastic deflection by integrating M/EI with the solved initial rotation. Point load shear discontinuities retained. Moment extrema evaluated at roots of shear plus endpoints and point loads, shear extrema at zeros of distributed load plus boundaries. Deflection peak sampled (81 regular stations per span plus critical/load stations), not an exact maximum. Units kN, kN·m, mm, rad. No overhang, spring, settlement, hinge, shear deformation, axial force, second order, unilateral contact or design checks.
## Executed validation
Node 22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-multi-span-beam.test.ts: 8/8 passed. TypeScript 5.8.3 strict engine check exit 0 (tsc --noEmit --strict --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions lib/linkoteq-modules/multi-span-beam.ts). Exact engine 4398fda4405ffcaa77acc3db5900c59ba4e9f9d9, test eb31697a38c2a26f5a3def9ed535bb596a50fd72. Initial first test failed due to wrong independently entered deflection expectation, corrected using integration of M/EI and source rounded -0.016 m; actual -16.3156077 mm. Source propped cantilever: 6 m, E=200 GPa, I=9.05e-6 m⁴, point 15 kN at 3 m: reactions 10.3125, 4.6875 kN, moments -16.875 and +14.0625 kN·m matched. Independent two equal 5 m spans under 10 kN/m: 18.75,62.5,18.75 kN, hogging -31.25 kN·m, sagging +17.578125 kN·m. Other independent simple/fixed UDL, triangular load, unequal stiffness, force and moment equilibrium, continuity, invalid/inactive checks. Relative-scaled tolerance 1e-9. Numerical Cross-Checked; engineering review pending; workbook parity unverified; full repo typecheck, integration and browser deferred; hosted build deferred; unmerged.
## MIT notice
MIT License
Copyright (c) 2020, Jesse Bonanno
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