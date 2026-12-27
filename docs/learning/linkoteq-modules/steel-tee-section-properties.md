# Steel Tee Section Properties — CSA S16.1-94 / CAN/CSA S16:19 Preview

Related workbook: `/learning/workbooks/steel-tee-section-properties` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/T-SECTION.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CSA S16.1-94 / CAN/CSA S16-01 / S16:19`: *Design of Steel Structures*
    - Clause 11: Section Classification (Local Buckling Limits)
    - Clause 11.2 & Table 2: Width-to-thickness limits for unstiffened elements (flanges and stems of tee sections)
    - Clause 13.5: Factored Flexural Resistance $M_r$ ($\phi = 0.90$)
    - Clause 13.8: Combined Flexure and Axial Loads
- **Lineage and Context:**
  - Clean-room TypeScript implementation and mathematical verification against the historical structural engineering design aid `T-SECTION.xls` authored by NP and S. Smith at Halcrow Yolles (Yolles Partnership Inc.).
  - Evaluates geometric constants, elastic neutral axis, elastic section moduli ($I_x, S_{xt}, S_{xb}, I_y, S_y$), plastic neutral axis and plastic section moduli ($Z_x, Z_y$), open-section torsional constant $J$, and warping constant $C_w$.
  - Augments the historical spreadsheet with automated CAN/CSA S16 local section slenderness classification (Class 1, 2, 3, or 4) and factored flexural resistance $M_{rx}$.

---

## Core Engineering Formulations

### 1. Section Geometry & Area
For a structural steel tee section defined by flange width $b$, flange thickness $t$, overall depth $d$, and web/stem thickness $w$:
- **Clear stem depth:** $d' = d - t\text{ (mm)}$
- **Outstand width:** $b' = b - w\text{ (mm)}$
- **Total cross-sectional area:**
  $$A = b \cdot t + (d - t) \cdot w\text{ (mm}^2\text{)}$$
- **Nominal linear weight (workbook contract):**
  $$W_t = A \cdot 7.698 \times 10^{-5}\text{ (kN/m)}$$
  Corresponding linear mass:
  $$m = \frac{A \cdot 7850}{10^6}\text{ (kg/m)}$$

---

### 2. Major Axis Properties ($x\text{-}x$)
The major axis $x\text{-}x$ is parallel to the flange plate.

#### Elastic Neutral Axis ($y$)
Taking the bottom tip of the stem as reference $y = 0$:
$$y = \frac{(d - t) \cdot w \cdot \frac{d - t}{2} + b \cdot t \cdot \left(d - \frac{t}{2}\right)}{A}\text{ (mm)}$$
- Distance from neutral axis to top of flange: $y_{\text{top}} = d - y\text{ (mm)}$
- Distance from neutral axis to bottom of stem: $y_{\text{bot}} = y\text{ (mm)}$

#### Major-Axis Moment of Inertia ($I_x$)
By parallel axis theorem:
$$I_x = \left[ \frac{w(d - t)^3}{12} + w(d - t)\left(y - \frac{d - t}{2}\right)^2 + \frac{b t^3}{12} + b t\left(d - \frac{t}{2} - y\right)^2 \right] \times 10^{-6}\text{ (10}^6\text{ mm}^4\text{)}$$

#### Elastic Section Moduli and Radius of Gyration
- Top flange section modulus: $S_{xt} = \frac{I_x \times 10^6}{y_{\text{top}}} \times 10^{-3}\text{ (10}^3\text{ mm}^3\text{)}$
- Bottom stem section modulus: $S_{xb} = \frac{I_x \times 10^6}{y} \times 10^{-3}\text{ (10}^3\text{ mm}^3\text{)}$
- Major radius of gyration: $r_x = \sqrt{\frac{I_x \times 10^6}{A}}\text{ (mm)}$

#### Plastic Neutral Axis ($x'$) and Plastic Modulus ($Z_x$)
The plastic neutral axis (PNA) divides the cross-sectional area into two equal parts: $A_{\text{half}} = \frac{A}{2}$.
- **Case 1: PNA lies in the stem** ($A_{\text{stem}} = (d - t)w \ge A_{\text{half}}$):
  $$x' = \frac{A_{\text{half}}}{w}\text{ (mm from bottom)}$$
  $$Z_x = \left[ \frac{w {x'}^2}{2} + \frac{w(d - t - x')^2}{2} + b t\left(d - \frac{t}{2} - x'\right) \right] \times 10^{-3}\text{ (10}^3\text{ mm}^3\text{)}$$
- **Case 2: PNA lies in the flange** ($A_{\text{stem}} < A_{\text{half}}$):
  $$y_{\text{pna,top}} = \frac{A_{\text{half}}}{b},\quad x' = d - y_{\text{pna,top}}\text{ (mm from bottom)}$$
  $$Z_x = \left[ (d - t)w\left(x' - \frac{d - t}{2}\right) + \frac{b (t - y_{\text{pna,top}})^2}{2} + \frac{b y_{\text{pna,top}}^2}{2} \right] \times 10^{-3}\text{ (10}^3\text{ mm}^3\text{)}$$

---

### 3. Minor Axis Properties ($y\text{-}y$)
The minor axis $y\text{-}y$ coincides with the centerline of symmetry through the stem.
- **Minor-axis moment of inertia:**
  $$I_y = \left[ \frac{t b^3}{12} + \frac{(d - t)w^3}{12} \right] \times 10^{-6}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Minor section modulus:**
  $$S_y = \frac{2 I_y \times 10^6}{b} \times 10^{-3}\text{ (10}^3\text{ mm}^3\text{)}$$
- **Minor radius of gyration:**
  $$r_y = \sqrt{\frac{I_y \times 10^6}{A}}\text{ (mm)}$$
- **Minor plastic section modulus:**
  $$Z_y = \left[ \frac{t b^2}{4} + \frac{(d - t)w^2}{4} \right] \times 10^{-3}\text{ (10}^3\text{ mm}^3\text{)}$$

---

### 4. Torsional and Warping Constants
For an open thin-walled cross-section formed by two rectangular plates:
- **St. Venant torsional constant ($J$):**
  $$J = \frac{b t^3 + (d - t)w^3}{3} \times 10^{-3}\text{ (10}^3\text{ mm}^4\text{)}$$
- **Warping constant ($C_w$):**
  Per Halcrow Yolles formulation for structural tees:
  $$C_w = \left[ \frac{t^3 b^3}{144} + \frac{w^3 \left(d - \frac{t}{2}\right)^3}{36} \right] \times 10^{-6}\text{ (10}^6\text{ mm}^6\text{)}$$

---

### 5. Section Classification per CAN/CSA S16
Width-to-thickness ratios are evaluated per CAN/CSA S16 Table 2:
- **Flange outstand ($b_{el}/t = (b/2)/t$):**
  - Class 1 (Plastic): $\frac{b}{2t} \le \frac{145}{\sqrt{F_y}}$
  - Class 2 (Compact): $\frac{b}{2t} \le \frac{170}{\sqrt{F_y}}$
  - Class 3 (Non-compact): $\frac{b}{2t} \le \frac{200}{\sqrt{F_y}}$
  - Class 4 (Slender): $\frac{b}{2t} > \frac{200}{\sqrt{F_y}}$
- **Stem depth-to-thickness ($(d - t)/w$):**
  - Class 1: $\frac{d - t}{w} \le \frac{340}{\sqrt{F_y}}$
  - Class 2: $\frac{d - t}{w} \le \frac{420}{\sqrt{F_y}}$
  - Class 3: $\frac{d - t}{w} \le \frac{340}{\sqrt{F_y}}$ (axial limit)
  - Class 4: $\frac{d - t}{w} > \frac{420}{\sqrt{F_y}}$
- **Governing section class:** $\text{Class} = \max(\text{Flange Class},\; \text{Stem Class})$.
- **Factored flexural resistance ($M_{rx}$, $\phi = 0.90$):**
  - For Class 1 or 2: $M_{rx} = \phi Z_x F_y \times 10^{-3}\text{ (kN}\cdot\text{m)}$
  - For Class 3: $M_{rx} = \phi \min(S_{xt}, S_{xb}) F_y \times 10^{-3}\text{ (kN}\cdot\text{m)}$

---

## Verification Evidence
The engine is verified against 4 comprehensive benchmark cases:
1. **Benchmark 1 (Halcrow Yolles Column C2):** $b=120, t=8, d=440, w=5\text{ mm}, F_y=300\text{ MPa}$
   - $A = 3120.0\text{ mm}^2$, $W_t = 0.240178\text{ kN/m}$, $y = 283.692\text{ mm}$
   - $I_x = 65.7648\times 10^6\text{ mm}^4$, $S_{xt} = 420.740\times 10^3\text{ mm}^3$, $S_{xb} = 231.817\times 10^3\text{ mm}^3$
   - $r_x = 145.184\text{ mm}$, $x' = 312.0\text{ mm}$, $Z_x = 398.400\times 10^3\text{ mm}^3$
   - $I_y = 1.1565\times 10^6\text{ mm}^4$, $S_y = 19.275\times 10^3\text{ mm}^3$, $r_y = 19.253\text{ mm}$, $Z_y = 31.500\times 10^3\text{ mm}^3$
   - $J = 38.480\times 10^3\text{ mm}^4$, $C_w = 293.928\times 10^6\text{ mm}^6$
   - **Parity error:** $0.000000\%$.
2. **Benchmark 2 (Halcrow Yolles Column C3):** $b=120, t=16, d=440, w=10\text{ mm}, F_y=300\text{ MPa}$
   - $A = 6160.0\text{ mm}^2$, $W_t = 0.474197\text{ kN/m}$, $y = 280.571\text{ mm}$
   - $I_x = 127.5252\times 10^6\text{ mm}^4$, $S_{xt} = 799.890\times 10^3\text{ mm}^3$, $S_{xb} = 454.520\times 10^3\text{ mm}^3$
   - $r_x = 143.882\text{ mm}$, $x' = 308.0\text{ mm}$, $Z_x = 779.680\times 10^3\text{ mm}^3$
   - $I_y = 2.3393\times 10^6\text{ mm}^4$, $S_y = 38.989\times 10^3\text{ mm}^3$, $r_y = 19.487\text{ mm}$, $Z_y = 68.200\times 10^3\text{ mm}^3$
   - $J = 305.173\times 10^3\text{ mm}^4$, $C_w = 2288.640\times 10^6\text{ mm}^6$
   - **Parity error:** $0.000000\%$.
3. **Benchmark 3 (Halcrow Yolles Column C4):** $b=300, t=10, d=200, w=20\text{ mm}, F_y=300\text{ MPa}$
   - $A = 6800.0\text{ mm}^2$, $W_t = 0.523464\text{ kN/m}$, $y = 139.118\text{ mm}$
   - $I_x = 28.2214\times 10^6\text{ mm}^4$, $S_{xt} = 463.539\times 10^3\text{ mm}^3$, $S_{xb} = 202.860\times 10^3\text{ mm}^3$
   - $r_x = 64.422\text{ mm}$, $x' = 170.0\text{ mm}$, $Z_x = 368.000\times 10^3\text{ mm}^3$
   - $I_y = 22.6267\times 10^6\text{ mm}^4$, $S_y = 150.844\times 10^3\text{ mm}^3$, $r_y = 57.684\text{ mm}$, $Z_y = 244.000\times 10^3\text{ mm}^3$
   - $J = 606.667\times 10^3\text{ mm}^4$, $C_w = 1835.250\times 10^6\text{ mm}^6$
   - **Parity error:** $0.000000\%$.
4. **Benchmark 4 (Standard Metric WT150x22.5 Geometry):** $b=152, t=10.9, d=151, w=6.6\text{ mm}, F_y=350\text{ MPa}$
   - Sharp-corner formulation verification across all properties with exact numerical parity.

---

## Assumptions and Limitations
- Pure open thin-walled section formulation without root fillet radii ($r$).
- Local cross-sectional properties only; lateral-torsional buckling (LTB) and member stability under axial compression ($C_r$) or bending ($M_r$) must be verified separately per CSA S16 Clauses 13.3, 13.6, and 13.8.
- Development Preview; licensed Professional Engineer (P.Eng.) review and verification required prior to structural fabrication or construction.
