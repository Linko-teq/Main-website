# Retaining Wall Stability Checks — Geotechnical Limit States & Earth Pressure Equilibrium

Related workbook: `/learning/workbooks/retaining-wall-checks` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/Andrew/retaining_wall.xls`).

## Engineering Scope and Governing Basis
- **Geotechnical Limit Equilibrium Scope:** Cantilever and gravity retaining walls on spread footings or pile bents, evaluated under service lateral earth pressures, surface surcharges, coupled hydrostatic heads, and dead gravity loads.
- **Governing Methods & Standards:** Classical Soil Mechanics (Rankine / Coulomb lateral earth pressure theory, Canadian Foundation Engineering Manual CFEM Limit States, and elastic foundation contact theory).
- **Limit States Evaluated:**
  1. **Overturning Stability:** Factored and service overturning moments about the backfill-side toe vs passive resisting moments.
  2. **Base Soil Bearing Pressure Distribution:** Resultant eccentricity, base elastic section modulus, peak toe bearing stress, minimum heel bearing stress, and allowable bearing pressure verification.
  3. **Base Sliding Resistance:** Lateral driving forces vs base friction (reduced dead load factor 0.9) and opposing active/passive soil resistance wedges.
  4. **Pile-Supported Foundation Stability (Sheet1 (2)):** Longitudinal pile bent spacing, couple reaction equilibrium under overturning moments, and compression bearing / tensile uplift geotechnical capacity checks.

## Formulations

1. **Geometry and Overburden Pressures:**
   - Heel width: `heel = baseWidth - toeWidth - stemThickness` (m)
   - Stem height: `stemHeight = height - baseThickness` (m)
   - Coupled soil saturation unit weights:
     - Retaining side: `γ_wet_ret = γ_soil + 9.81 · w_ret` (kN/m³)
     - Backfill side: `γ_wet_back = γ_soil + 9.81 · w_back` (kN/m³)

2. **Discrete Force Components (per linear metre):**
   - Surcharge vertical force on heel: `Qv = - (q · heel)` (kN/m)
   - Surcharge lateral force on wall: `Q1 = Ka · q · H` (kN/m)
   - Lateral active earth pressure: `P1 = 0.5 · Ka · γ_soil · H²` (kN/m)
   - Lateral hydrostatic water force (retaining): `W1 = (w_ret > 0) ? 0.5 · 9.81 · hw_ret² : 0.0` (kN/m)
   - Lateral hydrostatic water force (backfill): `W2 = (w_back > 0) ? -0.5 · 9.81 · hw_back² : 0.0` (kN/m)
   - Opposing backfill active earth pressure: `P2a = - (0.5 · Ka · γ_soil · H²)` (kN/m)
   - Opposing backfill passive earth pressure: `P2p = - (0.5 · Kp · γ_soil · H²)` (kN/m)
   - Stem concrete self-weight: `G1 = - (tw · stemHeight · γ_c)` (kN/m, with `γ_c = 24.0 kN/m³`)
   - Base slab concrete self-weight: `G2 = - (B · tb · γ_c)` (kN/m)
   - Soil overburden weight on heel: `S1 = - (γ_wet_ret · heel · stemHeight)` (kN/m)
   - Soil overburden weight on toe: `S2 = - (γ_wet_back · toe · max(0, D - tb))` (kN/m)

3. **Overturning Stability (Moments about Backfill-Side Toe):**
   - Moment arms about toe:
     - `arm_Qv = (heel / 2) + tw + toe`
     - `arm_Q1 = H / 2`
     - `arm_P1 = H / 3`
     - `arm_W1 = hw_ret / 3`
     - `arm_W2 = hw_back / 3`
     - `arm_P2 = D / 3`
     - `arm_G1 = (tw / 2) + toe`
     - `arm_G2 = B / 2`
     - `arm_S1 = (heel / 2) + tw + toe`
     - `arm_S2 = toe / 2`
   - Net driving overturning moment:
     `Mot = Qv·arm_Qv + Q1·arm_Q1 + P1·arm_P1 + W1·arm_W1 + W2·arm_W2 + G1·arm_G1 + G2·arm_G2 + S1·arm_S1 + S2·arm_S2` (kN·m/m)
   - Resisting passive moment: `Mr = P2p · arm_P2` (kN·m/m)
   - Safety factor: `FS_ot = |Mr| / max(Mot, 1.0)` (target `FS_ot >= 1.5`)

4. **Base Bearing Pressure Distribution (Spread Footing):**
   - Total vertical reaction: `R = - (Qv + G1 + G2 + S1 + S2)` (kN/m)
   - Required opposing horizontal force for toe moment equilibrium: `P2_req = (-Mot) / arm_P2`
   - Moment about base center:
     `M_center = Σ (Force_i · arm_c_i) + P2_req · arm_c_P2` (kN·m/m)
   - Base elastic section modulus: `S_mod = (B / 2) / (B³ / 12) = 6 / B²` (m²)
   - Uniform bearing pressure: `q_R = R / B` (kPa)
   - Moment bearing pressure: `q_M = M_center / S_mod` (kPa)
   - Peak toe bearing pressure: `q_max = q_R + q_M` (kPa)
   - Heel bearing pressure: `q_min = q_R - q_M` (kPa)
   - Bearing utilization ratio / safety factor: `q_max / qa` (target `q_max <= qa`, `q_min >= 0`)

5. **Sliding Stability:**
   - Driving lateral force: `P_drive = Q1 + P1 + W1 + W2` (kN/m)
   - Base friction resistance: `F_fric = 0.9 · μ · (G1 + G2 + S1 + S2)` (kN/m)
   - Sliding safety factor vs active resistance: `FS_slide_active = - (F_fric + P2a) / P_drive`
   - Sliding safety factor vs passive resistance: `FS_slide_passive = - (F_fric + P2p) / P_drive` (target `FS >= 1.5`)
   - Passive pressure capacity utilization: `passive_util = - (P_drive + F_fric) / P2p` (target `<= 1.0`)

6. **Pile-Supported Foundation Mode (Sheet1 (2)):**
   - Pile bent longitudinal spacing: `s_p` (m)
   - Pile lever arm between compression and tension pile rows: `L_p` (m)
   - Factored moment and vertical load per pile bent:
     - `M_pile = |M_center| · s_p` (kN·m/bent)
     - `R_pile = R · s_p` (kN/bent)
   - Pile couple reactions:
     - Compression pile: `R1 = R_pile / 2 + M_pile / L_p` (kN/pile)
     - Tension/uplift pile: `R2 = R_pile / 2 - M_pile / L_p` (kN/pile)
   - Capacity checks:
     - `FS_bearing = pile_bearing / R1` (target `>= 1.5` or `R1 <= pile_bearing`)
     - `FS_uplift = (R2 < 0) ? pile_uplift / |R2| : Infinity`

## Worked Examples & Verification Benchmarks

### Benchmark 1 — Andrew Workbook Sheet1 Column 6 (`retaining_wall.xls`)
- Inputs: `H = 11.0 m`, `D = 1.0 m`, `B = 1.6 m`, `tw = 1.6 m`, `tb = 0.8 m`, `toe = 0.0 m`, `qa = 200 kPa`, `Ka = 0.5`, `Kp = 2.0`, `μ = 0.3`, `γ_soil = 22.0 kN/m³`, `hw_ret = 0.0 m`, `hw_back = 1.0 m`, `w_ret = 0.3`, `w_back = 0.0`, `q = 20.0 kPa`.
- Verified outputs (exact parity with cached workbook cells within `1e-9` tolerance):
  - `Q1 = 110.0 kN`, `P1 = 665.5 kN`, `P2a = -665.5 kN`, `P2p = -2662.0 kN`
  - `G1 = -391.68 kN`, `G2 = -30.72 kN`, `S1 = 0.0 kN`, `S2 = 0.0 kN`
  - `Mot = 2707.247 kN·m/m`, `Mr = -887.333 kN·m/m`
  - `FS_ot = 0.327762`
  - `R = 422.400 kN/m`, `P2_req = -8121.74 kN/m`, `M_center = 337.920 kN·m/m`
  - `S_mod = 2.34375 m²`, `q_R = 264.0 kPa`, `q_M = 144.179 kPa`
  - `q_max = 408.179 kPa <= 200 kPa` (ratio `2.040896`, EXCEEDED)
  - `P_drive = 775.500 kN/m`, `F_fric = -114.048 kN/m`
  - `FS_slide_active = 1.005220`
  - `passive_util = 0.248479` (24.85% passive utilized)
  - `FS_slide_passive = 3.579688 >= 1.5` (OK)

### Benchmark 2 — Workbook Sheet1 Column 7 (Full 11m Hydrostatic Head)
- Inputs: `γ_soil = 21.0 kN/m³`, `hw_ret = 11.0 m`, `w_back = 0.3`, `q = 4.8 kPa`.
- Verified outputs:
  - `Q1 = 26.4 kN`, `P1 = 635.25 kN`, `W1 = 593.505 kN`, `W2 = -4.905 kN`
  - `Mot = 4311.080 kN·m/m`, `Mr = -847.000 kN·m/m`, `FS_ot = 0.196470`
  - `P_drive = 1250.250 kN/m`, `FS_slide_active = 0.599319`, `FS_slide_passive = 2.123614`.

### Benchmark 3 — Workbook Sheet1 Columns 8 to 12
- Verified multi-scenario behavior across varying soil moisture contents, water table elevations, and zero-surcharge load cases with zero float error across all safety factors.

## Limitations & Readiness Classification
- **Engineering Readiness:** `BETA` (canonical lifecycle: `Development Preview`).
- **Known Limitations:**
  - Classical linear elastic foundation contact assumption: does not perform nonlinear detachment redistribution when resultant lies outside kern (`|e| > B/6`).
  - Active and passive pressures are calculated using planar Rankine / Coulomb approximations; wall friction angle δ and sloping backfill are not included in this preview.
  - Reinforced concrete stem flexural design, shear stirrups, and dowel lap splice development are detailed separately in concrete wall modules.
- **Disclaimer:** Not approved for unrestricted professional structural engineering design or construction fabrication without independent licensed review.
