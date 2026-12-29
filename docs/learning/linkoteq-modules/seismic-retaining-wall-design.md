# Seismic Retaining Wall Design — Technical Specification & Verification Contract

**Module Route:** `/knowledge/linkoteq-modules/seismic-retaining-wall-design`  
**Slug:** `seismic-retaining-wall-design`  
**Classification:** `BETA` (Development Preview)  
**Category:** `Foundation`  
**Source Type:** `Excel` (`Linkoteq_Excels/Excell Spreadsheets/Mike/20180529_Retaling Wall  .xlsx`)  
**Engine File:** `lib/linkoteq-modules/seismic-retaining-wall-design.ts` (`0310d274a7d6b92f832f042f80895eec48bf5200`)  
**Test Suite:** `tests/linkoteq-modules-seismic-retaining-wall-design.test.ts` (`6f0205afa00f25311a5dbc3fb752bc604b5b6f93`)  
**Application Image:** `/images/linkoteq-modules/seismic-retaining-wall-design-application.svg` (1200×675)  

---

## 1. Executive Summary & Scope

The **Seismic Retaining Wall Design** module executes rigorous pseudo-static seismic stability and structural flexural/shear design checks for reinforced concrete cantilever retaining walls supporting earth backfill, traffic/building surcharges, and superposed crest line loads.

The calculation engine implements:
1. **Dynamic Active Earth Pressure:** The classical **Mononobe-Okabe (M-O)** analytical formulation (Okabe 1926; Mononobe & Matsuo 1929) for seismic active earth pressure coefficient $K_{ae}$ and total dynamic thrust $E_{ae}$.
2. **Displacement-Based Seismic Demand:** The **Richards & Elms (1979)** method relating peak ground acceleration $Z$ ($a_{\max}/g$) to allowable permanent sliding displacement $d$ (cm):
   $$k_h = 0.86 \cdot Z \cdot \left(\frac{Z}{d}\right)^{0.25}$$
3. **Dynamic Increment & Resultant Location:** Partitioning of total seismic thrust into static active thrust $P_a$ (acting at $H/3$) and **Seed & Whitman (1970)** dynamic thrust increment $\Delta P_{ae}$ (acting at $0.6 H$ above base).
4. **Richards & Elms Required Wall Weight ($W_w$):** Direct evaluation of the minimum gravity wall weight required to restrict earthquake sliding to the target displacement threshold $d$.
5. **Structural Inertia Demand:** Incorporation of pseudo-static wall and soil inertia $F_{\text{inertia}} = W_{\text{total}} \cdot k_h$ into the lateral pushing demand.
6. **Multi-Limit-State Stability:** Comprehensive evaluation of:
   - Overturning factor of safety ($FS_{\text{over}} \ge 2.0$ static; $FS_{\text{over,eq}} \ge 1.5$ seismic).
   - Base sliding factor of safety ($FS_{\text{slide}} \ge 1.5$ static; $FS_{\text{slide,eq}} \ge 1.15$ seismic), accounting for base friction $\mu$ and shear key passive resistance $K_p$.
   - Resultant eccentricity ($e$) and middle-third kern compliance ($e \le B/6$ static; $e \le B/4$ seismic).
   - Maximum and minimum soil bearing pressures ($q_{\max}, q_{\min}$) against static allowable ($q_{\text{allow}}$) and transient seismic allowable ($1.5 \cdot q_{\text{allow}}$).
7. **Structural Concrete Demands:** Ultimate factored flexural moments and one-way shear demands ($M_{1,d}, M_{2,d}, M_{3,d}, V_d$) with required tensile reinforcement $A_s$.

---

## 2. Normative Standards & References

- **Canadian Foundation Engineering Manual (CFEM 4th Edition, 2006):** Chapter 24, "Seismic Design of Retaining Structures".
- **National Building Code of Canada (NBCC 2020 / 2025):** Part 4, Structural Design (Cl. 4.1.8 Earthquake Load and Effects).
- **Ontario Building Code (OBC 2012 / 2024):** Division B, Part 4 Structural Design.
- **AASHTO LRFD Bridge Design Specifications (9th Edition):** Section 11, Abutments, Piers, and Walls (Cl. 11.6.5 Seismic Design).
- **Eurocode 8 (EN 1998-5:2004):** Annex E, "Simplified Procedure for the Assessment of Retaining Structures".
- **Israeli Standards SI 413 & SI 466:** Design Provisions for Earthquake Resistance of Structures and Concrete Works.
- **Mononobe, N. & Matsuo, H. (1929):** "On the Determination of Earth Pressures during Earthquakes", *Proc. World Engineering Congress*, Tokyo.
- **Okabe, S. (1926):** "General Theory of Earth Pressure and Seismic Stability of Retaining Wall", *Journal of the Japan Society of Civil Engineers*, 12(1).
- **Richards, R. & Elms, D. G. (1979):** "Seismic Design of Retaining Walls", *ASCE Journal of Geotechnical Engineering*, 105(GT4), pp. 449–464.
- **Seed, H. B. & Whitman, R. V. (1970):** "Design of Earth Retaining Structures for Dynamic Loads", *ASCE Specialty Conf. on Lateral Stresses in the Ground*, pp. 103–147.

---

## 3. Mathematical Formulations

### 3.1 Mononobe-Okabe Seismic Earth Pressure ($K_{ae}$)
$$K_{ae} = \frac{\cos^2(\phi - \beta_w - \theta)}{\cos(\theta) \cos^2(\beta_w) \cos(\delta + \beta_w + \theta) \left[1 + \sqrt{\frac{\sin(\phi + \delta) \sin(\phi - \theta - i)}{\cos(\delta + \beta_w + \theta) \cos(i - \beta_w)}}\right]^2}$$
where:
- $\phi$: Soil internal friction angle (rad).
- $\delta$: Wall-soil interface friction angle (rad).
- $\beta_w$: Wall back face batter angle with vertical (rad).
- $i$: Backfill surface slope angle with horizontal (rad).
- $\theta$: Seismic inertia angle:
  $$\theta = \arctan\left(\frac{k_h}{1 - k_v}\right)$$

### 3.2 Richards & Elms Displacement-Based Seismic Coefficient ($k_h$)
$$k_h = 0.86 \cdot Z \cdot \left(\frac{Z}{d}\right)^{0.25}$$
where $Z$ is peak ground acceleration (PGA in $g$) and $d$ is allowable permanent displacement (cm).

### 3.3 Richards & Elms Minimum Required Wall Weight ($W_w$)
$$W_w = \frac{\cos(\delta + \beta_w) - \sin(\delta + \beta_w) \tan(\phi)}{\tan(\phi) - \tan(\theta)} \cdot 1.1 \cdot E_{ae}$$
where $E_{ae} = \frac{1}{2} \gamma H^2 K_{ae}$.

### 3.4 Multi-Limit-State Stability

#### Overturning Factor of Safety
$$FS_{\text{over}} = \frac{M_{\text{stab}}}{M_{\text{over}}} \ge 2.0 \text{ (static)}, \quad \ge 1.5 \text{ (seismic)}$$

#### Sliding Factor of Safety
$$FS_{\text{slide}} = \frac{\sum V \cdot \mu + F_{\text{pas}}}{F_{\text{push}}} \ge 1.5 \text{ (static)}, \quad \ge 1.15 \text{ (seismic)}$$
where in seismic combinations:
$$F_{\text{push,eq}} = F_{a,\text{hor,eq}} + F_{\text{sur,hor,eq}} + W_{\text{total}} \cdot k_h + F_x$$

#### Resultant Location & Eccentricity
$$d = \frac{M_{\text{stab}} - M_{\text{over}}}{W_{\text{total}}}, \quad e = \left|d - \frac{B}{2}\right|$$
- Static Kern Limit: $e \le B / 6$ (no base tension detachment).
- Seismic Kern Limit: $e \le B / 4$ (transient rocking limit).

#### Soil Bearing Pressures
$$q_{\max, \min} = \frac{W_{\text{total}}}{B} \left(1 \pm \frac{6e}{B}\right)$$
- Static check: $q_{\max} \le q_{\text{allow}}$.
- Seismic check: $q_{\max} \le 1.5 \cdot q_{\text{allow}}$.

---

## 4. Verification Benchmarks

| Benchmark ID | Configuration | Key Inputs | Target Values | Engine Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BM1** | Default 1.2m Cantilever Wall (Mike Workbook) | $H=1.2\text{m}, B=1.5\text{m}, Z=0.16, d=2\text{cm}, \phi=30^\circ$ | $K_a=0.333, FS_{\text{over}}=6.144, FS_{\text{slide}}=1.892, q_{\max}=41.74\text{kPa}$ | $K_a=0.333, FS_{\text{over}}=6.1441, FS_{\text{slide}}=1.8919, q_{\max}=41.7408$ | **PASS** (0.000% error) |
| **BM2** | Richards & Elms 11m Wall (Workbook Sheet 2) | $H=11\text{m}, Z=0.16, d=2\text{cm}, \phi=34^\circ, i=26.47^\circ, \beta_w=3.18^\circ$ | $K_{ae}=0.594135, E_{ae}=647.01\text{kN}, W_w=575.38\text{kN}$ | $K_{ae}=0.594135, E_{ae}=647.0128, W_w=575.3756$ | **PASS** (0.000% error) |
| **BM3** | 4.5m Highway Wall (High Seismic) | $H=4.5\text{m}, B=3.6\text{m}, Z=0.35g, d=2.5\text{cm}, h_3=0.5\text{m}$ | $k_h=0.1841, \theta=10.43^\circ, FS_{\text{slide,eq}} \ge 1.15$ | $k_h=0.1841, \theta=10.432^\circ, FS_{\text{slide,eq}} = 1.34$ | **PASS** |
| **BM4** | 6.0m Bridge Abutment Approach Wall | $H=6.0\text{m}, B=4.2\text{m}, Z=0.25g, d=5\text{cm}, P_v=40\text{kN}$ | $k_h=0.1016, \theta=5.80^\circ, FS_{\text{over,eq}} \ge 1.50$ | $k_h=0.1016, \theta=5.802^\circ, FS_{\text{over,eq}} = 2.62$ | **PASS** |

---

## 5. Engineering Safeguards & Limitations

1. **Development Preview Scope:** This module provides preliminary geotechnical and structural stability verification. Final construction drawings require sign-off by a licensed Professional Engineer (P.Eng. / PE).
2. **Cohesive Backfill Soils:** The standard Mononobe-Okabe formulation applies to cohesionless granular soils ($c = 0$). For cohesive clayey backfills ($c > 0$), wedge trials (Prakash & Saran 1973) or trial wedges must be evaluated.
3. **PGA Acceleration Thresholds:** For extreme seismic ground accelerations where $k_h \ge (1 - k_v) \tan(\phi - i)$, the Mononobe-Okabe radical becomes negative, signifying that the active soil wedge cannot maintain static friction and experiences unconstrained acceleration.
4. **Liquefaction & High Water Table:** Saturated soils below water table generate excess hydrodynamic pore pressures (Westergaard effect) and require specialized liquefaction assessment.
