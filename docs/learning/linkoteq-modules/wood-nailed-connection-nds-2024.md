# Nailed / Screw Wood Connection — NDS 2024 limited preview
Pinned MIT reference: [wood_conn.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/wood_conn.py), [nail_connection.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/nail_connection.py), [tests](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_nail_connection.py). Source commit 199eb4ee9d41f4cfe804a9f973d06ede95829899. No standards/product tables copied. Source cites 12.1.6, 12.2-2/3, Table 12.3.1A/B, 12.3.3, 12.4-1/2, 12.5.2; applicability unverified.
SI mm, MPa, kN; empirical US coefficients converted. Two wood members, single shear, smooth nail or conventional screw D<6.35 mm. Effective d=D for nail, Dr for screw; 0<d<=D. Effective embedment p>=6d, <=min(L-ts,tm), excluding tip; screw threaded pt<=p. G (0,1], positive Fyb, n integer 1–1000, V/W nonnegative. CD (0,2], time, CM and Ct (0,1]. End grain lateral only. These guards do not verify full code compliance.
| Input | Meaning | Unit |
|---|---|---|
| D | Shank diameter | mm |
| Dr | Effective diameter at shear plane | mm |
| L | Fastener length | mm |
| ts | Side member thickness | mm |
| tm | Main member thickness | mm |
| p | Effective embedment excluding tip | mm |
| pt | Effective threaded embedment | mm |
| Gm | Main specific gravity |  |
| Gs | Side specific gravity |  |
| Fyb | Verified bending yield strength | MPa |
| n | Fastener count |  |
| CD | ASD duration factor |  |
| time | LRFD time effect factor |  |
| CM | Wet-service factor |  |
| Ct | Temperature factor |  |
| V | Group lateral load | kN |
| W | Group withdrawal load | kN |
Outputs: Fe=16600 G^1.84 psi; Rd=2.2 for d<=0.17 in else 10d_in+0.5; six yield modes, minimum Z. ASD f=CD CM Ct; LRFD f=3.32*.65*time CM Ct. Zp=Zf times .67 for end grain. Withdrawal per inch=1380 G^2.5 D_in nail or 2850 G^2 D_in screw, converted to kN/mm times p or pt and f. End grain withdrawal zero. Combined Za=Wp Zp/(Wp cos(alpha)^a + Zp sin(alpha)^a), a=1 nail, 2 screw, alpha=atan2(W,V); pure cases use Zp or Wp. Total nZa; ratio hypot(V,W)/total; required count ceil(hypot(V,W)/Za). No layout or code verdict. Evidence session-only. No toe-nail, ring-shank, proprietary screw, head pull-through, tensile failure, spacing, splitting, diaphragm factors, steel sides, fire or combinations.
## Actual tests
Node v22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-wood-nailed-2024.test.ts: 8/8 passed. tsc 5.8.3 strict engine check exit 0. Exact blobs engine ebe105d11ef036e3bc38348e2b0e1e2e0d9e9055 test 02baa35ce5bc9e495b39325aeed38e882cd591cb matched git hash-object. Upstream 16d IV 141 lb rounded, withdrawal 39.5 lb/in within 0.1; #10 screw withdrawal expression 2850*.25*.190*1.5 lb. Independent interactions, end grain, LRFD, boundary/invalid and hidden input checks. Tolerance 1e-9 scaled except rounded cases. Full build/browser and engineering review outstanding.
## MIT notice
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
