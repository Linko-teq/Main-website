# Steel I-Section Properties and Capacities — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/steel-i-section-properties-and-capacities` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/I-SECTION.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA S16-01 / S16-14 / S16:19` (Limit States Design of Steel Structures):
    - Clause 11: Width-to-thickness ratio limits for doubly symmetric I-sections & section classification (Class 1, 2, 3, or 4).
    - Clause 13.3: Factored axial compressive resistance $C_r$ of columns and compression elements with parameter $n = 1.34$ (rolled shapes) and $n = 2.24$ (welded plate girders).
    - Clause 13.5 & 13.6: Factored moment resistance $M_{rx}$, plastic moment $M_p$, yield moment $M_y$, and elastic lateral-torsional buckling moment $M_u$ with warping constant $C_w$ and St. Venant torsional constant $J$.
    - Clause 13.4.1: Factored web shear resistance for unstiffened and stiffened web panels without tension field action ($V_{r,end}$) and with tension field action post-buckling reserve ($V_{r,int}$).
    - Clause 13.8: Combined axial compression and flexural interaction.
  - `CSA S16.1-94` (Limit States Design of Steel Structures — SI Metric Units).
- **Lineage and Context:**
  - Direct clean-room analytical implementation and verification against the Canadian structural engineering design aid authored by Halcrow Yolles / Joseph Fu (`I-SECTION.xls`, Sheet `I-Sect`, authored by Chad Urbshott, S. Smith, NP, and Joseph Fu).
  - Covers standard hot-rolled wide-flange shapes (W-shapes, S-shapes, M-shapes) and welded wide-flange sections (WWF) as well as custom fabricated plate girders under axial load, major-axis bending, and web shear.

---

## Core Engineering Formulations

### 1. Cross-Sectional Geometry, Areas & Mass
- **Base Dimensions:**
  - Flange width $b$, flange thickness $t$, total section depth $d$, web thickness $w$.
  - Clear web height: $h = d - 2t\text{ (mm)}$.
- **Section Properties:**
  - Total cross-sectional area:
    $$A = 2 b t + w h\text{ (mm}^2\text{)}$$
  - Nominal linear weight:
    $$W_t = A \times 7.698 \times 10^{-5}\text{ (kN/m)}$$
  - Linear mass:
    $$m = A \times 7.85 \times 10^{-3}\text{ (kg/m)}$$
  - Yield compression capacity:
    $$C_y = \frac{A \cdot F_y}{1000}\text{ (kN)}$$

### 2. Section Classification per CAN/CSA S16 Clause 11
- **Flange Slenderness Ratio ($b / (2t)$ for unstiffened element in compression):**
  - Class 1 limit: $\frac{b}{2t} \le \frac{145}{\sqrt{F_y}}$
  - Class 2 limit: $\frac{b}{2t} \le \frac{170}{\sqrt{F_y}}$
  - Class 3 limit: $\frac{b}{2t} \le \frac{200}{\sqrt{F_y}}$
  - Otherwise, the flange is Class 4 (slender).
- **Web Slenderness Ratio ($h / w$ with Axial Compression):**
  - Class 1 limit: $\frac{h}{w} \le \frac{1100}{\sqrt{F_y}} \left(1 - 0.39 \frac{C_f}{C_y}\right)$
  - Class 2 limit: $\frac{h}{w} \le \frac{1700}{\sqrt{F_y}} \left(1 - 0.61 \frac{C_f}{C_y}\right)$
  - Class 3 limit: $\frac{h}{w} \le \frac{1900}{\sqrt{F_y}} \left(1 - 0.65 \frac{C_f}{C_y}\right)$
  - Otherwise, the web is Class 4.
- **Overall Section Class:**
  $$\text{Class} = \max(\text{Flange Class}, \text{Web Class})$$

### 3. Strong Axis (X-X) Bending Properties
- **Moment of Inertia ($I_x$):**
  $$I_x = \frac{2 \left(\frac{b \cdot t^3}{12} + b \cdot t \left(\frac{d - t}{2}\right)^2\right) + \frac{w \cdot h^3}{12}}{10^6}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Elastic Section Modulus ($S_x$):**
  $$S_x = \frac{2 \cdot I_x \times 10^3}{d}\text{ (10}^3\text{ mm}^3\text{)}$$
- **Radius of Gyration ($r_x$):**
  $$r_x = \sqrt{\frac{I_x \times 10^6}{A}}\text{ (mm)}$$
- **Plastic Section Modulus ($Z_x$):**
  $$Z_x = \frac{b \cdot t (d - t) + \frac{w \cdot h^2}{4}}{1000}\text{ (10}^3\text{ mm}^3\text{)}$$

### 4. Weak Axis (Y-Y) Bending Properties
- **Moment of Inertia ($I_y$):**
  $$I_y = \frac{2 \left(\frac{t \cdot b^3}{12}\right) + \frac{h \cdot w^3}{12}}{10^6}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Elastic Section Modulus ($S_y$):**
  $$S_y = \frac{2 \cdot I_y \times 10^3}{b}\text{ (10}^3\text{ mm}^3\text{)}$$
- **Radius of Gyration ($r_y$):**
  $$r_y = \sqrt{\frac{I_y \times 10^6}{A}}\text{ (mm)}$$
- **Plastic Section Modulus ($Z_y$):**
  $$Z_y = \frac{2 \left(\frac{t \cdot b^2}{4}\right) + \frac{h \cdot w^2}{4}}{1000}\text{ (10}^3\text{ mm}^3\text{)}$$

### 5. Torsion & Warping Constants
- **St. Venant Torsional Constant ($J$) for Open I-Section:**
  $$J = \frac{2 \cdot b \cdot t^3 + h \cdot w^3}{3 \times 1000}\text{ (10}^3\text{ mm}^4\text{)}$$
- **Warping Constant ($C_w$):**
  $$C_w = \frac{I_y \times 10^6 \cdot (d - t)^2}{4 \times 10^9}\text{ (10}^9\text{ mm}^6\text{)}$$

### 6. Factored Moment Resistance ($M_{rx}$)
- **Capacities:**
  - Plastic moment: $M_p = \frac{Z_x \cdot F_y}{1000}\text{ (kN}\cdot\text{m)}$
  - Yield moment: $M_y = \frac{S_x \cdot F_y}{1000}\text{ (kN}\cdot\text{m)}$
- **Elastic Lateral-Torsional Buckling Moment ($M_u$):**
  $$M_u = \frac{\omega_2 \pi}{L_u} \sqrt{E \cdot I_y \times 10^6 \cdot G \cdot J \times 10^3 + \left(\frac{\pi E}{L_u}\right)^2 \cdot I_y \times 10^6 \cdot C_w \times 10^9} \times 10^{-6}\text{ (kN}\cdot\text{m)}$$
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
  $$\lambda = \frac{K \cdot L_u}{r_y} \sqrt{\frac{F_y}{\pi^2 E}}$$
- **Euler Buckling Load ($C_e$):**
  $$C_e = \frac{\pi^2 E \cdot I_y \times 10^6}{L_u^2 \times 1000}\text{ (kN)}$$
- **Column Resistance per CSA S16 Clause 13.3 ($\phi = 0.90$):**
  $$C_{r,\text{calc}} = \frac{0.90 \cdot A \cdot F_y \left(1 + \lambda^{2n}\right)^{-1/n}}{1000}\text{ (kN)}$$
  - $n = 1.34$ for hot-rolled shapes (Type R).
  - $n = 2.24$ for welded plate girders (Type G).
  - $C_r = \min(C_e, C_{r,\text{calc}})$

### 8. Factored Web Shear Resistance ($V_r$)
- **Shear Area ($A_w$):**
  - For hot-rolled shapes (Type R): $A_w = d \cdot w\text{ (mm}^2\text{)}$
  - For welded plate girders (Type G): $A_w = h \cdot w\text{ (mm}^2\text{)}$
- **Shear Buckling Coefficient ($k_v$) per Aspect Ratio $a / h$:**
  - If $a / h < 1.0$: $k_v = 4.0 + \frac{5.34}{(a/h)^2}$
  - Else: $k_v = 5.34 + \frac{4.0}{(a/h)^2}$
- **Web Slenderness Limits:**
  - $L_1 = 621 \sqrt{k_v / F_y}, \quad L_2 = 502 \sqrt{k_v / F_y}, \quad L_3 = 439 \sqrt{k_v / F_y}$
  - Tension field action post-buckling reserve:
    $$F_t = \frac{0.5 F_y - 0.866 F_{cr}}{\sqrt{1 + (a/h)^2}}$$
  - End panel ($V_{r,end}$): $F_t = 0$ (no tension field action).
  - Internal panel ($V_{r,int}$): $F_t > 0$ included.
  - $V_r = \frac{0.90 \cdot A_w \cdot F_s}{1000}\text{ (kN)}$

---

## Verification Evidence & Benchmark Parity

| Benchmark Case | Description | Geometry (mm) & Grade | Key Properties | Calculated Output | Workbook Benchmark | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BM 1** | Hot-Rolled W310x129 | $b=308, t=20.6, d=318, w=13.1, F_y=300\text{ MPa}$ | $A=16315.7\text{ mm}^2, W_t=1.256\text{ kN/m}$ | $I_x=304.19, S_x=1913.1, Z_x=2137.9, J=2002.4, C_w=2219.3$ | $I_x=304.19, S_x=1913.1, Z_x=2137.9, J=2002.4, C_w=2219.3$ | **PASS** (100.0%) |
| | Capacities | $L_u=5000\text{ mm}, n=1.34$ | $M_p=641.36, M_u=1615.71, \lambda=0.7859$ | $M_{rx}=577.22\text{ kNm}, C_r=3216.21\text{ kN}, V_r=742.35\text{ kN}$ | $M_{rx}=577.22\text{ kNm}, C_r=3216.21\text{ kN}, V_r=742.35\text{ kN}$ | **PASS** (100.0%) |
| **BM 2** | Heavy W840x527 | $b=409, t=53.1, d=903, w=29.5, F_y=300\text{ MPa}$ | $A=66941.4\text{ mm}^2, W_t=5.153\text{ kN/m}$ | $I_x=9097.57, S_x=20149.7, Z_x=23140.4, C_w=109650.3$ | $I_x=9097.57, S_x=20149.7, Z_x=23140.4, C_w=109650.3$ | **PASS** (100.0%) |
| | Capacities | $L_u=8000\text{ mm}, n=1.34$ | $M_p=6942.11, M_u=11490.74, \lambda=1.0355$ | $M_{rx}=5969.64\text{ kNm}, C_r=10396.53\text{ kN}, V_r=4746.98\text{ kN}$ | $M_{rx}=5969.64\text{ kNm}, C_r=10396.53\text{ kN}, V_r=4746.98\text{ kN}$ | **PASS** (100.0%) |
| **BM 3** | LTB W310x129 (12m) | $b=308, t=20.6, d=318, w=13.1, L_u=12000\text{ mm}$ | $M_u=503.97\text{ kNm}, \lambda=1.8862$ | $M_{rx}=427.27\text{ kNm}, C_r=1092.58\text{ kN}$ | $M_{rx}=427.27\text{ kNm}, C_r=1092.58\text{ kN}$ | **PASS** (100.0%) |
| **BM 4** | Welded WWF1200x263 | $b=300, t=25, d=1200, w=16, F_y=350\text{ MPa}$ | $A=33400\text{ mm}^2, \text{Class } 2$ | $I_x=7205.96, S_x=12009.9, M_{rx}=1428.59, V_{r,end}=3226.51$ | $I_x=7205.96, S_x=12009.9, M_{rx}=1428.59, V_{r,end}=3226.51$ | **PASS** (100.0%) |
| **BM 5** | Airport Plate Girder | $b=500, t=35, d=1400, w=16, F_y=350\text{ MPa}$ | $A=56280\text{ mm}^2, \text{Class } 2$ | $I_x=19443.64, M_{rx}=8035.43, C_r=10829.07, V_{r,int}=3590.53$ | $I_x=19443.64, M_{rx}=8035.43, C_r=10829.07, V_{r,int}=3590.53$ | **PASS** (100.0%) |

---

## Limitations and Practical Assumptions
1. **Doubly Symmetric Profile:** Assumes identical top and bottom flanges. For monosymmetric I-sections with unequal flanges, refer to `/knowledge/linkoteq-modules/asymmetric-steel-i-section-properties`.
2. **Class 4 Slender Sections:** When slenderness exceeds Class 3 limits, effective section properties ($A_e, S_{xe}$) must be computed in accordance with CSA S16 Clause 13.5.
3. **Engineering Review Notice:** Development Preview for educational and design aid comparison only; licensed Professional Engineer (P.Eng.) review required prior to structural fabrication or erection.
