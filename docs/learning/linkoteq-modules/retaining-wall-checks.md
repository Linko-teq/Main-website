# Retaining Wall Stability Checks — CFEM Limit States & NBCC 2020

Related workbook: `/learning/workbooks/retaining-wall-checks` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/Retaining Wall Stability Checks`).

## Engineering Scope and Code Edition
- **Jurisdiction & Standard:** Canada / SI Metric (`Canadian Foundation Engineering Manual CFEM 4th Edition`, `National Building Code of Canada 2020 NBCC Part 4`, and `CSA A23.3:19 Design of Concrete Structures`). Classical earth pressure theories (Rankine / Coulomb) are applied for lateral earth thrust. Separate US ACI 318 / IBC provisions are not conflated into this Canadian limit states module.
- **Applicable Method Scope:** Cast-in-place reinforced concrete cantilever and gravity retaining walls (`H_stem × t_top × t_base`) supported on a reinforced concrete spread footing base (`B × t_footing`) with distinct toe (`B_toe`) and heel (`B_heel`) projections.
- **Geotechnical Limit States:**
  - Factor of Safety against overturning about the toe: `FS_ot = Mr / Mo >= 1.5` (or specified threshold).
  - Factor of Safety against sliding along the foundation base: `FS_sl = R_sliding / Fh_total >= 1.5`.
  - Serviceability Limit State (SLS) soil bearing pressure: `q_peak,SLS <= qa`.
  - Ultimate Limit State (ULS) factored soil bearing pressure: `q_toe,ULS <= qrf`.
  - Middle-third kern contact and tension detachment / uplift check: `|e| <= B / 6`.
- **Structural Limit States:**
  - Stem base factored bending moment demand `Mf_stem` against factored moment resistance `Mr_stem` per CSA A23.3:19 §10.
  - Minimum vertical flexural reinforcement per CSA A23.3:19 §10.5.1 (`As,min = 0.002 · t_base · 1000 mm²/m`).
  - Stem one-way concrete shear resistance `Vc_stem` per CSA A23.3:19 §11.3.4 with size effect factor `sz = 1300 / (1000 + d) <= 1.0` (for `d > 300 mm`).
  - Standard Canadian metric reinforcement bars (10M through 35M).

## Formulations

1. **Active and Passive Earth Pressure Coefficients (Rankine Theory):**
   - For level backfill (`beta = 0`):
     `Ka = tan²(45° - phi / 2) = (1 - sin(phi)) / (1 + sin(phi))`
     `Kp = tan²(45° + phi / 2) = (1 + sin(phi)) / (1 - sin(phi))`
   - For sloped backfill (`beta > 0`):
     `Ka = cos(beta) · [cos(beta) - √(cos²(beta) - cos²(phi))] / [cos(beta) + √(cos²(beta) - cos²(phi))]`
   - Base friction coefficient: `mu = tan(phiBase)`.

2. **Geometry and Virtual Back Face:**
   - Total wall height: `H_total = H_stem + t_footing` (mm)
   - Heel projection: `B_heel = B - B_toe - t_base` (mm)
   - Triangular soil thrust from backfill: `Pa_soil = 0.5 · Ka · γ_soil · H_total²` acting at `y = H_total / 3`
   - Rectangular soil thrust from surcharge: `Pa_q = Ka · q_surcharge · H_total` acting at `y = H_total / 2`
   - Total horizontal driving thrust: `Fh_total = (Pa_soil + Pa_q) · cos(beta) + P_horizontal`
   - Vertical downward thrust component: `Pv_total = (Pa_soil + Pa_q) · sin(beta)`

3. **Vertical Stabilizing Loads and Resisting Moments (about the Toe):**
   - Concrete footing: `W_footing = γ_concrete · B · t_footing`, arm `x = B / 2`
   - Concrete stem (rectangular): `W_stem_rect = γ_concrete · t_top · H_stem`, arm `x = B_toe + t_top / 2`
   - Concrete stem (taper): `W_stem_taper = 0.5 · γ_concrete · (t_base - t_top) · H_stem`, arm `x = B_toe + t_top + (t_base - t_top)/3`
   - Soil over heel: `W_soil_heel = γ_soil · B_heel · H_stem`, arm `x = B - B_heel / 2`
   - Soil over stem taper: `W_soil_taper = 0.5 · γ_soil · (t_base - t_top) · H_stem`, arm `x = B_toe + t_top + 2·(t_base - t_top)/3`
   - Soil over toe: `W_soil_toe = γ_soil · B_toe · h_toe`, arm `x = B_toe / 2`
   - Surcharge over heel: `W_surcharge = q_surcharge · B_heel`, arm `x = B - B_heel / 2`
   - Superstructure line load: `W_applied = P_vertical`, arm `x = B_toe + t_top / 2`
   - Vertical thrust component: `Pv_total`, arm `x = B`
   - Total vertical load: `N = sum(W_i)`
   - Resisting moment: `Mr = sum(W_i · x_i)`
   - Overturning moment: `Mo = Fh_soil · (H_total / 3) + Fh_q · (H_total / 2) + P_horizontal · H_total`

4. **Stability Factors of Safety:**
   - Overturning: `FS_ot = Mr / Mo` (check `FS_ot >= minFS_ot`, typically 1.5)
   - Sliding along base: `FS_sl = R_sliding / Fh_total` where `R_sliding = mu · N + c_base · B + Pp` (check `FS_sl >= minFS_sl`, typically 1.5)

5. **Base Bearing Pressure & Kern Contact / Uplift:**
   - Resultant location from toe: `x_res = (Mr - Mo) / N`
   - Resultant eccentricity from footing centerline: `e = B / 2 - x_res`
   - Middle-third kern limit: `kern = B / 6`
   - Inside kern (`|e| <= B / 6`):
     - `q_toe_SLS = (N / B) · (1 + 6·e / B)`
     - `q_heel_SLS = (N / B) · (1 - 6·e / B)`
     - `effectiveContact = B` (100% full contact, no uplift)
   - Outside kern (`|e| > B / 6`):
     - Tension detachment / uplift on heel occurs
     - `effectiveContact = 3 · x_res`
     - `q_toe_SLS = 2 · N / (3 · x_res)`
     - `q_heel_SLS = 0` (uplift flagged)
     - `contactRatio = effectiveContact / B`
   - Factored ULS Bearing Pressure: evaluated under NBCC factored load combination `1.25D + 1.5L + 1.5H` against factored bearing resistance `qrf`.

6. **Stem Critical Section (at top of footing):**
   - Active thrust on stem: `V_stem = 0.5 · Ka · γ_soil · H_stem² + Ka · q_surcharge · H_stem`
   - Factored shear: `Vf_stem = 1.5 · V_stem`
   - Active moment on stem: `M_stem = 0.5 · Ka · γ_soil · H_stem³ / 3 + Ka · q_surcharge · H_stem² / 2`
   - Factored moment: `Mf_stem = 1.5 · M_stem`
   - Effective depth: `d = t_base - clearCover - barDia / 2`
   - Whitney block: `a = (As · φs · fy) / (α1 · φc · f'c · 1000)`
   - Factored moment resistance: `Mr_stem = φs · As · fy · (d - a / 2)`
   - Minimum steel: `As,min = 0.002 · t_base · 1000 mm²/m`
   - Concrete shear resistance: `Vc = φc · λ · β · √(f'c) · 1000 · d · sz` (with `β = 0.21`, `sz = min(1.0, 1300 / (1000 + d))`).

## Worked Examples & Verification Benchmarks

### Benchmark 1 — Standard Cantilever Wall 3.5 m Baseline
- **Inputs:** `H_stem = 3500 mm`, `t_top = 300 mm`, `t_base = 400 mm`, `B = 2600 mm`, `B_toe = 650 mm`, `t_footing = 400 mm`, `h_toe = 300 mm`, `γ_soil = 19 kN/m³`, `γ_c = 24 kN/m³`, `phiSoil = 32°`, `phiBase = 28°`, `q = 10 kPa`, `qa = 200 kPa`, `qrf = 350 kPa`, `f'c = 30 MPa`, `fy = 400 MPa`, `20M @ 200 mm`.
- **Verified Outputs:**
  - `Ka = 0.307258525`, `Kp = 3.254588303`, `mu = 0.531709432`
  - `H_total = 3900 mm`, `B_heel = 1550 mm`
  - `N = 181.7 kN/m`, `Mr = 277.7 kN·m/m`, `Mo = 81.1 kN·m/m`
  - `FS_ot = 3.42 >= 1.50` (ratio `0.438`, PASS)
  - `FS_sl = 1.71 >= 1.50` (ratio `0.876`, PASS)
  - `x_res = 1.082 m`, `e = 0.218 m <= B/6 = 0.433 m` (inside kern, no uplift)
  - `q_toe_SLS = 105.1 kPa <= 200 kPa` (ratio `0.526`, PASS), `q_heel_SLS = 34.6 kPa`
  - `q_toe_ULS = 339.4 kPa <= 350 kPa` (ratio `0.970`, PASS)
  - `Mf_stem = 90.8 kN·m/m <= Mr_stem = 165.2 kN·m/m` (ratio `0.550`, PASS)
  - `As_min = 800 mm²/m <= As_prov = 1500 mm²/m` (ratio `0.533`, PASS)
  - `Vf_stem = 69.8 kN/m <= Vc_stem = 246.7 kN/m` (ratio `0.283`, PASS)
  - Overall status: **PASS** (8/8 checks satisfied).

### Benchmark 2 — Sloped Backfill Wall 4.0 m (β = 12°)
- **Inputs:** `H_stem = 4000 mm`, `t_base = 450 mm`, `B = 2800 mm`, `B_toe = 700 mm`, `t_footing = 450 mm`, `phiSoil = 34°`, `betaBackfill = 12°`.
- **Verified Outputs:** `Ka = 0.294247514`, `FS_ot = 4.09 >= 1.5`, `FS_sl = 2.13 >= 1.5`, `e = 0.091 m <= 0.467 m`, all checks satisfied.

### Benchmark 3 — High Commercial Surcharge Wall 3.0 m (q = 20 kPa)
- **Inputs:** `H_stem = 3000 mm`, `B = 2200 mm`, `q = 20 kPa`.
- **Verified Outputs:** Surcharge thrust drives sliding safety below threshold (`FS_sl = 1.23 < 1.50`) and ULS bearing exceeded, demonstrating realistic design diagnostics.

## Limitations & Readiness Classification
- **Engineering Readiness:** `BETA` (canonical lifecycle: `Development Preview`).
- **Known Limitations:**
  - Models dry/drained granular backfill with Rankine active pressure; buoyant submerged groundwater tables and dynamic seismic Mononobe-Okabe forces are omitted (addressed in dedicated seismic retaining wall module).
  - Assumes plane strain (unit 1-meter strip); three-dimensional counterfort wall buttresses and mechanically stabilized earth (MSE) geogrid reinforcement are outside preview scope.
  - Soil passive resistance in front of toe is neglected by default for conservative design.
- **Disclaimer:** Beta engineering preview only. Not approved for professional engineering design, construction fabrication, or municipal permit submission without independent licensed professional review.
