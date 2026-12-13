# Wood Column — NDS 2024, limited ASD concentric compression
Pinned MIT source [wood_column.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wood_column.py), [wood.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/wood.py), [test_wood.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_wood.py), [LICENSE](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/LICENSE). Source commit 199eb4ee9d41f4cfe804a9f973d06ede95829899, last commit 2026-11-23 (source inventory), no release tag used. NDS 2024 3.7.1 and 3.10.2/3.10.4 as cited by source; not independently verified against standard. No proprietary design-value tables copied. Input contract specified before code.
## Inputs
Material family first: sawn, glulam, LVL, PSL; all reference values and adjustment factors manually entered. Species, grade, nominal size or combination labels are metadata only; manufacturer/product/source/document date/version recorded in UI for SCL. User assertion is not independent verification. Single rectangular member, concentric compression, full section bearing on plate, no built-up columns. P includes self-weight where applicable. Kx and Ky manually supplied; zero Ky not allowed; enter positive effective bracing interval as equivalent Ky. b<=d. All numbers required finite, P>=0, geometry and properties >0, factors >0 and <=3. Effective slenderness <=50 on both axes. Fplate is already adjusted for bearing (no extra factor applied).
| Symbol | Meaning | Unit | Default |
|---|---|---|---:|
| P | ASD compression P | kN | 40 |
| H | Member height H | m | 3.6576 |
| b | Actual width b | mm | 139.7 |
| d | Actual depth d | mm | 139.7 |
| Kx | Effective-length factor Kx | — | 1 |
| Ky | Effective-length factor Ky | — | 1 |
| Fc | Reference compression Fc | MPa | 7 |
| Emin | Reference stability modulus Emin | MPa | 4000 |
| CD | Load duration CD | — | 1 |
| CMc | Wet service CM (Fc) | — | 1 |
| Ctc | Temperature Ct (Fc) | — | 1 |
| CF | Size factor CF (Fc) | — | 1 |
| Cic | Incising Ci (Fc) | — | 1 |
| CME | Wet service CM (Emin) | — | 1 |
| CtE | Temperature Ct (Emin) | — | 1 |
| CiE | Incising Ci (Emin) | — | 1 |
| Fplate | Adjusted plate bearing Fc⊥′ | MPa | 3 |
## Outputs
| Symbol | Unit | Equation |
|---|---|---|
| A | mm² | b d |
| lex,ley | m | Kx H, Ky H |
| sx,sy | — | 1000 lex/d, 1000 ley/b |
| Fc* | MPa | Fc CD CMc Ctc CF Cic |
| Emin′ | MPa | Emin CME CtE CiE |
| FcEx,FcEy | MPa | 0.822 Emin′ / s² |
| CPx,CPy | — | stable equivalent of a−sqrt(a²−x/c), x=FcE/Fc*, a=(1+x)/(2c), c=.8 sawn, .9 others per pinned source; SCL applicability must be checked against product document |
| CP | — | min(CPx,CPy) |
| Fc′ | MPa | Fc* CP |
| allowable P | kN | Fc′ A/1000 |
| fc | MPa | 1000P/A |
| axial ratio | — | fc/Fc′ |
| bearing ratio | — | fc/Fplate |
Display three decimals; retain numeric precision. No PASS/FAIL. No bending interaction, tension, built-up columns, automatic code factors, plate area reduction, restraint design, load combinations, fire, notch or connection checks. No engineered product catalog bundled. Specific gravity stored as record only, self-weight included by user. Preliminary/unverified SCL status unless user asserts complete source; even asserted sources remain formula review, not independently verified. No persistence beyond current form state.

## Evidence
Engine blob 7c4e94417e14e42e9f2480a0856dca8b78114533. Eleven cases authored; execution pending. Source CP≈0.5561; independent example A=20000 mm², FcEy=4.5666667 MPa, fc=2 MPa, bearing ratio=0.5.

## Executed evidence — 2026-12-13
Node v22.16.0: 11/11 passed, 0 failed. Engine blob 7c4e94417e14e42e9f2480a0856dca8b78114533; test blob 9a541346ac866dbae8e03d5042d141b926bcc1a5; exact matches to commit d0dd3b13c25fe7d0f094d77055e21907f641f420. Command: node --experimental-strip-types --test tests/linkoteq-modules-wood-column-2024.test.ts. Strict engine typecheck: tsc --noEmit --strict --target es2022 --module esnext lib/linkoteq-modules/wood-column-2024.ts; TypeScript 5.8.3 exit 0. 11/11 passed; source CP=0.556140214749 (expected 0.5561 ±0.0001); independent FcEy=4.566666666667 MPa, fc=2 MPa and bearing ratio=0.5; all four material cases, invalid and boundary cases matched. Source FcE=4.795337612582 MPa, CP=0.556140214749, Fc′=3.834451801665 MPa. Tolerances as specified in test source. No full repository typecheck, hosted browser validation or engineering approval claimed.
