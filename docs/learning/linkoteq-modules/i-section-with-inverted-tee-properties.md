# I-Section with Inverted Tee Properties — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/i-section-with-inverted-tee-properties` (`Linko-teq/Linkoteq_Excels`: `From Joseph/I-SECTION AND INVERTED T SECTION.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA S16-01 / S16-14 / S16:19` (Limit States Design of Steel Structures):
    - Clause 13.5 & 13.6: Flexural resistance of built-up steel beams with welded reinforcement or attached tees.
    - Clause 13.8 & Clause 18: Built-up member horizontal shear flow ($q = \frac{V_f \cdot Q}{I_x}$) and connection of elements in contact.
    - Clause 13.13: Intermittent weld spacing, pitch limits, and weld segment sizing.
    - Clause 13.13.2.2 & CSA W59: Fillet welds with matching electrodes (E480XX / E49XX, $X_u = 480 / 490\text{ MPa}$), factored shear resistance $v_r = 0.67 \cdot \phi_w \cdot X_u \cdot \frac{D}{\sqrt{2}} = 0.153 \times D\text{ kN/mm}$.
  - `CSA S16.1-94` (Limit States Design of Steel Structures — SI Metric Units).
- **Lineage and Context:**
  - Direct clean-room implementation and analytical verification against the Canadian structural engineering design aid authored by Halcrow Yolles / Joseph Fu (`I-SECTION AND INVERTED T SECTION.xls`, Sheets `General` and `I-Sect + T`).
  - Covers standard or built-up wide-flange I-beams strengthened or retrofitted by welding an inverted structural tee (WT or cut section) to the bottom (or top) flange, commonly utilized for heavy floor retrofits, crane runways, monorail runways, and mechanical floor strengthening.

---

## Core Engineering Formulations

### 1. Geometry, Areas & Mass
- **Base Components:**
  - Base I-beam: overall depth $d_1$, flange width $b_1$, area $A_{s1}$, strong-axis moment of inertia $I_{x1}$, minor-axis moment of inertia $I_{y1}$, yield strength $F_{y1}$.
  - Inverted structural tee: overall depth $d_2$, flange width $b_2$, area $A_2$, strong-axis moment of inertia $I_{x2}$, minor-axis moment of inertia $I_{y2}$, centroid distance $y$ from bottom of T flange, yield strength $F_{y2}$.
- **Combined Section Geometry:**
  - Total combined depth: $h = d_1 + d_2\text{ (mm)}$.
  - Total cross-sectional area: $A = A_{s1} + A_2\text{ (mm}^2\text{)}$.
  - Nominal linear weight: $W_t = A \times 7.698 \times 10^{-5}\text{ (kN/m)}$.
  - Linear mass: $m = A \times 7.85 \times 10^{-3}\text{ (kg/m)}$ (density $\rho = 7850\text{ kg/m}^3$).
- **Neutral Axis / Centroid Location:**
  - Measured from bottom face of the inverted T-flange:
    $$y_b = \frac{A_2 \cdot y + A_{s1} \cdot \left(d_2 + \frac{d_1}{2}\right)}{A}$$
  - Measured from top face of the I-beam top flange:
    $$y_t = h - y_b$$

### 2. Major Axis (X-X) Flexural Properties
- **Parallel Axis Theorem for Strong-Axis Moment of Inertia ($I_x$):**
  - I-beam centroid distance from bottom: $y_{cg1} = d_2 + \frac{d_1}{2}$.
  - I-beam moment of inertia about combined neutral axis:
    $$I_{x1,cg} = I_{x1} \times 10^6 + A_{s1} \cdot \left(y_b - y_{cg1}\right)^2\text{ (mm}^4\text{)}$$
  - Inverted tee moment of inertia about combined neutral axis:
    $$I_{x2,cg} = I_{x2} \times 10^6 + A_2 \cdot \left(y_b - y\right)^2\text{ (mm}^4\text{)}$$
  - Total strong-axis moment of inertia:
    $$I_x = \frac{I_{x1,cg} + I_{x2,cg}}{10^6}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Elastic Section Moduli:**
  - Top fiber: $S_{xt} = \frac{I_x \times 10^6}{y_t \cdot 1000}\text{ (10}^3\text{ mm}^3\text{)}$.
  - Bottom fiber: $S_{xb} = \frac{I_x \times 10^6}{y_b \cdot 1000}\text{ (10}^3\text{ mm}^3\text{)}$.
  - Governing elastic modulus: $S_x = \min(S_{xt}, S_{xb})$.
- **Radius of Gyration ($r_x$):**
  $$r_x = \sqrt{\frac{I_x \times 10^6}{A}}\text{ (mm)}$$

### 3. Minor Axis (Y-Y) Flexural Properties
- **Minor-Axis Inertia ($I_y$):**
  - Because the vertical webs of both the wide-flange beam and the inverted tee share the vertical plane of symmetry, no parallel axis shift occurs:
    $$I_y = I_{y1} + I_{y2}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Elastic Section Moduli ($S_{y1}, S_{y2}$):**
  - Outer tips of I-beam flange: $S_{y1} = \frac{I_y \times 10^6}{(b_1 / 2) \cdot 1000}\text{ (10}^3\text{ mm}^3\text{)}$.
  - Outer tips of tee flange: $S_{y2} = \frac{I_y \times 10^6}{(b_2 / 2) \cdot 1000}\text{ (10}^3\text{ mm}^3\text{)}$.
- **Radius of Gyration ($r_y$):**
  $$r_y = \sqrt{\frac{I_y \times 10^6}{A}}\text{ (mm)}$$

### 4. Factored Bending Resistance (CAN/CSA S16)
- Assuming fully laterally supported member ($\phi = 0.90$):
  - Top fiber: $M_{rxt} = \phi \cdot S_{xt} \times 10^3 \cdot F_{y1} \times 10^{-6}\text{ (kN}\cdot\text{m)}$.
  - Bottom fiber: $M_{rxb} = \phi \cdot S_{xb} \times 10^3 \cdot F_{y2} \times 10^{-6}\text{ (kN}\cdot\text{m)}$.
  - Governing factored moment capacity: $M_{rx} = \min(M_{rxt}, M_{rxb})$.

### 5. Horizontal Shear Flow & Weld Connection
- **First Moment of Area of Attached Tee ($Q$):**
  $$\bar{y} = y_b - y\text{ (mm)}$$
  $$Q = A_2 \cdot \bar{y}\text{ (mm}^3\text{)}$$
- **Longitudinal Shear Flow ($q$):**
  $$q = \frac{V_f \cdot Q}{I_x \times 10^6}\text{ (kN/mm)}$$
- **Fillet Weld Factored Shear Resistance ($v_r$):**
  - Per CSA S16 with E480XX / E49XX matching electrodes:
    $$v_r = 0.153 \times D\text{ (kN/mm)}$$
- **End Weld Development Length ($L_{end}$):**
  - To fully develop the tensile yield capacity of the attached tee section ($T_r = \phi \cdot A_2 \cdot F_{y2}$) using double fillet welds (one on each side):
    $$L_{end} = \frac{\phi \cdot A_2 \cdot F_{y2}}{2 \cdot v_r \cdot 1000}\text{ (mm)}$$
  - Rounded up to nearest practical 25 mm increment.
- **Intermittent Stitch Weld Segment Length at Pitch $s$ ($L_w$):**
  - At pitch spacing $s = 300\text{ mm}$ (or user-specified spacing):
    $$L_w = \frac{q \cdot s}{2 \cdot v_r}\text{ (mm)}$$
  - Rounded up to nearest practical 25 mm increment.
  - If $L_w > s$, flag `"INCREASE SIZE"` (continuous fillet weld required).

---

## Yolles Partnership Workbook Parity Benchmarks
The calculation engine has been verified with exact agreement against Halcrow Yolles / Joseph Fu `I-SECTION AND INVERTED T SECTION.xls`:

| Parameter | Yolles Benchmark 1 (C2) | Yolles Benchmark 2 (C3) | Yolles Benchmark 5 (C6) |
| :--- | :--- | :--- | :--- |
| **I-Beam Designation** | W610x125 | W610x125 | W610x125 |
| **Tee Designation** | WT305x50.5 | WT305x50.5 | WT305x50.5 |
| **Factored Shear $V_f$** | 500 kN | 700 kN | 1000 kN |
| **Weld Size $D$** | 6 mm | 6 mm | 6 mm |
| **Total Depth $h$** | 914.0 mm | 914.0 mm | 914.0 mm |
| **Total Area $A$** | 22,380 mm² | 22,380 mm² | 22,380 mm² |
| **Neutral Axis $y_b$** | 454.43 mm | 454.43 mm | 454.43 mm |
| **Major Inertia $I_x$** | 2337.35 × 10⁶ mm⁴ | 2337.35 × 10⁶ mm⁴ | 2337.35 × 10⁶ mm⁴ |
| **Section Modulus $S_{xt}$** | 5085.90 × 10³ mm³ | 5085.90 × 10³ mm³ | 5085.90 × 10³ mm³ |
| **Section Modulus $S_{xb}$** | 5143.52 × 10³ mm³ | 5143.52 × 10³ mm³ | 5143.52 × 10³ mm³ |
| **Minor Inertia $I_y$** | 54.0 × 10⁶ mm⁴ | 54.0 × 10⁶ mm⁴ | 54.0 × 10⁶ mm⁴ |
| **Moment Capacity $M_{rx}$** | 1602.06 kN·m | 1602.06 kN·m | 1602.06 kN·m |
| **First Moment $Q$** | 2,441,831 mm³ | 2,441,831 mm³ | 2,441,831 mm³ |
| **Shear Flow $q$** | 0.522 kN/mm | 0.731 kN/mm | 1.045 kN/mm |
| **End Weld Length** | 1125 mm (1111.76 mm) | 1125 mm (1111.76 mm) | 1125 mm (1111.76 mm) |
| **Weld @ 300 mm Space** | 100 mm (85.35 mm) | 125 mm (119.49 mm) | 175 mm (170.70 mm) |

---

## Limitations & Structural Engineering Notes
1. **Residual Stresses & Retrofit Loading:** In retrofit scenarios where a tee section is added to an existing beam under load, stresses in the base beam must be considered. Pre-existing loads cause pre-stress in the base beam before composite action develops.
2. **Laterally Unsupported Length:** The moment capacities calculated assume the compression flange is sufficiently laterally braced. For unbraced lengths exceeding $L_u$, lateral-torsional buckling checks per CSA S16 Clause 13.6 must be evaluated.
3. **Flange and Web Slenderness:** Local buckling classifications of the wide-flange beam and attached tee must be checked in accordance with CSA S16 Clause 11.
