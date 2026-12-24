# Reinforced Concrete Bracket and Corbel — ACI 318M-11 §11.8 / ACI 318-19 §16.5 Preview

Related workbook: `/learning/workbooks/bracket-corbel` (`Linko-teq/Linkoteq_Excels`: `ACI 318M-11 RC Bracket and Corbel Design_v0.03_2017-04-10.xlsx`).

## Engineering Scope and Code Edition
- **Jurisdiction & Edition:** United States / SI Metric (`ACI 318M-11 §11.8` parity with source workbook; aligned with `ACI 318-19 §16.5` & `§22.9` shear-friction provisions). Separate Canadian CSA A23.3 corbel design is not conflated into this module.
- **Applicable Method Scope:** Shear-friction corbel method for `av / d <= 1.0`, `Nuc <= Vu`, and outer bearing edge depth `h1 >= 0.5·d`. When `1.0 < av / d <= 2.0` or `Nuc > Vu`, the module flags that Strut-and-Tie Method (ACI 318-19 Ch. 23 / 318M-11 Appendix A) is required. When `av / d > 2.0`, cantilever beam design is flagged.
- **Strength Reduction Factors:** `φ = 0.75` for corbel shear, flexure, tension, and shear-friction (`§11.8.3.1` / `§16.5.3.1`); `φb = 0.65` for concrete bearing (`§9.3.2.4` / `Table 21.2.1`).
- **Units:** Strict SI (`mm`, `MPa`, `kN`, `kN·m`, `mm²`); no implicit unit conversions.

## Formulations
1. **Effective Depth & Moment:**
   - `d = h - clearCover - d_Asc / 2`
   - `NucDesign = max(Nuc, 0.2·Vu)` when ACI minimum restraint tension is enforced (default).
   - `Mu = (Vu · av + NucDesign · (h - d)) / 1000` (kN·m)
2. **Shear-Friction Upper Bound `φVn,max`:**
   - Normalweight (`λ = 1.0`) monolithic or intentionally roughened (`6 mm`) concrete (`§11.8.3.2.1` / `§16.5.2.4`):
     `φVn,max = φ · min(0.2·f'c, 3.3 + 0.08·f'c, 11.0) · bw · d / 1000` (kN)
   - Normalweight (`λ = 1.0`) other surfaces (`not-roughened`, `steel-anchored`):
     `φVn,max = φ · min(0.2·f'c, 5.5) · bw · d / 1000` (kN)
   - Lightweight concrete (`λ < 1.0`, `§11.8.3.2.2` / `§16.5.2.5`):
     `φVn,max = φ · min(max(0, 0.2 - 0.07·(av/d))·f'c, max(0, 5.5 - 1.9·(av/d))) · bw · d / 1000` (kN)
3. **Shear-Friction Steel `Avf`:**
   - `μ = μ_base · λ` where `μ_base ∈ {1.4, 1.0, 0.6, 0.7}`
   - `fyt,eff = min(fy, fyt, 420 MPa)` (`§11.6.6` / `§22.9.1.3`)
   - `Avf = Vu · 1000 / (φ · fyt,eff · μ)` (mm²)
4. **Flexural Steel `Af`:**
   - Exact Whitney stress block (default): `Rn = Mu·10^6 / (φ·bw·d^2)`, `a = d·(1 - sqrt(1 - 2·Rn/(0.85·f'c)))`, `Af = 0.85·f'c·bw·a / fy`
   - Simplified PCA Notes / workbook comparison (`jd = 0.9·d`): `Af = Mu·10^6 / (φ·fy·0.9·d)`
5. **Direct Tension Steel `An`:**
   - `An = NucDesign · 1000 / (φ · fy)` (mm²)
6. **Governing Primary Tension Steel `Asc`:**
   - `Asc = max(Af + An, (2/3)·Avf + An, 0.04·(f'c / fy)·bw·d)`
7. **Closed Horizontal Stirrups / Ties `Ah`:**
   - `Ah = 0.5 · (Asc - An)` distributed uniformly within `(2/3)·d` adjacent to `Asc`.
8. **Concrete Bearing Check `φPnb`:**
   - `A1 = W · L`, `φPnb = 0.65 · 0.85 · f'c · A1 / 1000` (conservative `√(A2/A1) = 1.0`).

## Worked Examples & Verification Benchmarks
### Benchmark 1 — Source Workbook Rev 0.03 Parity (`ACI 318M-11 RC Bracket and Corbel Design_v0.03`)
- Inputs: `h = 120 mm`, `h1 = 120 mm`, `bw = 1000 mm`, `cover = 25 mm`, `d_Asc = 10 mm`, `av = 84.7 mm`, `Vu = 140 kN`, `Nuc = 32 kN`, `f'c = 45 MPa`, `fy = fyt = 420 MPa`, `λ = 1.0`, roughened (`μ = 1.0`), simplified `0.9·d` mode, bearing `60 × 100 mm`, 2-leg `Ø10` ties.
- Verified outputs (all match cached workbook cells within `1e-9` scaled tolerance):
  - `d = 90 mm`, `av/d = 0.941111`, `Mu = 12.818 kN·m`
  - `φVn,max = 465.75 kN` (`min(607.5, 465.75, 742.5)`)
  - `Avf = 444.444 mm²`, `Af (0.9d) = 502.371 mm²`, `Af (Whitney) = 465.344 mm²`, `An = 101.587 mm²`
  - `Asc = 603.958 mm²` (`8-Ø10` arithmetic), `Ah = 251.186 mm²` (`2` sets of 2-leg `Ø10`), `φPnb = 149.175 kN`.

### Benchmark 2 — Independent Monolithic Column Corbel (Exact Whitney)
- Inputs: `h = 500 mm`, `h1 = 280 mm`, `bw = 350 mm`, `cover = 40 mm`, `d_Asc = 20 mm`, `av = 200 mm`, `Vu = 360 kN`, `Nuc = 80 kN`, `f'c = 35 MPa`, `fy = fyt = 420 MPa`, `λ = 1.0`, monolithic (`μ = 1.4`), bearing `250 × 150 mm`.
- Verified outputs: `d = 450 mm`, `Mu = 76.0 kN·m`, `φVn,max = 720.5625 kN`, `Avf = 816.327 mm²`, `Af (Whitney) = 549.698 mm²` (`a = 22.173 mm`), `An = 253.968 mm²`, `Asc = 803.666 mm²` (governed by `Af + An`; `3-Ø20`), `Ah = 274.849 mm²` (`2` sets of 2-leg `Ø10`), `φPnb = 725.156 kN`, exact Whitney moment equilibrium `φ·Af·fy·(d - a/2) = Mu` and `C = T` verified within `1e-9`. A short-span roughened variant (`av = 120 mm`) additionally verifies the `(2/3)·Avf + An` governing branch (`Asc = 1015.873 mm²`).

## Limitations & Readiness Classification
- **Engineering Readiness:** `BETA` (canonical lifecycle: `Development Preview`).
- **Pending Work:** Licensed ACI 318-19 §16.5 normative clause audit, independent published PCA/PCI worked example verification, detailing/anchorage checks (`§16.5.6`), and Strut-and-Tie option for `1.0 < av/d <= 2.0`.
- **Disclaimer:** Not approved for unrestricted professional structural design or construction detailing.
