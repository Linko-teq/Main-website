# Steel Weld Group — AISC 360-22 limited LRFD preview
MIT reference: [weld_group.py](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/weld_group.py), [C-bracket example](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/examples/weld_group_elastic_c_shape_bracket_eccentric_load_required_leg_size_line_method_cross_check.py). Pinned bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d. Source cites AISC Manual Part 8, Eq. 8-11, AISC J2.4; source edition for line method not independently verified. No proprietary tables copied.
Inputs: 1–40 effective straight weld segments (x1,y1,x2,y2 mm), uniform equal leg w>0 mm, verified FEXX>0 MPa, signed Vx,Vy kN, independent Mz kN·m (CCW positive), centroid or point px,py mm. Each effective length >=4w; duplicate/collinear overlapping lines rejected; user must verify physical weld layout and applicable effective-length reductions. No directional enhancement. 
Outputs: total line length L, length-weighted centroid, J=sum(Li^3/12+Li ri²), net M=Mz+Vy(px-cx)-Vx(py-cy) with units converted, fx=Vx/L-M(y-cy)/J, fy=Vy/L+M(x-cx)/J in N/mm. Maximum resultant occurs at endpoints (norm of affine vector). Effective throat w/sqrt(2), design resistance per length=.75*.60*FEXX*w/sqrt(2), strength-only required leg and demand/resistance. Required leg does not guarantee minimum length or detailing. User evidence session-only. No ICR, directional enhancement, unequal sizes, out-of-plane loading, base-metal failure, fatigue, long-weld reduction, full detailing or engineering verdict.
## Executed evidence
Node v22.16.0, 8/8 tests passed, strict engine TypeScript 5.8.3 exit 0. Exact engine 77de9da7bd91150f4e1a51b0a395861c1398aa66, test d57c4fd5a6235b04416c827d9599d732dd9205e5. Initial 7/8 due to erroneous hand-calculated J=3250000 in test; corrected independent expression J=200³/12+200*25²+2*(100³/12+100*(25²+100²))=3083333.333 mm³. Source C bracket 150 kN at x=300: L=400 mm, cx=25 mm, M=-41.25 kN·m, peak=1920.868823 N/mm, required leg=12.508720 mm, 8 mm leg ratio=1.563590. Independent centroid load, pure torsion, translation, combined moment, exact line force/moment equilibrium, resistance scaling and boundary, invalid and inactive fields. Tolerance 1e-9 scaled. Full build and browser outstanding, engineering review outstanding.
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
