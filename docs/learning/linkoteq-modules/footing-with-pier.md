# Footing with Pier — CSA A23.3:19 / CSA A23.3-14 & Canadian Geotechnical Limit States

Related workbook: `/learning/workbooks/footing-with-pier` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/Dmitri/Footing with Pier calculator .xlsm`).

## Engineering Scope and Code Edition
- **Jurisdiction & Standard:** Canada / SI Metric (`CSA A23.3:19 / CSA A23.3-14 Design of Concrete Structures` and Canadian Foundation Engineering Manual CFEM Limit States). Separate US ACI 318 footing provisions are not conflated into this module.
- **Applicable Method Scope:** Concentric rectangular reinforced concrete spread footing (`Fx × Fy × Ft`) supporting an integral rectangular column pier/pedestal (`Px × Py × Pl`).
- **Geotechnical Limit States:**
  - Factored Ultimate Limit State (ULS) gross soil bearing pressure `qTotal_ULS <= qsf`.
  - Serviceability Limit State (SLS) gross soil bearing pressure `qTotal_SLS <= qst`.
- **Structural Limit States:**
  - Two-way (punching) shear resistance per CSA A23.3:19 §13.3.4 (clauses 13.3.4.1a, b, c and size effect 13.3.4.3).
  - One-way bottom flexure in X and Y directions using trapezoidal cantilever tributary area equilibrium per CSA A23.3:19 §10.
  - Minimum flexural reinforcement per CSA A23.3:19 §10.5.1 / §7.8 (`As,min = 0.002 · Ft · 1000 mm²/m`).
  - Standard Canadian metric reinforcement bars (10M through 35M).

## Formulations

1. **Geometry and Overburden Pressures:**
   - Pier embedment length: `Pl = D - Poff - Ft` (mm)
   - Footing base plan area: `A = (Fx / 1000) · (Fy / 1000)` (m²)
   - Effective flexural depth: `d = Ft - clearCover - barDia` (mm)
   - Surcharge load on surface: `w1 (ULS)` and `w1 (SLS)` (kPa)
   - Soil overburden: `w2 (ULS) = (D - Ft)/1000 · γ_soil · 1.25`, `w2 (SLS) = (D - Ft)/1000 · γ_soil` (kPa)
   - Footing slab weight: `w3 (ULS) = (Ft / 1000) · γ_concrete · 1.25`, `w3 (SLS) = (Ft / 1000) · γ_concrete` (kPa)
   - Total uniform overburden: `wf (ULS) = w1_ULS + w2_ULS + w3_ULS`, `wf (SLS) = w1_SLS + w2_SLS + w3_SLS` (kPa)

2. **Pier Factored Self-Weight & Axial Forces:**
   - Pier self-weight at ULS: `Pier_weight_ULS = (Px/1000) · (Py/1000) · (Pl/1000) · γ_concrete · 1.4` (kN)
   - Pier self-weight at SLS: `Pier_weight_SLS = Pier_weight_ULS / 1.4` (kN)
   - Total factored axial force at pier base: `Pf_ULS = |Lz| + Pier_weight_ULS` (kN)
   - Net soil pressure from pier load: `qNet_ULS = Pf_ULS / A` (kPa)
   - Total gross factored bearing pressure: `qTotal_ULS = qNet_ULS + wf_ULS` (kPa)
   - Gross service bearing pressure: `qTotal_SLS = (|Lz|/1.4 + Pier_weight_SLS)/A + wf_SLS` (kPa)

3. **Two-Way (Punching) Shear Resistance (CSA A23.3 §13.3.4):**
   - Critical perimeter at `d/2` from pier periphery: `b0 = 2·(Px + d) + 2·(Py + d)` (mm)
   - Column aspect ratio: `βc = max(Px, Py) / min(Px, Py)`
   - Column location factor: `αs = 4` (interior), `3` (edge), `2` (corner)
   - Size effect factor per §13.3.4.3: `s = (d > 300) ? 1300 / (1000 + d) : 1.0`
   - Concrete shear capacity `vr = min(vr_a, vr_b, vr_c)` where:
     - `vr_a = (1 + 2 / βc) · 0.19 · λ · φc · √(f'c) · s`
     - `vr_b = (αs · d / b0 + 0.19) · λ · φc · √(f'c) · s`
     - `vr_c = 0.38 · λ · φc · √(f'c)`
   - Factored punching shear stress: `vf = (Pf_ULS · 1000) / (b0 · d)` (MPa)
   - Verification check: `vf <= vr`

4. **One-Way Trapezoidal Flexure (CSA A23.3 §10):**
   - Cantilever projection in X: `abx = (Fx - Px) / 2 / 1000` (m)
   - Centroid distance of trapezoid: `x = abx - abx · (2·Py + Fy) / (3·(Py + Fy))` (m)
   - Factored upward soil force on cantilever: `Pf_x = qNet_ULS · (abx · (Fy/1000 + Py/1000) / 2)` (kN)
   - Factored bending moment at pier face: `Mf_x = Pf_x · x` (kN·m)
   - Whitney rectangular stress block (CSA A23.3 §10.1.7):
     - `α1 = max(0.67, 0.85 - 0.0015 · f'c)`
     - `β1 = max(0.67, 0.97 - 0.0025 · f'c)`
     - `a = d - √(d² - 2·Mf·10⁶ / (α1 · φc · f'c · b))` (with `b = 1000 mm`)
     - `As_flex = (α1 · φc · f'c · b · a) / (φs · fy)` (mm²/m)
   - Minimum steel: `As_min = 0.002 · Ft · 1000` (mm²/m)
   - Governing demand: `As_req = max(As_flex, As_min)` (mm²/m)
   - Provided steel: `As_prov = (1000 / s_bar) · Ab` (mm²/m)
   - Check: `As_prov >= As_req`

## Worked Examples & Verification Benchmarks

### Benchmark 1 — Dmitri Workbook Rev A32MAX Parity (`Footing with Pier calculator .xlsm`)
- Inputs: `qsf = 350 kPa`, `qst = 240 kPa`, `D = 3200 mm`, `Fx = 3600 mm`, `Fy = 4000 mm`, `Ft = 800 mm`, `Px = 866 mm`, `Py = 1150 mm`, `Poff = 350 mm`, `cover = 75 mm`, `f'c = 30 MPa`, `fy = 400 MPa`, `γ_soil = 21 kN/m³`, `γ_c = 24 kN/m³`, `Lz = 640.75 kN`, `w1_ULS = 24.14 kPa`, `w1_SLS = 16.86 kPa`, `25M @ 300 mm` each way.
- Verified outputs (all match cached workbook cells within `1e-9` scaled tolerance):
  - `Pl = 2050 mm`, `d = 695 mm`, `Area = 14.4 m²`
  - `w2_ULS = 63.0 kPa`, `w3_ULS = 24.0 kPa`, `wf_ULS = 111.144 kPa`
  - `w2_SLS = 50.4 kPa`, `w3_SLS = 19.2 kPa`, `wf_SLS = 86.463 kPa`
  - `Pier_weight_ULS = 68.598 kN`, `Pf_ULS = 709.343 kN`, `qNet_ULS = 49.260 kPa`
  - `qTotal_ULS = 160.404 kPa <= 350 kPa` (ratio `0.458`)
  - `qTotal_SLS = 121.648 kPa <= 240 kPa` (ratio `0.507`)
  - `b0 = 6812 mm`, `βc = 1.328`, `s = 0.767`
  - `vr_a = 1.300 MPa`, `vr_b = 1.633 MPa`, `vr_c = 1.353 MPa`, governing `vr = 1.300 MPa`
  - `vf = 0.150 MPa <= 1.300 MPa` (ratio `0.115`)
  - `abx = 1.367 m`, `centroid x = 0.810 m`, `Pf_x = 173.396 kN`, `Mf_x = 140.379 kN·m`
  - `As_min = 1600 mm²/m`, `As_prov = 1667 mm²/m` (ratio `0.960`, OK)
  - `aby = 1.425 m`, `centroid y = 0.858 m`, `Pf_y = 156.746 kN`, `Mf_y = 134.472 kN·m`
  - Overall status: **PASS**.

### Benchmark 2 — Workbook Case A33MAX (Square Footing 3.6×3.6 m)
- Inputs: `Fx = 3600 mm`, `Fy = 3600 mm`, `Px = 866 mm`, `Py = 650 mm`, `Lz = 1101.18 kN`.
- Verified outputs: `Pf_ULS = 1140.015 kN`, `qTotal_ULS = 199.073 kPa <= 350 kPa`, `vf = 0.252 MPa <= 1.258 MPa`, flexural steel checks satisfied.

### Benchmark 3 — Workbook Case B32MAX (Shallow Footing D=2400 mm)
- Inputs: `D = 2400 mm`, `Fx = 3300 mm`, `Fy = 3800 mm`, `Px = 650 mm`, `Py = 1150 mm`, `Poff = 800 mm`, `Lz = 1492.95 kN`.
- Verified outputs: `Pl = 800 mm`, `Pf_ULS = 1520.176 kN`, `qTotal_ULS = 208.682 kPa <= 350 kPa`, punching and flexure checks satisfied.

## Limitations & Readiness Classification
- **Engineering Readiness:** `BETA` (canonical lifecycle: `Development Preview`).
- **Known Limitations:**
  - Assumes concentric vertical axial load with uniform soil bearing reaction; biaxial overturning moment and partial contact compression detachment are not modeled in this preview.
  - One-way beam shear across the full footing width per CSA A23.3 §11 is pending verification against a published benchmark.
  - Pier vertical column reinforcement, ties, and dowel lap splice development into the footing slab are detailed separately in concrete column modules.
- **Disclaimer:** Not approved for unrestricted professional structural engineering design or construction fabrication without independent licensed review.
