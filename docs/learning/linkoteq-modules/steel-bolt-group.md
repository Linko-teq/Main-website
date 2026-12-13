# Steel Bolt Group — AISC 360-22 limited elastic preview
Pinned MIT source [bolts.py](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/bolts.py), [eccentric example](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/examples/bolt_group_eccentric_elastic_vector_vs_instantaneous_center_icr_c_coefficient_vs_eccentricity.py), [tests](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/tests/test_steel_connections.py), [LICENSE](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/LICENSE). Commit bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d. Source cites AISC 360-22 J3.6 and Table J3.2, AISC Manual 15th edition Part 7 elastic method. No unlicensed CSA source, no proprietary tables. Normative applicability not independently reviewed.
## Contract
SI mm, MPa, kN, kN·m. 1–100 identical bearing-type bolts, equal stiffness, one or symmetric two shear planes, in-plane signed Vx/Vy/Mz about centroid. Rectangular positive pitch or explicit x,y coordinates. Reject overlapping nominal diameters; not a code spacing check. Positive diameter and user-verified Fnv for material and threads, no grade catalogue. Single bolt with nonzero moment rejected. Product evidence session-only. 
Centroid arithmetic mean, relative coordinates x,y; J=sum(x²+y²). fx=Vx/n-Mz*1000*y/J; fy=Vy/n+Mz*1000*x/J (zero torsional term for J=0 with Mz=0). F=hypot(fx,fy); bolt resistance R=.75 Fnv*pi D²/4*planes/1000. Critical ratio=max(F)/R. Concentric nR shown separately, not eccentric capacity. Equilibrium sums and per-bolt table. No ICR, slip, bearing, tension, tearout, block shear, net section, plate or complete design. No engineering verdict.
## Actual execution
Node v22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-steel-bolt-group.test.ts; 8/8 passed, 0 failed. TypeScript 5.8.3 strict engine check exit 0. Exact engine 9a8e2380868751573860a2441b61d8b6f89b6126 and test 57b3e702a96faeff0a525fd47a45a11451fa524a, local git hash-object matched remote. Upstream example A325-N 19.05 mm, Fnv 372 MPa, R approximately 79.5 kN (0.1% relative-scaled tolerance); 2x3 at 75 mm, Vy=200 kN, Mz=40 kN·m: independent J=30937.5 mm², critical hypot(40000*75/J,200/6+40000*37.5/J). Upstream three-bolt concentric/eccentric invariants; independent equilibrium, translation and sign reversal, double shear, single bolt, zero load and invalid tests. Other tolerances 1e-9 scaled. Full build and browser review outstanding.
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
