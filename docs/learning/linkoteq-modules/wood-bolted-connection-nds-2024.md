# Bolted Wood Connection — NDS 2024 limited formula preview
Reference: [wood_conn.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/wood_conn.py), [bolt_connection.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/bolt_connection.py), [test_bolt_connection.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_bolt_connection.py). Pinned commit 199eb4ee9d41f4cfe804a9f973d06ede95829899, 2026 source, MIT. Only this reference used. No proprietary standards tables or GPL code imported. Source cites NDS 2024 Chapter 12, Tables 12.3.1A/B, Eq. 12.3-11, 12.3.3, 12.3.6, 12.5.1 and Chapter 11. Applicability requires engineering review. 
## Contract
SI: mm, MPa, kN; 1 in=25.4 mm, 1 psi=0.006894757293168 MPa, N to kN /1000. Main wood, identical wood or steel side members; single or symmetric double shear, lateral concentric load. Diameter 6.35–25.4 mm; positive bearing lengths; 1–100 integer bolt count; specific gravity (0,1], grain angle [0,90]; positive Fyb and active steel Fe; Cg/Cdelta/CM/Ct (0,1], CD (0,2], time (0,1]. The bounds are input guards, not code applicability. Nonnegative demand. Conditional inactive fields ignored. The user supplies and checks Cg/Cdelta, other factors and product evidence. No geometry code checks or automatic property tables.
| Input | Meaning | Units |
|---|---|---|
| D | Bolt diameter | mm |
| lm | Main member bearing length | mm |
| ls | Each side member bearing length | mm |
| Gm | Main wood specific gravity |  |
| thetaM | Main angle to grain | deg |
| Gs | Side wood specific gravity |  |
| thetaS | Side angle to grain | deg |
| FeSteel | Steel dowel bearing strength (verified input) | MPa |
| Fyb | Bolt bending yield strength | MPa |
| n | Number of identical bolts |  |
| Cg | Group action factor (user verified) |  |
| Cdelta | Geometry factor (user verified) |  |
| CM | Wet-service factor |  |
| Ct | Temperature factor |  |
| CD | ASD load duration factor |  |
| time | LRFD time effect factor |  |
| load | Total lateral design load (selected method) | kN |
## Method and outputs
Wood bearing: Fe parallel=11200 G psi; Fe perpendicular=6100 G^1.45/sqrt(D_in) psi; Hankinson angular interpolation. Steel Fe user-supplied. Reduction term kt=1+0.25 max wood angle/90; Rd=4kt for Im, Is; 3.6kt for II; 3.2kt for III and IV. Yield limit equations as referenced; single shear six modes, double shear four modes. Minimum Z governs. ASD multiplier=CD CM Ct Cg Cdelta; LRFD multiplier=3.32*0.65*time*CM*Ct*Cg*Cdelta. Total=n Z adjusted; ratio=load/total. The ratio is not a code verdict. Source reference, product, manufacturer, revision/date are session-only user evidence. No automatic layout or product validation; no withdrawal, combined loads, net section, splitting, steel plate checks, tearout, fire, or connection design approval.
## Executed evidence
Node v22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-wood-bolted-2024.test.ts: 8/8 passed. TypeScript 5.8.3: tsc --noEmit --strict --target es2022 --module esnext lib/linkoteq-modules/wood-bolted-2024.ts: exit 0. Exact engine blob 692677a6e749518ccf7384606af483bb761a0508, test blob d2eae424399a00312005824ea5f18fa0a66dcb7e, matched local git hash-object. Pinned upstream checks: Fe 5600/2824/3551 psi at 0/90/50 degrees; single shear mode II 483 lb; upstream Caltrans D-13 reproduction mode IIIs 1389 lb (within 1 lb), Im/Is/IV within 2/1/1 lb, adjusted total near 13201 lb with Cg=.99 (within 10 lb). LRFD conversion 3.32*.65*.8. Independent steel bearing, doubled modes, factor multiplication, boundary, invalid and inactive field checks. Relative-scaled tolerance 1e-9 except rounded benchmarks above. Caltrans publication not independently retrieved; benchmark transcribed from pinned tests. Repository-wide build and browser not yet verified; no engineering approval.
## MIT notice (upstream)
MIT License

Copyright (c) 2026 andrewcoul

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

