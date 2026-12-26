# Asymmetric Steel I-Section Properties — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/asymmetric-steel-i-section-properties` (`Linko-teq/Linkoteq_Excels`: `From Joseph/ASYMETRIC-I-SECTION.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA S16-01 / S16-14 / S16:19` (Limit States Design of Steel Structures):
    - Clause 11 & Table 1: Width-to-Thickness Ratios for Elements in Compression (Section Classification: Class 1, 2, 3, 4).
    - Clause 13.5 & 13.6: Flexural Resistance of Singly-Symmetric and Asymmetric Members ($M_r = \phi S_x F_y$ or $\phi Z_x F_y$).
    - Clause 13.6: Lateral-Torsional Buckling of Monosymmetric I-Beams, Warping Constant ($C_w$), St. Venant Torsion ($J$), and Monosymmetry Factor ($\beta_x$).
  - `CSA S16.1-94` (Limit States Design of Steel Structures — SI Metric Units).
- **Lineage and Context:**
  - Direct clean-room implementation and verification against the Canadian structural engineering design aid authored by Halcrow Yolles / Joseph Fu (`ASYMETRIC-I-SECTION.xls`).
  - Covers three-plate built-up welded or reinforced asymmetric I-sections, including crane runway girders with channel caps, monorail hoist track beams with widened bottom flanges, stepped beams, and retrofitted structural sections.

---

## Core Engineering Formulations

### 1. Geometry, Areas & Mass
- **Component Cross-Sectional Areas:**
  - Top flange: $A_1 = b_1 \cdot t_1$ ($\text{mm}^2$).
  - Bottom flange: $A_2 = b_2 \cdot t_2$ ($\text{mm}^2$).
  - Web: $A_w = w \cdot h$ ($\text{mm}^2$).
  - Total section area: $A = A_1 + A_2 + A_w$ ($\text{mm}^2$).
  - Total section depth: $d = t_1 + h + t_2$ ($\text{mm}$).
- **Nominal Weight and Mass:**
  - Nominal weight: $W_t = A \times 7.698 \times 10^{-5}\text{ (kN/m)}$.
  - Linear mass: $m = A \times 0.007850\text{ (kg/m)}$ (density of structural steel $\rho = 7850\text{ kg/m}^3$).

### 2. Centroids and Neutral Axes
- **Centroids of Individual Elements (Measured from Bottom Fiber):**
  - Bottom flange: $\bar{y}_2 = t_2 / 2$.
  - Web plate: $\bar{y}_w = t_2 + h / 2$.
  - Top flange: $\bar{y}_1 = d - t_1 / 2 = t_2 + h + t_1 / 2$.
- **Elastic Neutral Axis (ENA):**
  $$y_1 = \frac{A_1 \bar{y}_1 + A_w \bar{y}_w + A_2 \bar{y}_2}{A}$$
  $$y_2 = d - y_1$$
- **Plastic Neutral Axis (PNA):**
  - Evaluated by finding the equal-area horizontal plane dividing the section into two equal halves of area $A / 2$.
  - When PNA is located in the web ($A_2 < A/2$ and $A_1 < A/2$):
    $$y_{pna,web} = \frac{A/2 - A_2}{w}, \quad y_{pna} = t_2 + y_{pna,web}$$

### 3. Major Axis (X-X) Flexural Properties
- **Parallel Axis Theorem for Strong-Axis Moment of Inertia ($I_x$):**
  - Top flange: $I_{x1} = \frac{b_1 t_1^3}{12} + A_1 \left( y_2 - \frac{t_1}{2} \right)^2$.
  - Bottom flange: $I_{x2} = \frac{b_2 t_2^3}{12} + A_2 \left( y_1 - \frac{t_2}{2} \right)^2$.
  - Web: $I_{xw} = \frac{w h^3}{12} + A_w \left( y_1 - t_2 - \frac{h}{2} \right)^2$.
  - Total moment of inertia: $I_x = I_{x1} + I_{x2} + I_{xw}$ (expressed in $10^6\text{ mm}^4$).
- **Elastic Section Moduli:**
  - Bottom fiber: $S_{xb} = \frac{I_x \times 10^3}{y_1}$ ($10^3\text{ mm}^3$).
  - Top fiber: $S_{xt} = \frac{I_x \times 10^3}{y_2}$ ($10^3\text{ mm}^3$).
  - Governing elastic modulus: $S_x = \min(S_{xb}, S_{xt})$.
- **Radius of Gyration ($r_x$):** $r_x = \sqrt{\frac{I_x \times 10^6}{A}}\text{ (mm)}$.
- **Plastic Section Modulus ($Z_x$):**
  $$Z_x = \sum |y_i - y_{pna}| A_i$$
  - Shape factor: $k_{sx} = Z_x / S_x$.
- **Factored Moment Capacities (Fully Laterally Supported, $\phi = 0.90$):**
  - Bottom yield moment: $M_{rx,bot} = S_{xb} \cdot 0.90 \cdot F_y \times 10^{-3}\text{ (kN}\cdot\text{m)}$.
  - Top yield moment: $M_{rx,top} = S_{xt} \cdot 0.90 \cdot F_y \times 10^{-3}\text{ (kN}\cdot\text{m)}$.
  - Plastic moment: $M_{px} = Z_x \cdot 0.90 \cdot F_y \times 10^{-3}\text{ (kN}\cdot\text{m)}$.

### 4. Minor Axis (Y-Y) Flexural Properties
- **Weak-Axis Inertia ($I_y$):**
  $$I_y = \frac{t_1 b_1^3 + t_2 b_2^3 + h w^3}{12} \times 10^{-6}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Elastic Section Moduli:**
  - Top flange outer fiber: $S_{y1} = \frac{I_y \times 10^3}{b_1 / 2}$.
  - Bottom flange outer fiber: $S_{y2} = \frac{I_y \times 10^3}{b_2 / 2}$.
- **Radius of Gyration ($r_y$):** $r_y = \sqrt{\frac{I_y \times 10^6}{A}}\text{ (mm)}$.

### 5. Torsional & Warping Properties ($J, C_w, \beta_x$)
- **St. Venant Torsional Constant ($J$):**
  $$J = \frac{b_1 t_1^3 + b_2 t_2^3 + h w^3}{3} \times 10^{-3}\text{ (10}^3\text{ mm}^4\text{)}$$
- **Flange Centroid Separation ($h_s$):** $h_s = d - \frac{t_1 + t_2}{2}\text{ (mm)}$.
- **Warping Constant ($C_w$):**
  Per Yolles analytical formulation for singly-symmetric I-beams:
  $$C_w = \frac{h_s^2 \cdot I_{y1} \cdot I_{y2}}{I_y} \times 10^{-9}\text{ (10}^9\text{ mm}^6\text{)}$$
- **Shear Center Location:**
  $$e_1 = h_s \frac{I_{y2}}{I_{y1} + I_{y2}}, \quad e_2 = h_s \frac{I_{y1}}{I_{y1} + I_{y2}}, \quad y_{sc} = \frac{t_2}{2} + e_2$$
  - Shear center eccentricity from ENA: $y_o = y_{sc} - y_1$.
- **Monosymmetry Parameter ($\beta_x$ per CAN/CSA S16 Clause 13.6):**
  $$\beta_x \approx \frac{(y_2 - t_1/2) I_{y1} - (y_1 - t_2/2) I_{y2}}{I_x} - 2 y_o$$
  - When the compression flange is larger ($I_{y1} > I_{y2}$ under positive bending), $\beta_x > 0$, increasing lateral-torsional buckling resistance.

---

## Analytical Benchmark Parity

### Benchmark 1: Halcrow Yolles Benchmark 1 (W530x138 Modified Asymmetric Profile)
- **Inputs:** $b_1 = 220\text{ mm}, t_1 = 24\text{ mm}, b_2 = 180\text{ mm}, t_2 = 20\text{ mm}, w = 15\text{ mm}, h = 500\text{ mm}, F_y = 300\text{ MPa}$.

| Parameter / Metric | Workbook Value | Engine Result | Tolerance / Verdict |
| :--- | :--- | :--- | :--- |
| **Total Area $A$** | $16,380.0\text{ mm}^2$ | $16,380.0\text{ mm}^2$ | **PASS (Exact)** |
| **Nominal Weight $W_t$** | $1.26093\text{ kN/m}$ | $1.26093\text{ kN/m}$ | **PASS (Exact)** |
| **Overall Depth $d$** | $544.0\text{ mm}$ | $544.0\text{ mm}$ | **PASS (Exact)** |
| **Neutral Axis $y_1$ (Bot)** | $297.311\text{ mm}$ | $297.311\text{ mm}$ | **PASS (Exact)** |
| **Neutral Axis $y_2$ (Top)** | $246.689\text{ mm}$ | $246.689\text{ mm}$ | **PASS (Exact)** |
| **Strong Inertia $I_x$** | $750.206 \times 10^6\text{ mm}^4$ | $750.206 \times 10^6\text{ mm}^4$ | **PASS (Exact)** |
| **Section Modulus $S_{xb}$** | $2,523.30 \times 10^3\text{ mm}^3$ | $2,523.30 \times 10^3\text{ mm}^3$ | **PASS (Exact)** |
| **Section Modulus $S_{xt}$** | $3,041.10 \times 10^3\text{ mm}^3$ | $3,041.10 \times 10^3\text{ mm}^3$ | **PASS (Exact)** |
| **Radius of Gyration $r_x$** | $214.01\text{ mm}$ | $214.01\text{ mm}$ | **PASS (Exact)** |
| **Weak Inertia $I_y$** | $31.157 \times 10^6\text{ mm}^4$ | $31.157 \times 10^6\text{ mm}^4$ | **PASS (Exact)** |
| **Section Modulus $S_{y1}$** | $283.24 \times 10^3\text{ mm}^3$ | $283.24 \times 10^3\text{ mm}^3$ | **PASS (Exact)** |
| **Section Modulus $S_{y2}$** | $346.18 \times 10^3\text{ mm}^3$ | $346.18 \times 10^3\text{ mm}^3$ | **PASS (Exact)** |
| **Radius of Gyration $r_y$** | $43.61\text{ mm}$ | $43.61\text{ mm}$ | **PASS (Exact)** |
| **Torsion Constant $J$** | $2,056.26 \times 10^3\text{ mm}^4$ | $2,056.26 \times 10^3\text{ mm}^4$ | **PASS (Exact)** |
| **Warping Constant $C_w$** | $1,810.32 \times 10^9\text{ mm}^6$ | $1,810.32 \times 10^9\text{ mm}^6$ | **PASS (Exact)** |
| **Moment Capacity $M_{rx,bot}$** | $681.29\text{ kN}\cdot\text{m}$ | $681.29\text{ kN}\cdot\text{m}$ | **PASS (Exact)** |
| **Moment Capacity $M_{rx,top}$** | $821.10\text{ kN}\cdot\text{m}$ | $821.10\text{ kN}\cdot\text{m}$ | **PASS (Exact)** |

### Benchmark 2: Halcrow Yolles Benchmark 2 (W360 Crane Girder with Top Cap)
- **Inputs:** $b_1 = 300\text{ mm}, t_1 = 12\text{ mm}, b_2 = 150\text{ mm}, t_2 = 10\text{ mm}, w = 8\text{ mm}, h = 350\text{ mm}, F_y = 350\text{ MPa}$.

| Parameter / Metric | Workbook Value | Engine Result | Tolerance / Verdict |
| :--- | :--- | :--- | :--- |
| **Total Area $A$** | $7,900.0\text{ mm}^2$ | $7,900.0\text{ mm}^2$ | **PASS (Exact)** |
| **Nominal Weight $W_t$** | $0.60814\text{ kN/m}$ | $0.60814\text{ kN/m}$ | **PASS (Exact)** |
| **Overall Depth $d$** | $372.0\text{ mm}$ | $372.0\text{ mm}$ | **PASS (Exact)** |
| **Neutral Axis $y_1$ (Bot)** | $233.304\text{ mm}$ | $233.304\text{ mm}$ | **PASS (Exact)** |
| **Neutral Axis $y_2$ (Top)** | $138.696\text{ mm}$ | $138.696\text{ mm}$ | **PASS (Exact)** |
| **Strong Inertia $I_x$** | $176.746 \times 10^6\text{ mm}^4$ | $176.746 \times 10^6\text{ mm}^4$ | **PASS (Exact)** |
| **Section Modulus $S_{xb}$** | $757.58 \times 10^3\text{ mm}^3$ | $757.58 \times 10^3\text{ mm}^3$ | **PASS (Exact)** |
| **Section Modulus $S_{xt}$** | $1,274.34 \times 10^3\text{ mm}^3$ | $1,274.34 \times 10^3\text{ mm}^3$ | **PASS (Exact)** |
| **Radius of Gyration $r_x$** | $149.58\text{ mm}$ | $149.58\text{ mm}$ | **PASS (Exact)** |
| **Weak Inertia $I_y$** | $29.827 \times 10^6\text{ mm}^4$ | $29.827 \times 10^6\text{ mm}^4$ | **PASS (Exact)** |
| **Section Modulus $S_{y1}$** | $198.85 \times 10^3\text{ mm}^3$ | $198.85 \times 10^3\text{ mm}^3$ | **PASS (Exact)** |
| **Section Modulus $S_{y2}$** | $397.70 \times 10^3\text{ mm}^3$ | $397.70 \times 10^3\text{ mm}^3$ | **PASS (Exact)** |
| **Radius of Gyration $r_y$** | $61.45\text{ mm}$ | $61.45\text{ mm}$ | **PASS (Exact)** |
| **Torsion Constant $J$** | $282.53 \times 10^3\text{ mm}^4$ | $282.53 \times 10^3\text{ mm}^4$ | **PASS (Exact)** |
| **Warping Constant $C_w$** | $331.78 \times 10^9\text{ mm}^6$ | $331.78 \times 10^9\text{ mm}^6$ | **PASS (Exact)** |
| **Moment Capacity $M_{rx,bot}$** | $238.64\text{ kN}\cdot\text{m}$ | $238.64\text{ kN}\cdot\text{m}$ | **PASS (Exact)** |
| **Moment Capacity $M_{rx,top}$** | $401.42\text{ kN}\cdot\text{m}$ | $401.42\text{ kN}\cdot\text{m}$ | **PASS (Exact)** |

---

## Limitations and Assumptions
1. **Governing Codes:** CAN/CSA S16-01 / S16-14 / S16:19 and CSA S16.1-94 limit states design provisions.
2. **Bracing Assumption:** Reported moment capacities $M_{rx}$ represent flexural strength for a fully laterally supported member. If the member is laterally unsupported over an unbraced length $L_b$, lateral-torsional buckling resistance ($M_r \le M_u$) must be checked per Clause 13.6 using $C_w, J,$ and $\beta_x$.
3. **Open Thin-Walled Section:** Torsional and warping calculations assume an open thin-walled cross-section with shear center on the vertical web centerline.
4. **Engineering Classification:** Classified as **`BETA`** (`Development Preview`). Professional engineering review and stamped design required prior to construction.
