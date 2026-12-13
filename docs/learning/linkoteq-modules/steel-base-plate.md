# Steel Base Plate — AISC 360-22 / DG1 3rd edition
Pinned MIT source: [base_plate.py](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/steeljoints/base_plate.py), [concentric example](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/examples/base_plate_aisc_dg1_concentric_axial_bearing_confinement_and_thickness_sweep.py), [LICENSE](https://github.com/jmurgass99/steeljoints/blob/bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d/LICENSE), commit bdc1a5d998cce43c3a35a2b8d0a0bd46b81e087d. Source explicitly cites AISC 360-22 J8 and Design Guide 1, third edition, §3.3.4. Full normative text not independently retrieved; engineering approval outstanding. Source has a simplified interior lambda expression and anchor demand model; neither adopted.
## Contract
SI mm, MPa, kN; LRFD positive concentric compression only, centered rectangular unstiffened base plate enclosing W-section, uniform bearing, normal-weight concrete. fc 17–69 MPa, Fy 235–450 MPa are preview guards. No confinement default. Optional centered rectangular support must enclose plate; user confirms eligible concentric geometrically similar supporting area, including load spreading. No support dimensions used in none mode.
| Input | Meaning | Unit |
|---|---|---|
| B | Plate width B | mm |
| N | Plate length N | mm |
| d | W-section depth | mm |
| bf | W-section flange width | mm |
| tp | Provided plate thickness | mm |
| fc | Concrete compressive strength | MPa |
| fy | Plate yield strength | MPa |
| Pu | Factored concentric compression | kN |
| supportB | Centered support width | mm |
| supportN | Centered support length | mm |
A1=B*N; eligible A2=A1*min(supportB/B,supportN/N)^2; conf=min(sqrt(A2/A1),2). fp=1000Pu/A1; phiFp=.65*.85fc*conf; phiPn=phiFp*A1/1000. m=(N-.95d)/2, n=(B-.8bf)/2, n′=sqrt(d*bf)/4; l=max(m,n,n′), conservative lambda=1 (upper bound, not source lambda calculation). tp_req=l sqrt(2fp/(.9Fy)); plate bending demand/resistance=(tp_req/tp)^2; bearing ratio=Pu/phiPn. Independent force expression .9Fy/2*(tp/l)^2*A1/1000. No global verdict, no moment, uplift, anchors, shear, welds, grout, pedestal design, stiffeners, seismic or full detailing.
## Executed evidence
Node 22.16.0: node --experimental-strip-types --test tests/linkoteq-modules-steel-base-plate.test.ts, 8/8 passed, 0 failed. TypeScript 5.8.3 strict engine check exit 0. Engine 3ca49ce5ca97bdae1725ff7fe02dab7c1bf08fd5, test 07433356352d33a107a7baf70852e1c1019d5def, exact local git hash-object matches. Upstream example W310x97 with d=310 bf=305 B=N=450 Pu=2000 fc=28 Fy=250, m=77.75 mm, n=103 mm, fp=2000000/202500 MPa, phiFp=15.47 MPa, thickness=103 sqrt(2fp/225) mm. Upstream 400 square confinement sweep 1,1.5,2. Independent area cap, conservative interior projection, squared thickness ratio, load scaling, inactive and invalid inputs. Tolerance 1e-9 scaled. Full build/browser and engineering review outstanding.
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
