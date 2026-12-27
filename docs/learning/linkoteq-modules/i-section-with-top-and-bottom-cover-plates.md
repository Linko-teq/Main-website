# I-Section with Top and Bottom Cover Plates — Theory, Standard Provisions & Verification

Related workbook: `/learning/workbooks/i-section-with-top-and-bottom-cover-plates` (`Linko-teq/Linkoteq_Excels`: `Excell Spreadsheets/From Joseph/PLATED-I-SECTION-TOPANDBOTTOM.xls`).

## Engineering Scope and Standard Provisions
- **Governing Standards:**
  - `CAN/CSA S16-01 / S16-14 / S16:19` (Limit States Design of Steel Structures):
    - Clause 11: Width-to-thickness ratio limits for base I-beam elements in compression & section classification (Class 1, 2, 3, or 4).
    - Clause 13.5 & 13.6: Factored flexural resistance $M_{rx}$, multi-material plastic moment $M_p$, yield moment $M_y$, and elastic lateral-torsional buckling moment $M_u$ with warping constant $C_w$ and St. Venant torsional constant $J$.
    - Clause 13.4.1: Factored web shear resistance for unstiffened and stiffened web panels without tension field action ($V_{r,end}$) and with tension field action post-buckling reserve ($V_{r,int}$).
    - Clause 13.13.2.2: Fillet weld shear resistance under longitudinal shear flow at the flange-cover plate interfaces (E480XX / E49XX electrodes).
    - Clause 19: Built-up member detailing, maximum fastener and intermittent weld pitch spacing ($s = 300\text{ mm}$ pitch).
  - `CSA S16.1-94` (Limit States Design of Steel Structures — SI Metric Units).
- **Lineage and Context:**
  - Direct clean-room analytical implementation and verification against the Canadian structural engineering design aid authored by Halcrow Yolles / Joseph Fu (`PLATED-I-SECTION-TOPANDBOTTOM.xls`, Project T02N600, authored by Joseph Fu, C. Urbshott, and KAT).
  - Designed for reinforcing existing building framing or new heavily loaded crane/transfer girders where cover plates are attached to top, bottom, or both flanges of standard hot-rolled wide-flange shapes (W, S, M) or welded plate girders.
  - Accounts for differing steel yield strengths between the base beam ($F_{yb}$, e.g. 350 MPa) and cover plates ($F_{yp}$, e.g. 300 MPa).

---

## Core Engineering Formulations

### 1. Cross-Sectional Geometry & Parallel Axis Neutral Axis
- **Base Dimensions:**
  - Base I-beam: flange width $b$, flange thickness $t$, total depth $d$, web thickness $w$, clear web height $h = d - 2t$, base area $A_s$, base inertia $I_{xb}$.
  - Top cover plate: width $b_1$, thickness $t_1$, area $A_{p1} = b_1 t_1$.
  - Bottom cover plate: width $b_2$, thickness $t_2$, area $A_{p2} = b_2 t_2$.
  - Total section depth:
    $$D_{tot} = d + t_1 + t_2\text{ (mm)}$$
  - Total composite cross-sectional area:
    $$A_{tot} = A_s + A_{p1} + A_{p2}\text{ (mm}^2\text{)}$$
  - Nominal linear mass:
    $$m = A_{tot} \times 7.85 \times 10^{-3}\text{ (kg/m)}$$

- **Centroidal Neutral Axis (CNA):**
  - First moment of area taken about bottom face of composite section:
    $$Y_1 = \frac{A_{p2} \cdot \frac{t_2}{2} + A_s \left(t_2 + \frac{d}{2}\right) + A_{p1} \left(t_2 + d + \frac{t_1}{2}\right)}{A_{tot}}\text{ (mm from bottom)}$$
  - Distance from top face:
    $$Y_2 = D_{tot} - Y_1\text{ (mm from top)}$$

- **Major Axis Moment of Inertia ($I_x$):**
  - Using the parallel axis theorem:
    $$I_x = \frac{I_{xb} \cdot 10^6 + A_s \left(t_2 + \frac{d}{2} - Y_1\right)^2 + \frac{b_1 t_1^3}{12} + A_{p1} \left(Y_2 - \frac{t_1}{2}\right)^2 + \frac{b_2 t_2^3}{12} + A_{p2} \left(Y_1 - \frac{t_2}{2}\right)^2}{10^6}\text{ (10}^6\text{ mm}^4\text{)}$$
- **Elastic Section Moduli ($S_{x1}, S_{x2}$):**
  $$S_{x1} = \frac{I_x \cdot 10^3}{Y_1}\text{ (10}^3\text{ mm}^3\text{, bottom)}$$
  $$S_{x2} = \frac{I_x \cdot 10^3}{Y_2}\text{ (10}^3\text{ mm}^3\text{, top)}$$
  $$S_x = \min(S_{x1}, S_{x2})$$
- **Radius of Gyration ($r_x$):**
  $$r_x = \sqrt{\frac{I_x \cdot 10^6}{A_{tot}}}\text{ (mm)}$$

---

### 2. Halcrow Yolles 5-Layer Plastic Section Modulus ($Z_x$) & Plastic Neutral Axis (PNA)
The Halcrow Yolles engine slices the built-up cross-section into 5 rectangular horizontal layers:
1. Layer 1: Top cover plate ($b_1 \times t_1$)
2. Layer 2: Top beam flange ($b \times t$)
3. Layer 3: Beam web ($w \times h$)
4. Layer 4: Bottom beam flange ($b \times t$)
5. Layer 5: Bottom cover plate ($b_2 \times t_2$)

- **Equal Area Plastic Neutral Axis Formulation:**
  - Half total area: $A_{tot,rect} = \frac{A_1 + A_2 + A_3 + A_4 + A_5}{2}$.
  - The plastic neutral axis depth from top $y_{top} = YP_2$ is found by determining which layer contains $A_{tot,rect}$ and calculating penetration depth $x_i = (A_{tot,rect} - A_{i,prior}) / b_i$.
  - Plastic modulus is computed by summing the plastic moments of area of all 5 layers:
    $$Z_x = \frac{\sum_{i=1}^5 Z_i}{1000}\text{ (10}^3\text{ mm}^3\text{)}$$
  - Preserves exact analytical parity with the verified Halcrow Yolles workbook implementation.

---

### 3. Factored Moment Resistance ($M_{rx}$)
CAN/CSA S16 accounts for multi-material yield strengths between the base beam ($F_{yb}$) and cover plates ($F_{yp}$):
- **Plastic Moment Capacity ($M_p$):**
  $$M_p = \frac{Z_{xb} \cdot 10^3 \cdot F_{yb} + (Z_x - Z_{xb}) \cdot 10^3 \cdot F_{yp}}{10^6}\text{ (kN}\cdot\text{m)}$$
- **Yield Moment Capacity ($M_y$):**
  $$M_y = \frac{S_{xb} \cdot 10^3 \cdot F_{yb} + (S_x - S_{xb}) \cdot 10^3 \cdot F_{yp}}{10^6}\text{ (kN}\cdot\text{m)}$$

- **Braced Beams ($L_u = 0$):**
  - For Class 1 and Class 2 sections:
    $$M_{rx} = \phi_s M_p\text{ where }\phi_s = 0.90$$
  - For Class 3 sections:
    $$M_{rx} = \phi_s M_y$$

- **Unbraced Beams ($L_u > 0$) — Lateral-Torsional Buckling:**
  - Elastic buckling moment per CAN/CSA S16 Clause 13.6:
    $$M_u = \frac{\omega_2 \pi}{L_u} \sqrt{E I_y \cdot 10^6 G J \cdot 10^3 + \left(\frac{\pi E}{L_u}\right)^2 I_y \cdot 10^6 C_w \cdot 10^9} \times 10^{-6}\text{ (kN}\cdot\text{m)}$$
  - Inelastic intermediate curve ($M_u > 0.67 M_p$):
    $$M_{rx} = 1.15 \phi_s M_p \left(1 - \frac{0.28 M_p}{M_u}\right) \le \phi_s M_p$$
  - Elastic curve ($M_u \le 0.67 M_p$):
    $$M_{rx} = \phi_s M_u$$

---

### 4. Interface Shear Flow & Weld Detailing
Horizontal shear stresses at the contact plane between the beam flanges and cover plates are transferred by longitudinal fillet welds.
- **First Moment of Area of Cover Plates ($Q$):**
  - Top plate:
    $$Q_{top} = A_{p1} \left(Y_2 - \frac{t_1}{2}\right)\text{ (mm}^3\text{)}$$
  - Bottom plate:
    $$Q_{btm} = A_{p2} \left(Y_1 - \frac{t_2}{2}\right)\text{ (mm}^3\text{)}$$
- **Factored Longitudinal Shear Flow ($q$):**
  $$q_{top} = \frac{V_f \cdot Q_{top}}{I_x \cdot 10^6}\text{ (kN/mm)}$$
  $$q_{btm} = \frac{V_f \cdot Q_{btm}}{I_x \cdot 10^6}\text{ (kN/mm)}$$

- **Fillet Weld Shear Resistance ($v_r$) per CAN/CSA S16 Clause 13.13.2.2:**
  - For standard E480XX / E49XX electrodes with $\phi_w = 0.67$, $X_u = 480\text{ MPa}$:
    $$v_r = 0.67 \phi_w (0.67 X_u) \frac{D}{\sqrt{2}} \times 10^{-3}\text{ (kN/mm)}$$
    - $D = 6\text{ mm} \implies v_r = 0.914\text{ kN/mm}$
    - $D = 8\text{ mm} \implies v_r = 1.220\text{ kN/mm}$
    - $D = 10\text{ mm} \implies v_r = 1.520\text{ kN/mm}$

- **Weld Length Schedules:**
  - **End Development Length ($L_{end}$):**
    Full yield force development of the cover plate at the cut-off point:
    $$L_{end} = \text{CEIL}_{25}\left(\frac{\phi_s A_p F_{yp}}{2000 \cdot v_r}\right)\text{ (mm)}$$
  - **Intermittent Stitch Weld per 300 mm Pitch ($L_{weld,300}$):**
    $$L_{weld,300} = \text{CEIL}_{25}\left(\frac{q \times 300}{2 \cdot v_r}\right)\text{ (mm, rounded up to 25 mm)}$$

---

## Benchmark Parity Evidence

All 6 Halcrow Yolles benchmarks from `PLATED-I-SECTION-TOPANDBOTTOM.xls` are verified with 100% exact parity:

| Benchmark | Base Section & Plates | Property | Workbook Value | Engine Value | Diff (%) |
|---|---|---|---|---|---|
| **BM1** | W200x27 + Top 150x10 + Btm 150x10 (Symmetrical) | $Z_x$ | 617.609 $10^3\text{ mm}^3$ | 617.609 $10^3\text{ mm}^3$ | **0.000%** |
| | | $M_{rx}$ | 179.310 kN·m | 179.310 kN·m | **0.000%** |
| | | $q_{top}, q_{btm}$ | 2.662 kN/mm | 2.662 kN/mm | **0.000%** |
| | | $L_{end}$ | 225 mm | 225 mm | **0.000%** |
| **BM2** | W610x101 + Btm 200x15 only (Asymmetrical) | $Y_1, Y_2$ | 258.56 / 359.44 mm | 258.56 / 359.44 mm | **0.000%** |
| | | $I_x$ | 996.79 $10^6\text{ mm}^4$ | 996.79 $10^6\text{ mm}^4$ | **0.000%** |
| | | $Z_x$ | 4458.504 $10^3\text{ mm}^3$ | 4458.504 $10^3\text{ mm}^3$ | **0.000%** |
| | | $M_{rx}$ | 1334.296 kN·m | 1334.296 kN·m | **0.000%** |
| | | $L_{end,btm}$ | 350 mm | 350 mm | **0.000%** |
| **BM3** | S510x143 + Top 100x20 + Btm 80x30 (Unequal) | $Z_x$ | 4589.521 $10^3\text{ mm}^3$ | 4589.521 $10^3\text{ mm}^3$ | **0.000%** |
| | | $M_{rx}$ | 1385.421 kN·m | 1385.421 kN·m | **0.000%** |
| | | $V_{r,end}$ | 2177.711 kN | 2177.711 kN | **0.000%** |
| **BM4** | M310x17.6 + Top/Btm 90x20 ($L_u = 6000\text{ mm}$, LTB) | $Z_x$ | 832.952 $10^3\text{ mm}^3$ | 832.952 $10^3\text{ mm}^3$ | **0.000%** |
| | | $M_{rx}$ | 73.226 kN·m | 73.226 kN·m | **0.000%** |
| **BM5** | W610x101 + Top/Btm 150x15 ($a = 250\text{ mm}$, Stiffened) | $Z_x$ | 4318.522 $10^3\text{ mm}^3$ | 4318.522 $10^3\text{ mm}^3$ | **0.000%** |
| | | $M_{rx}$ | 1296.501 kN·m | 1296.501 kN·m | **0.000%** |
| | | $V_{r,end}$ | 1316.319 kN | 1316.319 kN | **0.000%** |
| **BM6** | W310x21 + Top/Btm 325x25 (Heavy Wide Plates) | $Z_x$ | 3054.969 $10^3\text{ mm}^3$ | 3054.969 $10^3\text{ mm}^3$ | **0.000%** |
| | | $M_{rx}$ | 837.757 kN·m | 837.757 kN·m | **0.000%** |

---

## Limitations & Engineering Assumptions
1. **Governing Scope:** Applicable to doubly-symmetric standard hot-rolled I-sections (W, S, M) or welded wide-flange girders reinforced with rectangular steel cover plates welded to either or both flanges.
2. **Fatigue Considerations:** Cover plate end termination welds are severe stress concentrations (Fatigue Category E or E' per CAN/CSA S16 Clause 14). Welds subjected to cyclic bridge or crane loading require detailed fatigue range evaluations.
3. **Class 4 Slenderness:** For Class 4 slender web or flange elements, effective width and post-buckling section reductions per CSA S16 Clause 13.5 apply.
4. **Engineering Hold:** **Development Preview (BETA)**. Use for technical review and educational comparison only. All structural modifications must be stamped by a licensed Professional Engineer (P.Eng.) prior to fabrication.
