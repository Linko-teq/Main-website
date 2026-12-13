# Wood Beam — NDS 2024 limited ASD arithmetic
Pinned MIT source [wood_beam.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wood_beam.py), [wood.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/wood.py), [test_wood.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_wood.py). NDS 2024 3.3, 3.3.3, 3.4.2, 3.10.2 as cited by source, not independently reviewed. No species/grade or adjustment-factor tables copied. Single solid rectangular sawn member; simple span; ASD demand and service load entered separately, including self-weight. Input contract defined before implementation.
## Inputs
All fields required finite numbers, manually entered; blank rejected. Defaults illustrative, not certified material design values. User independently selects adjusted stresses (including applicable duration, wet service, size, temperature etc.), E′, Emin′ and effective lateral length le. le=0 denotes fully braced compression edge, not a computed bracing design. End bearing uses fully adjusted Fc⊥′, no bearing area enhancement. Reject nonpositive dimensions/materials, negative loads, excessive bearing length or RB>50.
| Symbol | Definition | Unit | Default | Range |
|---|---|---|---:|---|
| L | Span L | m | 3.6576 | >0 |
| b | Actual width b | mm | 38.1 | >0 |
| d | Actual depth d | mm | 234.95 | >0 |
| w | ASD uniform load w | kN/m | 3 | >=0 |
| P | ASD midspan point load P | kN | 0 | >=0 |
| ws | Service uniform load ws | kN/m | 2 | >=0 |
| Ps | Service midspan load Ps | kN | 0 | >=0 |
| lb | End bearing length lb | mm | 89 | >0; 2lb<=1000L |
| Fb | Adjusted bending Fb* before CL | MPa | 8 | >0 |
| Fv | Adjusted shear Fv′ | MPa | 1.2 | >0 |
| Fcp | Adjusted end bearing Fc⊥′ | MPa | 3 | >0 |
| E | Adjusted modulus E′ | MPa | 11000 | >0 |
| Emin | Adjusted stability modulus Emin′ | MPa | 4000 | >0 |
| le | Effective lateral length le (0=fully braced) | m | 0 | >=0; RB<=50 |
## Outputs
| Symbol | Unit | Definition / dependency | Role |
|---|---|---|---|
| A | mm² | b d | information |
| S | mm³ | b d²/6 | information |
| I | mm⁴ | b d³/12 | information |
| M | kN·m | wL²/8+PL/4 | demand |
| V, R | kN | (wL+P)/2 | demand |
| fb | MPa | 1e6 M/S | demand |
| fv | MPa | 1500 V/A | demand |
| fcp | MPa | 1000R/(b lb) | demand |
| RB | — | sqrt(1000 le d/b²) | information |
| FbE | MPa | 1.2 Emin′/RB²; null when fully braced | information |
| CL | — | 1 when le=0; else stable equivalent of a−sqrt(a²−x/0.95), x=FbE/Fb*, a=(1+x)/1.9 | adjustment |
| Fbp | MPa | Fb* CL | resistance |
| ratios | — | fb/Fbp, fv/Fv′, fcp/Fc⊥′ | arithmetic only |
| lb required | mm | 1000R/(b Fc⊥′) | arithmetic |
| delta | mm | 5 ws (1000L)^4/(384 E′ I)+1000Ps(1000L)^3/(48 E′ I) | demand |
Output display 3 decimals, internal full precision. No compliance verdict. No glulam volume factors, SCL, multi-ply, LRFD combinations, notch/opening, load reduction near supports, creep, vibration, deflection limit selection or restraint verification. Geometry sketch is live and schematic.

## Evidence
Engine blob 59ec07bf20042c7cd57fb59bca2df7848eca2106. Seven cases authored in tests/linkoteq-modules-wood-beam-2024.test.ts; execution pending. Independent 4 m example: M=8 kN·m, V=6 kN, fb=12 MPa, fv=0.45 MPa, bearing=0.6 MPa.
