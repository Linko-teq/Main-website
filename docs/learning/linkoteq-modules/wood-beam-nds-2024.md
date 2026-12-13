# Wood Beam — NDS 2024 limited ASD formula preview

## Identity

- Pinned MIT source: [wood_beam.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/calcs/wood_beam.py), [wood.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/lib/structcalc/wood.py) and [test_wood.py](https://github.com/andrewcoul/structural-calculations/blob/199eb4ee9d41f4cfe804a9f973d06ede95829899/tests/test_wood.py).
- Source revision: `199eb4ee9d41f4cfe804a9f973d06ede95829899`.
- Source-cited references: NDS 2024 Sections 3.3, 3.3.3, 3.4.2, 3.10.2 and 5.3.6. Linkoteq has not independently verified applicability or reproduced proprietary tables.
- Scope: simple-span rectangular Sawn Lumber, Glulam, LVL or PSL; ASD demand and service loads entered separately.
- Validation: formula reproduction and automated cross-check only; not Engineering-Validated.

## Material workflow

| Material | Identity inputs | Property policy | Stability treatment |
|---|---|---|---|
| Sawn Lumber | Species, grade and nominal size labels | User enters authorized reference properties and factors; labels do not populate values | CL applies when `le > 0` |
| Glulam | Combination/grade label | User enters authorized properties and factors | lesser of CL and CV governs |
| LVL | Manufacturer Product or Custom Verified Properties | Manufacturer, product, source URL, document version, Fb, Fv, Fc perpendicular, E, Emin and specific gravity recorded | CL applies; unverified source remains Preliminary / Unverified |
| PSL | Manufacturer Product or Custom Verified Properties | Same evidence contract as LVL | CL applies; unverified source remains Preliminary / Unverified |

No proprietary NDS, AWC, APA, ICC-ES or manufacturer property table is bundled. Selection labels are descriptive only.

## Input contract

All numeric inputs are required and finite. Strength, geometry, modulus and adjustment factors must be positive. Loads and effective length must be nonnegative. Adjustment factors are limited to `(0, 3]` as an input-integrity guard, not an engineering acceptance range.

| Group | Symbols | Units / role |
|---|---|---|
| Geometry | L, b, d, lb, le | m for L/le; mm for section and bearing |
| ASD demand | w, P | kN/m and kN; full-span UDL and midspan point load |
| Service demand | ws, Ps | kN/m and kN for elastic deflection |
| Reference properties | Fb, Fv, Fc perpendicular, E, Emin | MPa; no automatic database lookup |
| Bending factors | CD, CMb, Ctb, CF, Cib, Cr | explicit dimensionless inputs |
| Shear factors | CD, CMv, Ctv, Civ | explicit dimensionless inputs |
| Bearing factors | CMcp, Ctcp, Cb | explicit dimensionless inputs |
| Modulus factors | CME, CtE, CiE | applied to E and Emin |
| Glulam | volumeExponent | defaults to 0.1; explicit review input |

LVL/PSL verified mode additionally requires nonblank manufacturer, product, source URL and document version. Selecting verified is a user assertion and does not create a Linkoteq approval.

## Output contract and equations

- `A = b d`, `S = b d²/6`, `I = b d³/12`.
- `M = wL²/8 + PL/4`; `V = R = (wL + P)/2`.
- `fb = 10⁶ M/S`; `fv = 1500 V/A`; `fcp = 1000 R/(b lb)`.
- `Fb* = Fb CD CMb Ctb CF Cib Cr`.
- `Fv′ = Fv CD CMv Ctv Civ`.
- `Fc perpendicular′ = Fc perpendicular CMcp Ctcp Cb`.
- `E′ = E CME CtE CiE`; the same explicit modulus-factor chain is applied to Emin for the limited stability preview.
- `RB = sqrt(1000 le d/b²)`; reject `RB > 50`.
- When unbraced: `FbE = 1.2 Emin′/RB²` and CL follows the pinned source stability expression. When `le=0`, `CL=1`.
- Glulam only: `CV = min(1, [(21/Lft)(12/din)(5.125/bin)]^volumeExponent)` and the bending factor is `min(CL,CV)`. Other materials use CL and report `CV=1`.
- Deflection uses elastic superposition of the service UDL and midspan point load.
- Ratios are arithmetic demand/resistance previews only; the module issues no PASS/FAIL.

## Parameter guide

The page contains an original responsive SVG showing span, distributed and point loads, supports, compression edge, lateral restraint/effective length, section dimensions, bearing length, CL and CV. It uses the same symbols as the form and changes with the selected material and current inputs. It does not reproduce a source or standard illustration.

## Evidence

- Engine blob: `9789f5543ffac4d809e6f4446111b05c65acf410`.
- Command: `node --experimental-strip-types --test tests/linkoteq-modules-wood-beam-2024.test.ts`.
- Result: 13 passed, 0 failed on 2026-12-13.
- TypeScript: `npm run typecheck` passed on 2026-12-13.
- Benchmarks: pinned upstream 2x10 demand and isolated CL arithmetic; independent 4 m simple beam; explicit factor chain; glulam CV/min(CL,CV); verified LVL and unverified PSL state; all-material CL; input and boundary validation.
- General tolerance: `1e-9 × max(1, |expected|)`; pinned source conversion cases use `1e-8`.

## Known limitations

No automatic grade/product values, LRFD, multi-span analysis, load combinations, notches, holes, shear reduction near support, creep, vibration, restraint verification, deflection-limit selection or professional code review. The page is a formula preview and is not approved for professional engineering use.
