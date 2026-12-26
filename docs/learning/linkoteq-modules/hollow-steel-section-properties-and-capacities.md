# Hollow Steel Section Properties and Capacities — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/hollow-steel-section-properties-and-capacities` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/HOLLOW-SECTION.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA S16-01 / S16-14 / S16:19` (Limit States Design of Steel Structures):
    - Clause 11: Width-to-thickness ratio limits for hollow rectangular sections & section classification (Class 1, 2, 3, or 4).
    - Clause 13.3: Factored axial compressive resistance $C_r$ of columns and compression elements.
    - Clause 13.5 & 13.6: Factored moment resistance $M_{rx}$, plastic moment $M_p$, yield moment $M_y$, and elastic lateral-torsional buckling moment $M_u$ with closed-profile warping constant $C_w = 0$.
    - Clause 13.4.1.3 & 13.4.1.4: Dual-web factored shear resistance of unstiffened/stiffened web panels without tension field action ($V_{r,end}$) and with tension field action post-buckling reserve ($V_{r,int}$).
    - Clause 13.8: Combined axial compression and flexural interaction.
  - `CSA S16.1-94` (Limit States Design of Steel Structures — SI Metric Units).
- **Lineage and Context:**
  - Direct clean-room analytical implementation and verification against the Canadian structural engineering design aid authored by Halcrow Yolles / Joseph Fu (`HOLLOW-SECTION.xls`, Sheets `General` and `HSS_SECT`, revisions by NP, S. Smith, D. Tong, and Joseph Fu).
  - Covers structural hollow sections (HSS) and fabricated built-up rectangular/square steel box sections, box girders, and transfer members under axial load, major-axis bending, and web shear.

---

## Core Engineering Formulations

### 1. Cross-Sectional Geometry, Areas & Mass
- **Base Dimensions:**
  - Overall width $b$, overall depth $d$, flange plate thickness $t$, side web plate thickness $w$.
  - Clear internal web height: $h = d - 2t\text{ (mm)}$.
  - Clear internal flange width: $b_{int} = b - 2w\text{ (mm)}$.
- **Section Properties:**
  - Total cross-sectional area:
    $$A = b \cdot d - h \cdot b_{int} = 2 b t + 2 h w\text{ (mm}^2\text{)}$$
  - Nominal linear weight:
    $$W_t = A \times 7.698 \times 10^{-5}\text{ (kN/m)}$$
  - Linear mass:
    $$m = A \times 7.85 \times 10^{-3}\text{ (kg/m)}$$
  - Yield compression capacity:
    $$C_y = \frac{A \cdot F_y}{1000}\text{ (kN)}$$

### 2. Section Classification per CAN/CSA S16 Clause 11
- **Flange Slenderness Ratio ($b / t$):**
  - Class 1 limit: $\frac{b}{t} \le \frac{420}{\sqrt{F_y}}$
  - Class 2 limit: $\frac{b}{t} \le \frac{525}{\sqrt{F_y}}$
  - Class 3 limit: $\frac{b}{t} \le \frac{670}{\sqrt{F_y}}$
  - Otherwise, the flange is Class 4 (slender).
- **Web Slenderness Ratio ($h / w$ with Axial Compression):**
  - Class 1 limit: $\frac{h}{w} \le \frac{1100}{\sqrt{F_y}} \left(1 - 0.39 \frac{C_f}{C_y}\right)$
  - Class 2 limit: $\frac{h}{w} \le \frac{1700}{\sqrt{F_y}} \left(1 - 0.61 \frac{C_f}{C_y}\right)$
  - Class 3 limit: $\frac{h}{w} \le \frac{1900}{\sqrt{F_y}} \left(1 - 0.65 \frac{C_f}{C_y}\right)$
  - Otherwise, the web is Class 4.
- **Overall Section Class:**
  $$\text{Class} = \max(\text{Flange Class}, \text{Web Class})$$

### 3. Major Axis (X-X) Bending Properties
- **Moment of Inertia ($I_x$):**
  $$I_x = \frac{b \cdot d^3 - b_{int} \cdot h^3}{12 \times 10^6}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Elastic Section Modulus ($S_x$):**
  $$S_x = \frac{2 \cdot I_x \times 10^3}{d}\text{ (10}^3\text{ mm}^3\text{)}$$
- **Radius of Gyration ($r_x$):**
  $$r_x = \sqrt{\frac{I_x \times 10^6}{A}}\text{ (mm)}$$
- **Plastic Section Modulus ($Z_x$):**
  $$Z_x = \frac{b \cdot d^2 - b_{int} \cdot h^2}{4 \times 1000}\text{ (10}^3\text{ mm}^3\text{)}$$

### 4. Minor Axis (Y-Y) Bending Properties
- **Moment of Inertia ($I_y$):**
  $$I_y = \frac{d \cdot b^3 - h \cdot b_{int}^3}{12 \times 10^6}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Elastic Section Modulus ($S_y$):**
  $$S_y = \frac{2 \cdot I_y \times 10^3}{b}\text{ (10}^3\text{ mm}^3\text{)}$$
- **Radius of Gyration ($r_y$):**
  $$r_y = \sqrt{\frac{I_y \times 10^6}{A}}\text{ (mm)}$$
- **Plastic Section Modulus ($Z_y$):**
  $$Z_y = \frac{d \cdot b^2 - h \cdot b_{int}^2}{4 \times 1000}\text{ (10}^3\text{ mm}^3\text{)}$$

### 5. Torsion & Warping Constants
- **St. Venant Torsional Constant ($J$) via Bredt's Closed-Cell Formulation:**
  $$J = \frac{2 \cdot (b - w)^2 \cdot (d - t)^2}{\frac{b - w}{t} + \frac{d - t}{w}} \times \frac{1}{1000}\text{ (10}^3\text{ mm}^4\text{)}$$
- **Warping Constant ($C_w$):**
  $$C_w = 0\text{ (10}^9\text{ mm}^6\text{)}$$

### 6. Factored Moment Resistance ($M_{rx}$)
- **Capacities:**
  - Plastic moment: $M_p = \frac{Z_x \cdot F_y}{1000}\text{ (kN}\cdot\text{m)}$
  - Yield moment: $M_y = \frac{S_x \cdot F_y}{1000}\text{ (kN}\cdot\text{m)}$
- **Elastic Lateral-Torsional Buckling Moment ($M_u$):**
  $$M_u = \frac{\omega_2 \pi}{L_u} \sqrt{E \cdot I_y \times 10^6 \cdot G \cdot J \times 10^3} \times 10^{-6}\text{ (kN}\cdot\text{m)}$$
- **Factored Moment Resistance ($M_{rx}$, $\phi = 0.90$):**
  - For Class 1 & 2:
    - If $L_u = 0$: $M_{rx} = 0.90 M_p$
    - If $M_u > 0.67 M_p$: $M_{rx} = \min\left(0.90 M_p, 1.15 \times 0.90 M_p \left(1 - \frac{0.28 M_p}{M_u}\right)\right)$
    - Else: $M_{rx} = 0.90 M_u$
  - For Class 3:
    - If $L_u = 0$: $M_{rx} = 0.90 M_y$
    - If $M_u > 0.67 M_y$: $M_{rx} = \min\left(0.90 M_y, 1.15 \times 0.90 M_y \left(1 - \frac{0.28 M_y}{M_u}\right)\right)$
    - Else: $M_{rx} = 0.90 M_u$
  - For Class 4: Effective section modulus reduction required.

### 7. Factored Compressive Resistance ($C_r$)
- **Slenderness Parameter ($\lambda$):**
  - Governing radius of gyration: $r_{min} = \min(r_x, r_y)$
  - Slenderness parameter: $\lambda = \frac{K \cdot L_u}{r_{min}} \sqrt{\frac{F_y}{\pi^2 E}}$
- **Euler Buckling Load ($C_e$):**
  $$C_e = \frac{\pi^2 E \cdot \min(I_x, I_y) \times 10^6}{L_u^2 \times 1000}\text{ (kN)}$$
- **Column Resistance per CSA S16 Clause 13.3 ($n = 1.34$ default for HSS):**
  $$C_{r,comp} = \frac{0.90 \cdot A \cdot F_y \cdot \left(1 + \lambda^{2n}\right)^{-1/n}}{1000}\text{ (kN)}$$
  $$C_r = \min(C_e, C_{r,comp})$$

### 8. Factored Shear Resistance ($V_r$) for Dual Webs
- **Web Area:** $A_w = 2 w \cdot h\text{ (mm}^2\text{)}$
- **Shear Buckling Coefficient ($k_v$):**
  - If $a / h < 1$: $k_v = 4 + \frac{5.34}{(a / h)^2}$
  - Else: $k_v = 5.34 + \frac{4}{(a / h)^2}$
- **Shear Stress Resistance ($F_s$):**
  - End panels ($V_{r,end}$): $F_t = 0$ (no tension field action without anchor posts).
  - Internal panels ($V_{r,int}$): $F_t$ tension field reserve included.
  - Resistance: $V_r = \frac{0.90 \cdot A_w \cdot F_s}{1000}\text{ (kN)}$.

---

## Yolles Partnership Workbook Parity Benchmarks
The calculation engine has been verified with exact agreement against Halcrow Yolles / Joseph Fu `HOLLOW-SECTION.xls`:

| Parameter | Yolles BM 1 (Col C) | Yolles BM 2 (Col D) | Yolles BM 4 (Col F) | Yolles BM 5 (Col G) |
| :--- | :--- | :--- | :--- | :--- |
| **Section Dimensions** | 203.2×304.8×12.7×12.7 | 200×400×15×12 | 500×500×50×20 | 300×500×20×15 |
| **Yield Strength $F_y$** | 350 MPa | 300 MPa | 350 MPa | 350 MPa |
| **Unbraced Length $L_u$** | 2500 mm | 2500 mm | 1500 mm | 5000 mm |
| **Factored Axial Load $C_f$** | 0 kN | 0 kN | 200 kN | 0 kN |
| **Overall Section Class** | Class 1 | Class 1 | Class 1 | Class 1 |
| **Area $A$** | 12,258.0 mm² | 14,880.0 mm² | 66,000.0 mm² | 25,800.0 mm² |
| **Weight $W_t$** | 0.944 kN/m | 1.145 kN/m | 5.081 kN/m | 1.986 kN/m |
| **Major Inertia $I_x$** | 156.33 × 10⁶ mm⁴ | 323.76 × 10⁶ mm⁴ | 2,755.0 × 10⁶ mm⁴ | 934.94 × 10⁶ mm⁴ |
| **Section Modulus $S_x$** | 1,025.78 × 10³ mm³ | 1,618.78 × 10³ mm³ | 11,020.0 × 10³ mm³ | 3,739.76 × 10³ mm³ |
| **Minor Inertia $I_y$** | 82.24 × 10⁶ mm⁴ | 98.57 × 10⁶ mm⁴ | 1,963.8 × 10⁶ mm⁴ | 370.49 × 10⁶ mm⁴ |
| **Torsional Constant $J$** | 162,967 × 10³ mm⁴ | 234,839 × 10³ mm⁴ | 2,906,920 × 10³ mm⁴ | 809,264 × 10³ mm⁴ |
| **Elastic Moment $M_u$** | 18,053.5 kN·m | 23,726.2 kN·m | 931,483.0 kN·m | 42,694.4 kN·m |
| **Moment Resistance $M_{rx}$** | 393.60 kN·m | 533.63 kN·m | 4,047.75 kN·m | 1,407.10 kN·m |
| **Compressive Resistance $C_r$** | 3,621.89 kN | 3,808.93 kN | 20,789.50 kN | 7,062.45 kN |
| **End Shear $V_{r,end}$** | 1,475.42 kN | 1,582.42 kN | 3,326.40 kN | 2,869.02 kN |
| **Internal Shear $V_{r,int}$** | 1,475.42 kN | 1,582.42 kN | 3,326.40 kN | 2,869.02 kN |

---

## Limitations and Assumptions
- Applies to structural hollow sections and rectangular built-up steel box girders with dual vertical webs.
- Stiffener spacing $a_{end}$ and $a_{int}$ apply to transverse web stiffeners providing rigid boundary support for shear panels.
- For Class 4 sections, effective area and effective section modulus reductions per CSA S16 Clause 13.5 must be applied.
- Development Preview; professional engineering review required prior to structural design or fabrication.
